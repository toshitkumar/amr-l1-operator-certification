import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertOctagon,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  BatteryCharging,
  Box,
  CheckCircle2,
  Keyboard,
  OctagonAlert,
  RotateCcw,
  ShieldCheck,
  Volume2,
  Zap,
} from 'lucide-react';

interface PodItem {
  id: string;
  label: string;
  x: number;
  y: number;
  deliveredTo: string | null;
}

interface RobotControlSimProps {
  onComplete?: (score: number, passed: boolean) => void;
}

const FLOOR_W = 720;
const FLOOR_H = 430;
const ROBOT_R = 20;

const ZONES = {
  pickStation: { id: 'pick-1', label: 'GTP PICK STATION 1', x: 545, y: 55, w: 145, h: 95 },
  outboundBay: { id: 'outbound', label: 'OUTBOUND DROP BAY', x: 545, y: 275, w: 145, h: 105 },
  chargerBay: { id: 'charger', label: 'CHARGING DOCK', x: 25, y: 315, w: 115, h: 85 },
  keepOut: { id: 'keepout', label: 'RESTRICTED ZONE', x: 295, y: 170, w: 110, h: 90 },
  pillar: { x: 435, y: 185, w: 50, h: 55 },
};

const INITIAL_PODS: PodItem[] = [
  { id: 'POD-A', label: 'POD-A', x: 95, y: 85, deliveredTo: null },
  { id: 'POD-B', label: 'POD-B', x: 95, y: 175, deliveredTo: null },
  { id: 'POD-C', label: 'POD-C', x: 185, y: 85, deliveredTo: null },
];

type SpeedMode = 'creep' | 'normal' | 'fast';
const SPEED_CFG: Record<SpeedMode, { label: string; mps: number; pxPerTick: number }> = {
  creep: { label: 'Creep / Dock (0.5 m/s)', mps: 0.5, pxPerTick: 2.2 },
  normal: { label: 'Normal (1.0 m/s)', mps: 1.0, pxPerTick: 4.0 },
  fast: { label: 'Fast Aisle (1.6 m/s)', mps: 1.6, pxPerTick: 6.0 },
};

function dist(ax: number, ay: number, bx: number, by: number) {
  return Math.hypot(ax - bx, ay - by);
}

function insideRect(x: number, y: number, r: { x: number; y: number; w: number; h: number }, pad = 0) {
  return x >= r.x - pad && x <= r.x + r.w + pad && y >= r.y - pad && y <= r.y + r.h + pad;
}

export const RobotControlSim: React.FC<RobotControlSimProps> = ({ onComplete }) => {
  const [robot, setRobot] = useState({ x: 175, y: 275, heading: 0 });
  const [battery, setBattery] = useState(72);
  const [speedMode, setSpeedMode] = useState<SpeedMode>('normal');
  const [carryingPodId, setCarryingPodId] = useState<string | null>(null);
  const [pods, setPods] = useState<PodItem[]>(INITIAL_PODS);
  const [eStop, setEStop] = useState(false);
  const [hornPulse, setHornPulse] = useState(false);
  const [keyboardEnabled, setKeyboardEnabled] = useState(true);
  const [pedestrian, setPedestrian] = useState({ x: 470, y: 95, dir: 1 });
  const [lidarState, setLidarState] = useState<'clear' | 'warning' | 'stop'>('clear');
  const [nearestObsMeters, setNearestObsMeters] = useState(3.2);
  const [chargingNow, setChargingNow] = useState(false);
  const [safetyViolations, setSafetyViolations] = useState(0);
  const [logs, setLogs] = useState<string[]>([
    '00:00 — Manual AMR Work Simulator ready. Use WASD / Arrow Keys or On-Screen Controls to drive.',
  ]);
  const [completedReported, setCompletedReported] = useState(false);

  const pressedRef = useRef<Set<string>>(new Set());
  const robotRef = useRef(robot);
  const batteryRef = useRef(battery);
  const speedRef = useRef(speedMode);
  const eStopRef = useRef(eStop);
  const carryingRef = useRef(carryingPodId);
  const pedRef = useRef(pedestrian);

  robotRef.current = robot;
  batteryRef.current = battery;
  speedRef.current = speedMode;
  eStopRef.current = eStop;
  carryingRef.current = carryingPodId;
  pedRef.current = pedestrian;

  const pushLog = useCallback((msg: string) => {
    const t = new Date().toLocaleTimeString([], { hour12: false, minute: '2-digit', second: '2-digit' });
    setLogs((prev) => [`${t} — ${msg}`, ...prev].slice(0, 12));
  }, []);

  const triggerHorn = useCallback(() => {
    setHornPulse(true);
    pushLog('Warning horn sounded — alerting nearby warehouse pedestrians.');
    setTimeout(() => setHornPulse(false), 750);
  }, [pushLog]);

  const toggleLiftPod = useCallback(() => {
    if (eStopRef.current) {
      pushLog('Action blocked: Release Emergency Stop (E-Stop) before lifting or lowering.');
      return;
    }
    const r = robotRef.current;

    if (!carryingRef.current) {
      // Try picking up a nearby pod
      const nearby = pods.find((p) => dist(r.x, r.y, p.x, p.y) <= 34);
      if (!nearby) {
        pushLog('No rack pod directly overhead — drive under POD-A, POD-B, or POD-C to align & lift.');
        return;
      }
      setCarryingPodId(nearby.id);
      pushLog(`Lift deck RAISED — carrying ${nearby.label}. Keep speed safe around corners.`);
      return;
    }

    // Lowering the currently carried pod
    const podId = carryingRef.current;
    let deliveredZone: string | null = null;
    if (insideRect(r.x, r.y, ZONES.pickStation, -4)) {
      deliveredZone = ZONES.pickStation.label;
    } else if (insideRect(r.x, r.y, ZONES.outboundBay, -4)) {
      deliveredZone = ZONES.outboundBay.label;
    }

    setPods((prev) =>
      prev.map((p) =>
        p.id === podId ? { ...p, x: Math.round(r.x), y: Math.round(r.y), deliveredTo: deliveredZone } : p
      )
    );
    setCarryingPodId(null);

    if (deliveredZone) {
      pushLog(`DELIVERED ${podId} safely at ${deliveredZone}! Lift deck lowered.`);
    } else {
      pushLog(`Lowered ${podId} on warehouse floor at (${Math.round(r.x)}, ${Math.round(r.y)}).`);
    }
  }, [pods, pushLog]);

  const triggerEStop = useCallback(() => {
    setEStop((prev) => {
      if (!prev) {
        pushLog('EMERGENCY STOP ACTIVATED — Drive motor power cut immediately!');
        return true;
      }
      pushLog('E-Stop twist-released & safety circuit reset — AMR ready to operate.');
      return false;
    });
  }, [pushLog]);

  const resetSim = () => {
    pressedRef.current.clear();
    setRobot({ x: 175, y: 275, heading: 0 });
    setBattery(72);
    setCarryingPodId(null);
    setPods(INITIAL_PODS);
    setEStop(false);
    setLidarState('clear');
    setChargingNow(false);
    setSafetyViolations(0);
    setLogs(['Simulator reset. Drive under POD-A, lift it, and deliver it safely to GTP Pick Station 1.']);
  };

  // Keyboard listener (WASD / Arrow keys / Space / E / H)
  useEffect(() => {
    if (!keyboardEnabled) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      const k = e.key.toLowerCase();
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'w', 'a', 's', 'd', ' '].includes(k)) {
        e.preventDefault();
      }
      if (k === ' ') {
        toggleLiftPod();
        return;
      }
      if (k === 'e') {
        triggerEStop();
        return;
      }
      if (k === 'h') {
        triggerHorn();
        return;
      }
      pressedRef.current.add(k);
    };
    const onKeyUp = (e: KeyboardEvent) => {
      pressedRef.current.delete(e.key.toLowerCase());
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [keyboardEnabled, toggleLiftPod, triggerEStop, triggerHorn]);

  // Main real-time 25fps simulation tick (robot physics, pedestrian patrol, LiDAR safety zone, charging)
  useEffect(() => {
    const timer = setInterval(() => {
      // 1. Move patrolling warehouse worker smoothly along crosswalk
      setPedestrian((prev) => {
        let ny = prev.y + prev.dir * 2.1;
        let ndir = prev.dir;
        if (ny > 350) {
          ny = 350;
          ndir = -1;
        } else if (ny < 75) {
          ny = 75;
          ndir = 1;
        }
        return { ...prev, y: ny, dir: ndir };
      });

      const cur = robotRef.current;
      const ped = pedRef.current;
      const inCharger = insideRect(cur.x, cur.y, ZONES.chargerBay, -6);
      setChargingNow(inCharger && !eStopRef.current);

      // Charge when docked on charger bay
      if (inCharger && !eStopRef.current) {
        setBattery((b) => Math.min(100, Number((b + 0.55).toFixed(1))));
      }

      // Compute nearest obstacle distance (pedestrian + pillar + keep-out boundary)
      const dPed = dist(cur.x, cur.y, ped.x, ped.y) - 26;
      const pillarCx = ZONES.pillar.x + ZONES.pillar.w / 2;
      const pillarCy = ZONES.pillar.y + ZONES.pillar.h / 2;
      const dPillar = dist(cur.x, cur.y, pillarCx, pillarCy) - 42;
      const minPx = Math.max(0, Math.min(dPed, dPillar));
      const meters = Number(Math.max(0.2, minPx / 55).toFixed(2));
      setNearestObsMeters(meters);

      let zone: 'clear' | 'warning' | 'stop' = 'clear';
      if (minPx < 36) zone = 'stop';
      else if (minPx < 86) zone = 'warning';
      setLidarState(zone);

      if (eStopRef.current || batteryRef.current <= 0) return;

      // Determine user drive vector
      const keys = pressedRef.current;
      let dx = 0;
      let dy = 0;
      if (keys.has('arrowup') || keys.has('w')) dy -= 1;
      if (keys.has('arrowdown') || keys.has('s')) dy += 1;
      if (keys.has('arrowleft') || keys.has('a')) dx -= 1;
      if (keys.has('arrowright') || keys.has('d')) dx += 1;

      if (dx === 0 && dy === 0) return;

      const len = Math.hypot(dx, dy);
      dx /= len;
      dy /= len;

      // Apply speed + safety warning slowdown
      let step = SPEED_CFG[speedRef.current].pxPerTick;
      if (zone === 'warning') step = Math.min(step, 2.0);

      const nx = Math.max(ROBOT_R + 10, Math.min(FLOOR_W - ROBOT_R - 10, cur.x + dx * step));
      const ny = Math.max(ROBOT_R + 10, Math.min(FLOOR_H - ROBOT_R - 10, cur.y + dy * step));

      // Prevent driving straight into pedestrian or concrete pillar (protective LiDAR brake)
      if (dist(nx, ny, ped.x, ped.y) < 42) {
        return;
      }
      if (insideRect(nx, ny, ZONES.pillar, ROBOT_R - 2)) {
        return;
      }

      // Check restricted keep-out zone entry
      const wasInKeepOut = insideRect(cur.x, cur.y, ZONES.keepOut, ROBOT_R - 4);
      const nowInKeepOut = insideRect(nx, ny, ZONES.keepOut, ROBOT_R - 4);
      if (!wasInKeepOut && nowInKeepOut) {
        setSafetyViolations((v) => v + 1);
        pushLog('SAFETY ALERT: Entered Restricted Keep-Out Zone! Back out immediately.');
      }

      const heading = Math.round((Math.atan2(dy, dx) * 180) / Math.PI);
      setRobot({ x: nx, y: ny, heading });

      // Drain battery proportionally (heavier drain when carrying rack pod)
      const drain = carryingRef.current ? 0.08 : 0.045;
      setBattery((b) => Math.max(0, Number((b - drain).toFixed(1))));
    }, 40);

    return () => clearInterval(timer);
  }, [pushLog]);

  // Mission checks
  const podADelivered = pods.find((p) => p.id === 'POD-A')?.deliveredTo === ZONES.pickStation.label;
  const anySecondGoal =
    pods.some((p) => p.id !== 'POD-A' && p.deliveredTo !== null) || (chargingNow && battery >= 75);
  const pickedAny = carryingPodId !== null || pods.some((p) => p.deliveredTo !== null);
  const allMissionsDone = pickedAny && podADelivered && anySecondGoal;

  useEffect(() => {
    if (allMissionsDone && !completedReported && onComplete) {
      setCompletedReported(true);
      onComplete(safetyViolations === 0 ? 100 : 85, true);
    }
  }, [allMissionsDone, completedReported, onComplete, safetyViolations]);

  // Hold button helper for touch/mouse D-pad
  const bindHoldKey = (key: string) => ({
    onMouseDown: () => pressedRef.current.add(key),
    onMouseUp: () => pressedRef.current.delete(key),
    onMouseLeave: () => pressedRef.current.delete(key),
    onTouchStart: (e: React.TouchEvent) => {
      e.preventDefault();
      pressedRef.current.add(key);
    },
    onTouchEnd: () => pressedRef.current.delete(key),
  });

  const lidarColor =
    eStop || lidarState === 'stop' ? '#EF4444' : lidarState === 'warning' ? '#F59E0B' : '#10B981';

  return (
    <div className="space-y-4">
      {/* Top Telemetry Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
        <div className="bg-[#141923] text-white rounded-xl p-3 border border-slate-700">
          <div className="text-[10px] uppercase font-bold text-slate-400">Robot Status</div>
          <div className={`text-sm font-black mt-0.5 ${eStop ? 'text-red-400' : chargingNow ? 'text-emerald-400' : 'text-[#F26522]'}`}>
            {eStop ? 'E-STOP LOCKED' : chargingNow ? 'CHARGING' : carryingPodId ? `CARRYING ${carryingPodId}` : 'MANUAL READY'}
          </div>
        </div>
        <div className="bg-white rounded-xl p-3 border border-slate-200">
          <div className="text-[10px] uppercase font-bold text-slate-500 flex items-center justify-between">
            <span>Battery</span>
            <BatteryCharging className={`w-3.5 h-3.5 ${chargingNow ? 'text-emerald-600' : 'text-slate-400'}`} />
          </div>
          <div className="text-sm font-black text-slate-900 mt-0.5">{Math.round(battery)}%</div>
          <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden mt-1">
            <div
              className={`h-full transition-all ${battery <= 25 ? 'bg-red-500' : battery <= 50 ? 'bg-amber-500' : 'bg-emerald-500'}`}
              style={{ width: `${battery}%` }}
            />
          </div>
        </div>
        <div className="bg-white rounded-xl p-3 border border-slate-200">
          <div className="text-[10px] uppercase font-bold text-slate-500">LiDAR Clearance</div>
          <div
            className={`text-sm font-black mt-0.5 ${
              lidarState === 'stop' ? 'text-red-600' : lidarState === 'warning' ? 'text-amber-600' : 'text-emerald-700'
            }`}
          >
            {nearestObsMeters}m · {lidarState.toUpperCase()}
          </div>
        </div>
        <div className="bg-white rounded-xl p-3 border border-slate-200">
          <div className="text-[10px] uppercase font-bold text-slate-500">Load Deck</div>
          <div className="text-sm font-black text-slate-900 mt-0.5">
            {carryingPodId ? `RAISED (${carryingPodId})` : 'LOWERED (Empty)'}
          </div>
        </div>
        <div className="bg-white rounded-xl p-3 border border-slate-200">
          <div className="text-[10px] uppercase font-bold text-slate-500">Safety Alerts</div>
          <div className={`text-sm font-black mt-0.5 ${safetyViolations > 0 ? 'text-red-600' : 'text-emerald-700'}`}>
            {safetyViolations === 0 ? '0 Violations ✓' : `${safetyViolations} Alert(s)`}
          </div>
        </div>
      </div>

      {/* Main Split: Warehouse Floor SVG + Operator Control Deck */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        {/* Live Interactive SVG Floor */}
        <div className="xl:col-span-2 bg-[#0F131B] rounded-2xl p-3 border border-slate-800 shadow-lg">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2 px-1">
            <div className="text-xs font-bold text-slate-200 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              Live Warehouse Floor — Direct Operator Robot Control
            </div>
            <button
              type="button"
              onClick={() => setKeyboardEnabled((k) => !k)}
              className={`text-[11px] font-bold px-2.5 py-1 rounded-lg flex items-center gap-1.5 border ${
                keyboardEnabled
                  ? 'bg-[#F26522]/20 border-[#F26522] text-[#F26522]'
                  : 'bg-slate-800 border-slate-700 text-slate-400'
              }`}
            >
              <Keyboard className="w-3.5 h-3.5" />
              Keyboard (WASD / Arrows): {keyboardEnabled ? 'ON' : 'OFF'}
            </button>
          </div>

          <svg viewBox={`0 0 ${FLOOR_W} ${FLOOR_H}`} className="w-full h-auto rounded-xl bg-[#18202E] border border-slate-700">
            {/* Floor Grid */}
            <defs>
              <pattern id="whGrid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#263247" strokeWidth="1" />
              </pattern>
              <pattern id="hazardStripe" width="12" height="12" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
                <line x1="0" y1="0" x2="0" y2="12" stroke="#EF4444" strokeWidth="4" strokeOpacity="0.35" />
              </pattern>
            </defs>
            <rect width={FLOOR_W} height={FLOOR_H} fill="url(#whGrid)" />

            {/* Storage Zone Outline */}
            <rect x="25" y="30" width="215" height="200" rx="10" fill="#1E293B" stroke="#475569" strokeDasharray="6 4" />
            <text x="38" y="50" fill="#94A3B8" fontSize="10" fontWeight="bold">STORAGE POD ZONE (DRIVE UNDER &amp; LIFT)</text>

            {/* Pedestrian Crosswalk */}
            <rect x="448" y="35" width="44" height="360" fill="#334155" fillOpacity="0.4" />
            {[55, 95, 135, 175, 215, 255, 295, 335].map((y) => (
              <rect key={y} x="454" y={y} width="32" height="16" fill="#FACC15" fillOpacity="0.28" rx="2" />
            ))}
            <text x="470" y="30" textAnchor="middle" fill="#FDE047" fontSize="9" fontWeight="bold">WALKWAY</text>

            {/* Keep-Out Restricted Zone */}
            <rect
              x={ZONES.keepOut.x}
              y={ZONES.keepOut.y}
              width={ZONES.keepOut.w}
              height={ZONES.keepOut.h}
              rx="8"
              fill="url(#hazardStripe)"
              stroke="#EF4444"
              strokeWidth="2"
            />
            <text x={ZONES.keepOut.x + ZONES.keepOut.w / 2} y={ZONES.keepOut.y + 42} textAnchor="middle" fill="#FCA5A5" fontSize="10" fontWeight="bold">
              RESTRICTED
            </text>
            <text x={ZONES.keepOut.x + ZONES.keepOut.w / 2} y={ZONES.keepOut.y + 56} textAnchor="middle" fill="#FCA5A5" fontSize="9">
              KEEP-OUT ZONE
            </text>

            {/* Structural Pillar Obstacle */}
            <rect
              x={ZONES.pillar.x}
              y={ZONES.pillar.y}
              width={ZONES.pillar.w}
              height={ZONES.pillar.h}
              rx="6"
              fill="#475569"
              stroke="#94A3B8"
              strokeWidth="2"
            />
            <text x={ZONES.pillar.x + 25} y={ZONES.pillar.y + 31} textAnchor="middle" fill="#E2E8F0" fontSize="9" fontWeight="bold">
              PILLAR
            </text>

            {/* GTP Pick Station 1 */}
            <rect
              x={ZONES.pickStation.x}
              y={ZONES.pickStation.y}
              width={ZONES.pickStation.w}
              height={ZONES.pickStation.h}
              rx="10"
              fill="#064E3B"
              fillOpacity="0.45"
              stroke="#10B981"
              strokeWidth="2.5"
            />
            <text x={ZONES.pickStation.x + 72} y={ZONES.pickStation.y + 22} textAnchor="middle" fill="#6EE7B7" fontSize="10" fontWeight="bold">
              GTP PICK STATION 1
            </text>
            <text x={ZONES.pickStation.x + 72} y={ZONES.pickStation.y + 36} textAnchor="middle" fill="#A7F3D0" fontSize="9">
              Drop POD-A here
            </text>

            {/* Outbound Drop Bay */}
            <rect
              x={ZONES.outboundBay.x}
              y={ZONES.outboundBay.y}
              width={ZONES.outboundBay.w}
              height={ZONES.outboundBay.h}
              rx="10"
              fill="#1E3A8A"
              fillOpacity="0.45"
              stroke="#60A5FA"
              strokeWidth="2.5"
            />
            <text x={ZONES.outboundBay.x + 72} y={ZONES.outboundBay.y + 24} textAnchor="middle" fill="#93C5FD" fontSize="10" fontWeight="bold">
              OUTBOUND DROP BAY
            </text>
            <text x={ZONES.outboundBay.x + 72} y={ZONES.outboundBay.y + 38} textAnchor="middle" fill="#BFDBFE" fontSize="9">
              Drop POD-B / C here
            </text>

            {/* Auto-Charging Bay */}
            <rect
              x={ZONES.chargerBay.x}
              y={ZONES.chargerBay.y}
              width={ZONES.chargerBay.w}
              height={ZONES.chargerBay.h}
              rx="10"
              fill={chargingNow ? '#065F46' : '#1E293B'}
              stroke="#22C55E"
              strokeWidth="2.5"
            />
            <text x={ZONES.chargerBay.x + 57} y={ZONES.chargerBay.y + 22} textAnchor="middle" fill="#86EFAC" fontSize="10" fontWeight="bold">
              ⚡ CHARGER BAY
            </text>
            <text x={ZONES.chargerBay.x + 57} y={ZONES.chargerBay.y + 72} textAnchor="middle" fill="#4ADE80" fontSize="9">
              {chargingNow ? 'CHARGING ACTIVE' : 'Drive in to charge'}
            </text>

            {/* Stationary Rack Pods on Floor */}
            {pods.map((p) => {
              if (p.id === carryingPodId) return null;
              return (
                <g key={p.id} transform={`translate(${p.x}, ${p.y})`}>
                  <rect
                    x="-22"
                    y="-22"
                    width="44"
                    height="44"
                    rx="7"
                    fill={p.deliveredTo ? '#059669' : '#D97706'}
                    fillOpacity="0.88"
                    stroke="#FEF3C7"
                    strokeWidth="2"
                  />
                  <text y="3" textAnchor="middle" fill="#FFFFFF" fontSize="9" fontWeight="bold">
                    {p.label}
                  </text>
                  {p.deliveredTo && (
                    <text y="15" textAnchor="middle" fill="#D1FAE5" fontSize="8" fontWeight="bold">
                      ✓ DONE
                    </text>
                  )}
                </g>
              );
            })}

            {/* Moving Warehouse Worker / Pedestrian */}
            <g transform={`translate(${pedestrian.x}, ${pedestrian.y})`}>
              <circle r="15" fill="#FACC15" fillOpacity="0.22" stroke="#FACC15" strokeDasharray="3 2" />
              <circle r="9" fill="#FACC15" stroke="#141923" strokeWidth="2" />
              <text y="24" textAnchor="middle" fill="#FEF08A" fontSize="8" fontWeight="bold">
                WORKER
              </text>
            </g>

            {/* User-Controlled AMR Robot */}
            <g transform={`translate(${robot.x}, ${robot.y})`}>
              {/* Live LiDAR Safety Rings */}
              <circle r="54" fill={lidarColor} fillOpacity="0.09" stroke={lidarColor} strokeWidth="1.2" strokeDasharray="4 4" />
              <circle r="32" fill={lidarColor} fillOpacity="0.12" stroke={lidarColor} strokeWidth="1.2" />

              {/* Warning Horn Pulse */}
              {hornPulse && (
                <circle r="68" fill="none" stroke="#F26522" strokeWidth="3" strokeOpacity="0.85" />
              )}

              {/* Rotating AMR Chassis */}
              <g transform={`rotate(${robot.heading})`}>
                <rect
                  x="-20"
                  y="-16"
                  width="40"
                  height="32"
                  rx="8"
                  fill="#141923"
                  stroke={eStop ? '#EF4444' : '#F26522'}
                  strokeWidth="3"
                />
                {/* Forward Direction Nose + LiDAR Emitter */}
                <polygon points="15,-7 24,0 15,7" fill={eStop ? '#EF4444' : '#F26522'} />
                <circle cx="-11" cy="0" r="4" fill={eStop ? '#EF4444' : chargingNow ? '#22C55E' : '#38BDF8'} />
              </g>

              {/* Carried Rack Pod riding on top of AMR */}
              {carryingPodId && (
                <g>
                  <rect x="-15" y="-15" width="30" height="30" rx="5" fill="#F59E0B" stroke="#FFFFFF" strokeWidth="2" />
                  <text y="3" textAnchor="middle" fill="#141923" fontSize="8" fontWeight="900">
                    {carryingPodId}
                  </text>
                </g>
              )}
            </g>
          </svg>
        </div>

        {/* Right Column: Operator Control Deck + Missions */}
        <div className="space-y-3">
          {/* Speed + Directional Pad */}
          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold uppercase text-slate-700">Operator Drive Controls</span>
              <button
                type="button"
                onClick={resetSim}
                className="text-[11px] font-bold text-slate-600 hover:text-slate-900 flex items-center gap-1"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Reset
              </button>
            </div>

            {/* Speed Selector */}
            <div className="grid grid-cols-3 gap-1.5">
              {(Object.keys(SPEED_CFG) as SpeedMode[]).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setSpeedMode(m)}
                  className={`py-1.5 px-2 rounded-lg text-[11px] font-bold border transition ${
                    speedMode === m
                      ? 'bg-[#141923] text-white border-[#141923]'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-400'
                  }`}
                >
                  {m.toUpperCase()}
                </button>
              ))}
            </div>

            {/* Hold-to-Drive D-Pad */}
            <div className="grid grid-cols-3 gap-2 max-w-[200px] mx-auto pt-1 select-none">
              <div />
              <button
                type="button"
                {...bindHoldKey('arrowup')}
                className="h-12 rounded-xl bg-[#141923] hover:bg-[#F26522] active:scale-95 text-white flex items-center justify-center shadow"
                title="Forward (W / Up Arrow)"
              >
                <ArrowUp className="w-5 h-5" />
              </button>
              <div />
              <button
                type="button"
                {...bindHoldKey('arrowleft')}
                className="h-12 rounded-xl bg-[#141923] hover:bg-[#F26522] active:scale-95 text-white flex items-center justify-center shadow"
                title="Left (A / Left Arrow)"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={toggleLiftPod}
                className={`h-12 rounded-xl text-[10px] font-black flex flex-col items-center justify-center shadow border ${
                  carryingPodId
                    ? 'bg-amber-500 text-white border-amber-600'
                    : 'bg-[#FFF3EC] text-[#F26522] border-[#F26522]'
                }`}
                title="Lift / Drop Rack (Spacebar)"
              >
                <Box className="w-4 h-4" />
                <span>{carryingPodId ? 'DROP' : 'LIFT'}</span>
              </button>
              <button
                type="button"
                {...bindHoldKey('arrowright')}
                className="h-12 rounded-xl bg-[#141923] hover:bg-[#F26522] active:scale-95 text-white flex items-center justify-center shadow"
                title="Right (D / Right Arrow)"
              >
                <ArrowRight className="w-5 h-5" />
              </button>
              <div />
              <button
                type="button"
                {...bindHoldKey('arrowdown')}
                className="h-12 rounded-xl bg-[#141923] hover:bg-[#F26522] active:scale-95 text-white flex items-center justify-center shadow"
                title="Reverse (S / Down Arrow)"
              >
                <ArrowDown className="w-5 h-5" />
              </button>
              <div />
            </div>

            {/* Work Actions */}
            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={toggleLiftPod}
                className="py-2 px-3 rounded-xl bg-[#F26522] hover:bg-[#d95516] text-white text-xs font-bold flex items-center justify-center gap-1.5"
              >
                <Box className="w-4 h-4" />
                {carryingPodId ? 'Lower Pod (Space)' : 'Lift Pod (Space)'}
              </button>
              <button
                type="button"
                onClick={triggerHorn}
                className="py-2 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold flex items-center justify-center gap-1.5"
              >
                <Volume2 className="w-4 h-4 text-[#F26522]" /> Warning Beep (H)
              </button>
            </div>

            <button
              type="button"
              onClick={triggerEStop}
              className={`w-full py-2.5 rounded-xl font-black text-xs flex items-center justify-center gap-2 transition shadow ${
                eStop
                  ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                  : 'bg-red-600 hover:bg-red-700 text-white'
              }`}
            >
              {eStop ? (
                <>
                  <ShieldCheck className="w-4 h-4" /> Twist-Release &amp; Reset E-Stop (E)
                </>
              ) : (
                <>
                  <OctagonAlert className="w-4 h-4" /> EMERGENCY STOP (E)
                </>
              )}
            </button>
          </div>

          {/* Shift Work Missions Checklist */}
          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm space-y-2">
            <div className="text-xs font-extrabold uppercase text-slate-700 flex items-center justify-between">
              <span>Live Shift Missions</span>
              {allMissionsDone && (
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 font-bold">
                  ALL COMPLETE ✓
                </span>
              )}
            </div>
            <div className="space-y-1.5 text-xs">
              <div className={`p-2 rounded-lg border flex items-center gap-2 ${pickedAny ? 'bg-emerald-50 border-emerald-200 text-emerald-900' : 'bg-slate-50 border-slate-200 text-slate-700'}`}>
                <CheckCircle2 className={`w-4 h-4 shrink-0 ${pickedAny ? 'text-emerald-600' : 'text-slate-300'}`} />
                <span>1. Drive under <strong>POD-A</strong> and press <strong>Lift</strong> (Space).</span>
              </div>
              <div className={`p-2 rounded-lg border flex items-center gap-2 ${podADelivered ? 'bg-emerald-50 border-emerald-200 text-emerald-900' : 'bg-slate-50 border-slate-200 text-slate-700'}`}>
                <CheckCircle2 className={`w-4 h-4 shrink-0 ${podADelivered ? 'text-emerald-600' : 'text-slate-300'}`} />
                <span>2. Deliver <strong>POD-A</strong> to <strong>GTP Pick Station 1</strong> &amp; Lower.</span>
              </div>
              <div className={`p-2 rounded-lg border flex items-center gap-2 ${anySecondGoal ? 'bg-emerald-50 border-emerald-200 text-emerald-900' : 'bg-slate-50 border-slate-200 text-slate-700'}`}>
                <CheckCircle2 className={`w-4 h-4 shrink-0 ${anySecondGoal ? 'text-emerald-600' : 'text-slate-300'}`} />
                <span>3. Deliver <strong>POD-B/C</strong> to Outbound OR charge at <strong>Charger Bay</strong>.</span>
              </div>
            </div>
          </div>

          {/* Live Operator Activity Log */}
          <div className="bg-[#141923] text-slate-200 rounded-2xl p-3.5 border border-slate-800 space-y-1.5">
            <div className="text-[10px] font-bold uppercase tracking-wider text-[#F26522] flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5" /> Live AMR Event Log
            </div>
            <div className="max-h-32 overflow-y-auto space-y-1 text-[11px] font-mono">
              {logs.map((line, i) => (
                <div key={i} className={i === 0 ? 'text-white font-semibold' : 'text-slate-400'}>
                  {line}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {safetyViolations > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-3 text-xs text-red-900 flex items-center gap-2">
          <AlertOctagon className="w-4 h-4 text-red-600 shrink-0" />
          <span>
            <strong>Safety Coaching:</strong> You entered the Restricted Keep-Out Zone ({safetyViolations} time(s)). In a real warehouse, never drive an AMR through fenced or red-marked exclusion zones.
          </span>
        </div>
      )}
    </div>
  );
};
