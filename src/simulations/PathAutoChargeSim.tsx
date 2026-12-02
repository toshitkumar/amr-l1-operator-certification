import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  BatteryCharging,
  CheckCircle2,
  MapPin,
  OctagonAlert,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Route,
  Sparkles,
  Trash2,
  Zap,
} from 'lucide-react';

export type StopActionType = 'load' | 'unload' | 'inspect' | 'pass';

export interface AssignedStop {
  id: string;
  label: string;
  x: number;
  y: number;
  action: StopActionType;
  dwellSec: number;
  completed: boolean;
}

interface StationDef {
  id: string;
  label: string;
  short: string;
  x: number;
  y: number;
  color: string;
}

interface PathAutoChargeSimProps {
  onComplete?: (score: number, passed: boolean) => void;
}

const FLOOR_W = 720;
const FLOOR_H = 430;

const CHARGER = { id: 'CHARGER', label: 'Auto-Charging Dock', x: 92, y: 355 };
const OBSTACLE_BOX = { x: 355, y: 155, w: 60, h: 60 }; // Center corridor obstacle when toggled ON

const STATIONS: StationDef[] = [
  { id: 'INBOUND', label: 'Inbound Receiving Dock', short: 'INBOUND', x: 95, y: 85, color: '#38BDF8' },
  { id: 'RACK-A', label: 'Storage Rack Zone A', short: 'RACK-A', x: 265, y: 90, color: '#F59E0B' },
  { id: 'RACK-B', label: 'Storage Rack Zone B', short: 'RACK-B', x: 265, y: 270, color: '#F59E0B' },
  { id: 'PICK-1', label: 'GTP Pick Station 1', short: 'PICK-1', x: 485, y: 88, color: '#10B981' },
  { id: 'QC-BAY', label: 'QC & Packing Bay', short: 'QC-BAY', x: 485, y: 275, color: '#A855F7' },
  { id: 'OUTBOUND', label: 'Outbound Dispatch Dock', short: 'OUTBOUND', x: 635, y: 185, color: '#F26522' },
];

const ACTION_LABELS: Record<StopActionType, string> = {
  load: 'Load Goods',
  unload: 'Unload Goods',
  inspect: 'QC / Wait',
  pass: 'Waypoint Pass',
};

type MissionPhase =
  | 'idle'
  | 'driving'
  | 'dwelling'
  | 'routing_to_charger'
  | 'charging'
  | 'paused'
  | 'estop'
  | 'completed';

function makeDefaultAutoChargeRoute(): AssignedStop[] {
  return [
    { id: 's-1', label: 'Inbound Receiving Dock', x: 95, y: 85, action: 'load', dwellSec: 2, completed: false },
    { id: 's-2', label: 'Storage Rack Zone A', x: 265, y: 90, action: 'unload', dwellSec: 2, completed: false },
    { id: 's-3', label: 'GTP Pick Station 1', x: 485, y: 88, action: 'load', dwellSec: 2, completed: false },
    { id: 's-4', label: 'Outbound Dispatch Dock', x: 635, y: 185, action: 'unload', dwellSec: 2, completed: false },
  ];
}

function segmentHitsObstacle(ax: number, ay: number, bx: number, by: number): boolean {
  const pad = 22;
  const rx1 = OBSTACLE_BOX.x - pad;
  const ry1 = OBSTACLE_BOX.y - pad;
  const rx2 = OBSTACLE_BOX.x + OBSTACLE_BOX.w + pad;
  const ry2 = OBSTACLE_BOX.y + OBSTACLE_BOX.h + pad;
  for (let i = 1; i <= 16; i++) {
    const t = i / 16;
    const px = ax + (bx - ax) * t;
    const py = ay + (by - ay) * t;
    if (px >= rx1 && px <= rx2 && py >= ry1 && py <= ry2) return true;
  }
  return false;
}

export const PathAutoChargeSim: React.FC<PathAutoChargeSimProps> = ({ onComplete }) => {
  const [stops, setStops] = useState<AssignedStop[]>(makeDefaultAutoChargeRoute);
  const [robot, setRobot] = useState({ x: 92, y: 270, heading: -90 });
  const [battery, setBattery] = useState(38);
  const [startBattery, setStartBattery] = useState(38);
  const [autoChargeThreshold, setAutoChargeThreshold] = useState(25);
  const [targetCharge, setTargetCharge] = useState(85);
  const [obstacleEnabled, setObstacleEnabled] = useState(false);

  const [phase, setPhase] = useState<MissionPhase>('idle');
  const [currentStopIdx, setCurrentStopIdx] = useState(0);
  const [dwellRemaining, setDwellRemaining] = useState(0);
  const [carryingLoad, setCarryingLoad] = useState(false);
  const [detourPoint, setDetourPoint] = useState<{ x: number; y: number } | null>(null);
  const [autoChargeCount, setAutoChargeCount] = useState(0);
  const [logs, setLogs] = useState<string[]>([
    'Route ready! Click stations or any open floor space to add stops, then press "Start Autonomous Mission".',
  ]);
  const [reportedComplete, setReportedComplete] = useState(false);

  const stateRef = useRef({
    robot,
    battery,
    phase,
    stops,
    currentStopIdx,
    dwellRemaining,
    autoChargeThreshold,
    targetCharge,
    obstacleEnabled,
    detourPoint,
  });
  stateRef.current = {
    robot,
    battery,
    phase,
    stops,
    currentStopIdx,
    dwellRemaining,
    autoChargeThreshold,
    targetCharge,
    obstacleEnabled,
    detourPoint,
  };

  const pushLog = useCallback((msg: string) => {
    const t = new Date().toLocaleTimeString([], { hour12: false, minute: '2-digit', second: '2-digit' });
    setLogs((prev) => [`${t} — ${msg}`, ...prev].slice(0, 14));
  }, []);

  const addStop = (label: string, x: number, y: number, action: StopActionType = 'load') => {
    const id = `stop-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    setStops((prev) => [...prev, { id, label, x: Math.round(x), y: Math.round(y), action, dwellSec: 2, completed: false }]);
    pushLog(`Added Stop: ${label} (${ACTION_LABELS[action]}).`);
  };

  const handleFloorClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (phase === 'driving' || phase === 'dwelling' || phase === 'routing_to_charger' || phase === 'charging') {
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * FLOOR_W;
    const y = ((e.clientY - rect.top) / rect.height) * FLOOR_H;

    // Ignore clicks directly inside Charger bay
    if (Math.hypot(x - CHARGER.x, y - CHARGER.y) < 42) {
      pushLog('Charger Dock is used automatically when battery is low (or click "Send to Charger Now").');
      return;
    }

    // Snap to station if close
    const nearStation = STATIONS.find((s) => Math.hypot(s.x - x, s.y - y) < 38);
    if (nearStation) {
      const defaultAction: StopActionType =
        nearStation.id === 'INBOUND' || nearStation.id === 'RACK-A' ? 'load' : nearStation.id === 'QC-BAY' ? 'inspect' : 'unload';
      addStop(nearStation.label, nearStation.x, nearStation.y, defaultAction);
      return;
    }

    addStop(`Custom Waypoint (${Math.round(x)}, ${Math.round(y)})`, x, y, 'pass');
  };

  const updateStop = (id: string, patch: Partial<AssignedStop>) => {
    setStops((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  };

  const moveStop = (idx: number, dir: -1 | 1) => {
    const next = idx + dir;
    if (next < 0 || next >= stops.length) return;
    setStops((prev) => {
      const copy = [...prev];
      const [item] = copy.splice(idx, 1);
      copy.splice(next, 0, item);
      return copy;
    });
  };

  const removeStop = (id: string) => {
    setStops((prev) => prev.filter((s) => s.id !== id));
  };

  const loadPreset = (type: 'autocharge' | 'express') => {
    setDetourPoint(null);
    setRobot({ x: 92, y: 270, heading: -90 });
    setCarryingLoad(false);
    setCurrentStopIdx(0);
    setPhase('idle');
    if (type === 'autocharge') {
      setStops(makeDefaultAutoChargeRoute());
      setBattery(36);
      setStartBattery(36);
      setAutoChargeThreshold(25);
      setTargetCharge(85);
      pushLog('Loaded Preset: 4-Stop Warehouse Loop + Auto-Charge Demo (Starts at 36% battery, auto-charges at ≤25%).');
    } else {
      setStops([
        { id: 'ex-1', label: 'Storage Rack Zone B', x: 265, y: 270, action: 'load', dwellSec: 2, completed: false },
        { id: 'ex-2', label: 'QC & Packing Bay', x: 485, y: 275, action: 'inspect', dwellSec: 2, completed: false },
        { id: 'ex-3', label: 'Outbound Dispatch Dock', x: 635, y: 185, action: 'unload', dwellSec: 2, completed: false },
      ]);
      setBattery(78);
      setStartBattery(78);
      pushLog('Loaded Preset: Express 3-Stop Pick, QC & Outbound Route.');
    }
  };

  const startOrResume = () => {
    if (stops.length === 0) {
      pushLog('Please add at least 1 stop on the warehouse map before starting.');
      return;
    }
    if (phase === 'idle' || phase === 'completed') {
      setStops((prev) => prev.map((s) => ({ ...s, completed: false })));
      setCurrentStopIdx(0);
      setDetourPoint(null);
      setPhase('driving');
      pushLog(`Autonomous mission STARTED (${stops.length} assigned stops). Heading to Stop #1: ${stops[0].label}.`);
    } else if (phase === 'paused' || phase === 'estop') {
      setPhase('driving');
      pushLog('Autonomous mission RESUMED.');
    }
  };

  const sendToChargerNow = () => {
    if (phase === 'charging' || phase === 'routing_to_charger') return;
    setDetourPoint(null);
    setPhase('routing_to_charger');
    pushLog('Operator command: Routing AMR immediately to Auto-Charging Dock.');
  };

  const resetAll = () => {
    setPhase('idle');
    setRobot({ x: 92, y: 270, heading: -90 });
    setBattery(startBattery);
    setCurrentStopIdx(0);
    setDwellRemaining(0);
    setCarryingLoad(false);
    setDetourPoint(null);
    setStops((prev) => prev.map((s) => ({ ...s, completed: false })));
    pushLog('Mission reset to start position.');
  };

  // Autonomous navigation, obstacle detour, stop dwell & auto-charging engine (25fps)
  useEffect(() => {
    const timer = setInterval(() => {
      const st = stateRef.current;

      if (st.phase === 'idle' || st.phase === 'paused' || st.phase === 'estop' || st.phase === 'completed') {
        return;
      }

      // 1. CHARGING AT DOCK
      if (st.phase === 'charging') {
        const nextBat = Math.min(100, Number((st.battery + 1.15).toFixed(1)));
        setBattery(nextBat);
        if (nextBat >= st.targetCharge) {
          const hasRemaining = st.currentStopIdx < st.stops.length && st.stops.some((s) => !s.completed);
          if (hasRemaining) {
            pushLog(`AUTO-CHARGE COMPLETE (${Math.round(nextBat)}%)! Undocking and resuming Stop #${st.currentStopIdx + 1}: ${st.stops[st.currentStopIdx]?.label}.`);
            setPhase('driving');
          } else {
            pushLog(`AUTO-CHARGE COMPLETE (${Math.round(nextBat)}%)! AMR parked & ready for next dispatch.`);
            setPhase('completed');
          }
        }
        return;
      }

      // 2. DWELLING AT ASSIGNED STOP (Load / Unload / Inspect timer)
      if (st.phase === 'dwelling') {
        const left = Number((st.dwellRemaining - 0.04).toFixed(2));
        if (left > 0) {
          setDwellRemaining(left);
          return;
        }
        const finishedStop = st.stops[st.currentStopIdx];
        if (finishedStop) {
          if (finishedStop.action === 'load') setCarryingLoad(true);
          if (finishedStop.action === 'unload') setCarryingLoad(false);
        }
        setStops((prev) => prev.map((s, idx) => (idx === st.currentStopIdx ? { ...s, completed: true } : s)));
        const nextIdx = st.currentStopIdx + 1;
        setCurrentStopIdx(nextIdx);
        setDwellRemaining(0);

        if (nextIdx >= st.stops.length) {
          pushLog('ALL ASSIGNED STOPS COMPLETED! Mission finished cleanly.');
          setPhase('completed');
          if (!reportedComplete && onComplete) {
            setReportedComplete(true);
            onComplete(100, true);
          }
        } else {
          pushLog(`Departing for Stop #${nextIdx + 1}: ${st.stops[nextIdx].label}.`);
          setPhase('driving');
        }
        return;
      }

      // 3. DRIVING (either to next assigned stop OR routing_to_charger)
      const isGoingCharger = st.phase === 'routing_to_charger';
      const activeStop = st.stops[st.currentStopIdx];
      if (!isGoingCharger && !activeStop) {
        setPhase('completed');
        return;
      }

      // Trigger Automatic Low-Battery Docking during mission!
      if (!isGoingCharger && st.battery <= st.autoChargeThreshold) {
        setAutoChargeCount((c) => c + 1);
        setDetourPoint(null);
        setPhase('routing_to_charger');
        pushLog(
          `LOW BATTERY (${Math.round(st.battery)}% ≤ ${st.autoChargeThreshold}%)! Pausing route at Stop #${st.currentStopIdx + 1} → Auto-routing to Charging Dock.`
        );
        return;
      }

      const finalTarget = isGoingCharger ? CHARGER : { x: activeStop.x, y: activeStop.y };

      // Dynamic obstacle avoidance detour calculation
      let moveTarget = finalTarget;
      if (st.detourPoint) {
        moveTarget = st.detourPoint;
      } else if (st.obstacleEnabled && segmentHitsObstacle(st.robot.x, st.robot.y, finalTarget.x, finalTarget.y)) {
        const detourY = st.robot.y < OBSTACLE_BOX.y + OBSTACLE_BOX.h / 2 ? 120 : 295;
        const dp = { x: OBSTACLE_BOX.x + OBSTACLE_BOX.w / 2, y: detourY };
        setDetourPoint(dp);
        moveTarget = dp;
        pushLog('OBSTACLE DETECTED in central corridor — LiDAR planner computing safe detour!');
      }

      const dx = moveTarget.x - st.robot.x;
      const dy = moveTarget.y - st.robot.y;
      const d = Math.hypot(dx, dy);
      const speedPx = 3.6;

      if (d <= speedPx + 1) {
        setRobot((r) => ({ ...r, x: moveTarget.x, y: moveTarget.y }));
        if (st.detourPoint && moveTarget.x === st.detourPoint.x && moveTarget.y === st.detourPoint.y) {
          setDetourPoint(null);
          return;
        }
        if (isGoingCharger) {
          setPhase('charging');
          pushLog(`Docked cleanly at Auto-Charging Bay. Charging from ${Math.round(st.battery)}% to ${st.targetCharge}%...`);
        } else {
          const dwell = activeStop.action === 'pass' ? 0.5 : activeStop.dwellSec;
          setDwellRemaining(dwell);
          setPhase('dwelling');
          pushLog(`Arrived Stop #${st.currentStopIdx + 1} (${activeStop.label}) — Executing: ${ACTION_LABELS[activeStop.action]} (${dwell}s).`);
        }
        return;
      }

      const vx = (dx / d) * speedPx;
      const vy = (dy / d) * speedPx;
      const heading = Math.round((Math.atan2(vy, vx) * 180) / Math.PI);
      setRobot({ x: st.robot.x + vx, y: st.robot.y + vy, heading });

      // Realistic battery drain while traveling (~0.095% per tick so auto-charge triggers clearly on demo loop)
      const drain = isGoingCharger ? 0.03 : 0.11;
      setBattery((b) => Math.max(5, Number((b - drain).toFixed(2))));
    }, 40);

    return () => clearInterval(timer);
  }, [onComplete, pushLog, reportedComplete]);

  // Build SVG route polyline points
  const routePoints = [
    `${Math.round(robot.x)},${Math.round(robot.y)}`,
    ...stops.slice(currentStopIdx).map((s) => `${s.x},${s.y}`),
  ].join(' ');

  const phaseBadge: Record<MissionPhase, { label: string; cls: string }> = {
    idle: { label: 'READY TO DISPATCH', cls: 'bg-slate-700 text-slate-200' },
    driving: { label: 'AUTONOMOUS DRIVING', cls: 'bg-[#F26522] text-white' },
    dwelling: { label: `STOP ACTION (${dwellRemaining.toFixed(1)}s)`, cls: 'bg-blue-600 text-white' },
    routing_to_charger: { label: 'LOW BATTERY → ROUTING TO CHARGER', cls: 'bg-amber-500 text-slate-950' },
    charging: { label: `AUTO-CHARGING (${Math.round(battery)}% → ${targetCharge}%)`, cls: 'bg-emerald-600 text-white' },
    paused: { label: 'MISSION PAUSED', cls: 'bg-amber-600 text-white' },
    estop: { label: 'EMERGENCY STOP', cls: 'bg-red-600 text-white' },
    completed: { label: 'MISSION COMPLETED ✓', cls: 'bg-emerald-600 text-white' },
  };

  return (
    <div className="space-y-4">
      {/* Live Mission Status & Auto-Charge Telemetry Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-2.5">
        <div className="lg:col-span-2 bg-[#141923] text-white rounded-xl p-3 border border-slate-700 flex items-center justify-between gap-2">
          <div>
            <div className="text-[10px] uppercase font-bold text-slate-400">Autonomous Mission State</div>
            <div className="mt-1">
              <span className={`text-[11px] font-black px-2.5 py-1 rounded-full ${phaseBadge[phase].cls}`}>
                {phaseBadge[phase].label}
              </span>
            </div>
          </div>
          <div className="text-right">
            <div className="text-[10px] text-slate-400 uppercase font-bold">Auto-Charges</div>
            <div className="text-lg font-black text-emerald-400">{autoChargeCount}</div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-3 border border-slate-200">
          <div className="text-[10px] uppercase font-bold text-slate-500 flex items-center justify-between">
            <span>AMR Battery</span>
            <BatteryCharging className={`w-4 h-4 ${phase === 'charging' ? 'text-emerald-600 animate-pulse' : 'text-slate-400'}`} />
          </div>
          <div className="text-base font-black text-slate-900 mt-0.5">
            {Math.round(battery)}% <span className="text-[10px] font-semibold text-slate-500">(Auto ≤ {autoChargeThreshold}%)</span>
          </div>
          <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden mt-1">
            <div
              className={`h-full transition-all ${battery <= autoChargeThreshold ? 'bg-red-500' : phase === 'charging' ? 'bg-emerald-500' : 'bg-[#F26522]'}`}
              style={{ width: `${battery}%` }}
            />
          </div>
        </div>

        <div className="bg-white rounded-xl p-3 border border-slate-200">
          <div className="text-[10px] uppercase font-bold text-slate-500">Stops Completed</div>
          <div className="text-base font-black text-slate-900 mt-0.5">
            {stops.filter((s) => s.completed).length} / {stops.length}
          </div>
          <div className="text-[10px] text-slate-500">
            Load: {carryingLoad ? 'Carrying Goods' : 'Empty Deck'}
          </div>
        </div>

        <div className="bg-white rounded-xl p-3 border border-slate-200 flex flex-col justify-between">
          <div className="text-[10px] uppercase font-bold text-slate-500">Corridor Obstacle</div>
          <button
            type="button"
            onClick={() => {
              setObstacleEnabled((o) => !o);
              setDetourPoint(null);
            }}
            className={`mt-1 py-1 px-2 rounded-lg text-[11px] font-bold border transition ${
              obstacleEnabled
                ? 'bg-red-50 border-red-400 text-red-700'
                : 'bg-slate-50 border-slate-300 text-slate-700 hover:border-slate-500'
            }`}
          >
            {obstacleEnabled ? '⚠ Obstacle ON (Reroute)' : '+ Spawn Aisle Obstacle'}
          </button>
        </div>
      </div>

      {/* Main Split: Clickable Warehouse Route Map + Stop Queue & Auto-Charge Config */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        {/* Interactive Map */}
        <div className="xl:col-span-2 space-y-3">
          <div className="bg-[#0F131B] rounded-2xl p-3 border border-slate-800 shadow-lg">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2 px-1">
              <span className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                <Route className="w-4 h-4 text-[#F26522]" />
                Click any Station or Floor Point to Assign Stops
              </span>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => loadPreset('autocharge')}
                  className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-[#F26522]/20 border border-[#F26522] text-[#F26522] hover:bg-[#F26522] hover:text-white transition"
                >
                  <Sparkles className="w-3 h-3 inline mr-1" />
                  Auto-Charge Demo Loop
                </button>
                <button
                  type="button"
                  onClick={() => loadPreset('express')}
                  className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-slate-800 border border-slate-700 text-slate-300 hover:text-white"
                >
                  3-Stop Express
                </button>
              </div>
            </div>

            <svg
              viewBox={`0 0 ${FLOOR_W} ${FLOOR_H}`}
              onClick={handleFloorClick}
              className="w-full h-auto rounded-xl bg-[#18202E] border border-slate-700 cursor-crosshair"
            >
              <defs>
                <pattern id="pathGrid" width="40" height="40" patternUnits="userSpaceOnUse">
                  <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#253145" strokeWidth="1" />
                </pattern>
              </defs>
              <rect width={FLOOR_W} height={FLOOR_H} fill="url(#pathGrid)" />

              {/* Auto-Charging Dock Bay */}
              <g>
                <rect
                  x={CHARGER.x - 52}
                  y={CHARGER.y - 38}
                  width="104"
                  height="76"
                  rx="10"
                  fill={phase === 'charging' ? '#065F46' : '#0F2922'}
                  stroke="#22C55E"
                  strokeWidth={phase === 'charging' || phase === 'routing_to_charger' ? '3.5' : '2'}
                />
                <text x={CHARGER.x} y={CHARGER.y - 16} textAnchor="middle" fill="#86EFAC" fontSize="10" fontWeight="bold">
                  ⚡ AUTO-CHARGER
                </text>
                <text x={CHARGER.x} y={CHARGER.y + 26} textAnchor="middle" fill="#4ADE80" fontSize="9">
                  {phase === 'charging' ? `CHARGING ${Math.round(battery)}%` : `Auto at ≤${autoChargeThreshold}%`}
                </text>
              </g>

              {/* Named Warehouse Stations (Clickable) */}
              {STATIONS.map((s) => (
                <g key={s.id} className="cursor-pointer">
                  <rect
                    x={s.x - 48}
                    y={s.y - 26}
                    width="96"
                    height="52"
                    rx="9"
                    fill="#1E293B"
                    stroke={s.color}
                    strokeWidth="2"
                  />
                  <text x={s.x} y={s.y - 4} textAnchor="middle" fill={s.color} fontSize="10" fontWeight="bold">
                    {s.short}
                  </text>
                  <text x={s.x} y={s.y + 12} textAnchor="middle" fill="#CBD5E1" fontSize="8">
                    Click to add stop
                  </text>
                </g>
              ))}

              {/* Optional Dynamic Obstacle in Central Corridor */}
              {obstacleEnabled && (
                <g>
                  <rect
                    x={OBSTACLE_BOX.x}
                    y={OBSTACLE_BOX.y}
                    width={OBSTACLE_BOX.w}
                    height={OBSTACLE_BOX.h}
                    rx="6"
                    fill="#7F1D1D"
                    stroke="#EF4444"
                    strokeWidth="2.5"
                  />
                  <text
                    x={OBSTACLE_BOX.x + OBSTACLE_BOX.w / 2}
                    y={OBSTACLE_BOX.y + 27}
                    textAnchor="middle"
                    fill="#FCA5A5"
                    fontSize="9"
                    fontWeight="bold"
                  >
                    BLOCKED
                  </text>
                  <text
                    x={OBSTACLE_BOX.x + OBSTACLE_BOX.w / 2}
                    y={OBSTACLE_BOX.y + 41}
                    textAnchor="middle"
                    fill="#FECACA"
                    fontSize="8"
                  >
                    PALLET
                  </text>
                </g>
              )}

              {/* Assigned Route Path Line */}
              {stops.length > 0 && (
                <polyline
                  points={routePoints}
                  fill="none"
                  stroke="#F26522"
                  strokeWidth="3"
                  strokeDasharray="8 6"
                  strokeOpacity="0.85"
                />
              )}

              {/* Active Detour Line */}
              {detourPoint && (
                <line
                  x1={robot.x}
                  y1={robot.y}
                  x2={detourPoint.x}
                  y2={detourPoint.y}
                  stroke="#38BDF8"
                  strokeWidth="3"
                  strokeDasharray="5 4"
                />
              )}

              {/* Active Auto-Charge Return Line */}
              {phase === 'routing_to_charger' && (
                <line
                  x1={robot.x}
                  y1={robot.y}
                  x2={CHARGER.x}
                  y2={CHARGER.y}
                  stroke="#22C55E"
                  strokeWidth="3.5"
                  strokeDasharray="6 4"
                />
              )}

              {/* Numbered Assigned Stop Pins */}
              {stops.map((st, idx) => (
                <g key={st.id} transform={`translate(${st.x}, ${st.y})`}>
                  <circle
                    r="13"
                    fill={st.completed ? '#10B981' : idx === currentStopIdx && phase !== 'idle' ? '#F26522' : '#141923'}
                    stroke="#FFFFFF"
                    strokeWidth="2"
                  />
                  <text y="4" textAnchor="middle" fill="#FFFFFF" fontSize="10" fontWeight="900">
                    {st.completed ? '✓' : idx + 1}
                  </text>
                </g>
              ))}

              {/* Autonomous AMR Robot */}
              <g transform={`translate(${robot.x}, ${robot.y})`}>
                {phase === 'charging' && (
                  <circle r="32" fill="#22C55E" fillOpacity="0.22" stroke="#22C55E" strokeWidth="2" strokeDasharray="4 3" />
                )}
                {phase === 'dwelling' && (
                  <circle r="30" fill="#3B82F6" fillOpacity="0.2" stroke="#60A5FA" strokeWidth="2" />
                )}
                <g transform={`rotate(${robot.heading})`}>
                  <rect
                    x="-19"
                    y="-15"
                    width="38"
                    height="30"
                    rx="7"
                    fill="#141923"
                    stroke={
                      phase === 'estop'
                        ? '#EF4444'
                        : phase === 'charging' || phase === 'routing_to_charger'
                        ? '#22C55E'
                        : '#F26522'
                    }
                    strokeWidth="3"
                  />
                  <polygon points="14,-6 23,0 14,6" fill="#F26522" />
                </g>
                {carryingLoad && (
                  <rect x="-10" y="-10" width="20" height="20" rx="3" fill="#F59E0B" stroke="#FFFFFF" strokeWidth="1.5" />
                )}
                {phase === 'charging' && (
                  <text y="4" textAnchor="middle" fill="#4ADE80" fontSize="14" fontWeight="900">
                    ⚡
                  </text>
                )}
              </g>
            </svg>
          </div>

          {/* Primary Mission Control Bar */}
          <div className="bg-white border border-slate-200 rounded-2xl p-3.5 shadow-sm flex flex-wrap items-center gap-2">
            {(phase === 'idle' || phase === 'paused' || phase === 'estop' || phase === 'completed') ? (
              <button
                type="button"
                onClick={startOrResume}
                className="px-4 py-2.5 rounded-xl bg-[#F26522] hover:bg-[#d95516] text-white text-xs font-extrabold flex items-center gap-1.5 shadow"
              >
                <Play className="w-4 h-4" />
                {phase === 'paused' || phase === 'estop' ? 'Resume Mission' : 'Start Autonomous Mission'}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setPhase('paused');
                  pushLog('Mission paused by operator.');
                }}
                className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-extrabold flex items-center gap-1.5"
              >
                <Pause className="w-4 h-4" /> Pause
              </button>
            )}

            <button
              type="button"
              onClick={sendToChargerNow}
              className="px-3.5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5"
            >
              <BatteryCharging className="w-4 h-4" /> Send to Charger Now
            </button>

            <button
              type="button"
              onClick={() => {
                setPhase('estop');
                pushLog('EMERGENCY STOP triggered — Autonomous drive halted.');
              }}
              className="px-3.5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold flex items-center gap-1.5"
            >
              <OctagonAlert className="w-4 h-4" /> E-Stop
            </button>

            <button
              type="button"
              onClick={resetAll}
              className="px-3 py-2.5 rounded-xl border border-slate-300 hover:bg-slate-100 text-slate-700 text-xs font-bold flex items-center gap-1.5 ml-auto"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset
            </button>
          </div>
        </div>

        {/* Right Column: Assigned Stops Queue + Auto-Charging Settings + Log */}
        <div className="space-y-3">
          {/* Auto-Charging Policy Card */}
          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm space-y-3">
            <div className="text-xs font-extrabold uppercase text-slate-700 flex items-center gap-1.5">
              <Zap className="w-4 h-4 text-emerald-600" /> Auto-Charging Rules
            </div>
            <div className="space-y-2 text-xs">
              <div>
                <div className="flex justify-between font-semibold text-slate-700 mb-1">
                  <span>Starting Battery</span>
                  <span className="text-[#F26522] font-bold">{startBattery}%</span>
                </div>
                <input
                  type="range"
                  min={22}
                  max={100}
                  value={startBattery}
                  disabled={phase !== 'idle' && phase !== 'completed'}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    setStartBattery(v);
                    setBattery(v);
                  }}
                  className="w-full accent-[#F26522]"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">Auto-Charge Trigger</label>
                  <select
                    value={autoChargeThreshold}
                    onChange={(e) => setAutoChargeThreshold(Number(e.target.value))}
                    className="w-full rounded-lg border border-slate-300 px-2 py-1.5 text-xs font-semibold"
                  >
                    <option value={20}>≤ 20% Battery</option>
                    <option value={25}>≤ 25% Battery</option>
                    <option value={30}>≤ 30% Battery</option>
                    <option value={35}>≤ 35% Battery</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">Resume Target</label>
                  <select
                    value={targetCharge}
                    onChange={(e) => setTargetCharge(Number(e.target.value))}
                    className="w-full rounded-lg border border-slate-300 px-2 py-1.5 text-xs font-semibold"
                  >
                    <option value={80}>80% Opportunity</option>
                    <option value={85}>85% Recommended</option>
                    <option value={100}>100% Full Charge</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Assigned Path & Stops List */}
          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold uppercase text-slate-700 flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-[#F26522]" /> Assigned Stops ({stops.length})
              </span>
              {stops.length > 0 && phase === 'idle' && (
                <button
                  type="button"
                  onClick={() => setStops([])}
                  className="text-[11px] font-bold text-red-600 hover:underline"
                >
                  Clear All
                </button>
              )}
            </div>

            {stops.length === 0 ? (
              <div className="text-xs text-slate-500 bg-slate-50 border border-dashed border-slate-300 rounded-xl p-3 text-center">
                <Plus className="w-4 h-4 mx-auto mb-1 text-slate-400" />
                Click stations on the map to assign stops!
              </div>
            ) : (
              <div className="space-y-1.5 max-h-52 overflow-y-auto pr-1">
                {stops.map((st, idx) => (
                  <div
                    key={st.id}
                    className={`p-2 rounded-xl border text-xs space-y-1.5 ${
                      st.completed
                        ? 'bg-emerald-50 border-emerald-200'
                        : idx === currentStopIdx && phase !== 'idle'
                        ? 'bg-[#FFF3EC] border-[#F26522]'
                        : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="font-bold text-slate-900 truncate flex items-center gap-1.5">
                        <span className="w-5 h-5 rounded-full bg-[#141923] text-white text-[10px] font-bold inline-flex items-center justify-center shrink-0">
                          {st.completed ? '✓' : idx + 1}
                        </span>
                        <span className="truncate">{st.label}</span>
                      </span>
                      {phase === 'idle' && (
                        <div className="flex items-center gap-0.5 shrink-0">
                          <button type="button" onClick={() => moveStop(idx, -1)} className="p-1 hover:bg-slate-200 rounded" title="Move Up">
                            <ArrowUp className="w-3 h-3" />
                          </button>
                          <button type="button" onClick={() => moveStop(idx, 1)} className="p-1 hover:bg-slate-200 rounded" title="Move Down">
                            <ArrowDown className="w-3 h-3" />
                          </button>
                          <button type="button" onClick={() => removeStop(st.id)} className="p-1 hover:bg-red-100 text-red-600 rounded" title="Remove">
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <select
                        value={st.action}
                        disabled={phase !== 'idle'}
                        onChange={(e) => updateStop(st.id, { action: e.target.value as StopActionType })}
                        className="flex-1 rounded border border-slate-300 bg-white px-1.5 py-0.5 text-[11px] font-semibold"
                      >
                        <option value="load">Load Goods</option>
                        <option value="unload">Unload Goods</option>
                        <option value="inspect">QC / Wait</option>
                        <option value="pass">Waypoint Pass</option>
                      </select>
                      <select
                        value={st.dwellSec}
                        disabled={phase !== 'idle'}
                        onChange={(e) => updateStop(st.id, { dwellSec: Number(e.target.value) })}
                        className="w-16 rounded border border-slate-300 bg-white px-1.5 py-0.5 text-[11px] font-semibold"
                      >
                        <option value={1}>1s</option>
                        <option value={2}>2s</option>
                        <option value={3}>3s</option>
                        <option value={5}>5s</option>
                      </select>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Live Fleet Telemetry Log */}
          <div className="bg-[#141923] text-slate-200 rounded-2xl p-3.5 border border-slate-800 space-y-1.5">
            <div className="text-[10px] font-bold uppercase tracking-wider text-[#F26522] flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5" /> Autonomous Path &amp; Charging Log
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

      {phase === 'routing_to_charger' && (
        <div className="bg-amber-50 border border-amber-300 rounded-xl p-3 text-xs text-amber-900 flex items-center gap-2 font-semibold">
          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
          Low Battery Auto-Charging active! The AMR saved your remaining stops and is autonomously docking at the Charging Bay. Once charged to {targetCharge}%, it will automatically resume your route.
        </div>
      )}
    </div>
  );
};
