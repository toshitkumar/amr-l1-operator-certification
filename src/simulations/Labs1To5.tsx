import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  MapPin,
  Play,
  Power,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  XCircle,
} from 'lucide-react';

interface LabProps {
  onComplete: (score: number, passed: boolean, safetyCheckpoint?: boolean) => void;
  completed?: boolean;
}

// =============================================================================
// MODULE 01 LAB: AMR vs AGV Sorter + Warehouse Workflow Order Builder
// =============================================================================
export const Module01CompareSim: React.FC<LabProps> = ({ onComplete, completed }) => {
  const items = [
    { id: 'c1', text: 'Uses LiDAR & digital maps to drive around blocked aisles', answer: 'AMR' },
    { id: 'c2', text: 'Follows fixed magnetic tape or buried floor wires', answer: 'AGV' },
    { id: 'c3', text: 'Route changes only need a quick software map update', answer: 'AMR' },
    { id: 'c4', text: 'Stops on the track and waits until a human clears an obstacle', answer: 'AGV' },
    { id: 'c5', text: 'GreyOrange Ranger™ GTP bringing Mobile Stock Units to pick stations', answer: 'AMR' },
  ];
  const [picks, setPicks] = useState<Record<string, 'AMR' | 'AGV'>>({});
  const [workflow, setWorkflow] = useState<string[]>([
    '3. Order Picking (AMR brings rack to station)',
    '1. Inbound Receiving & Scanning into WMS',
    '5. Dispatch & Automatic Charging',
    '2. Put-Away into Storage Zone',
    '4. Packing & Parcel Sortation',
  ]);
  const [result, setResult] = useState<{ score: number; passed: boolean; msg: string } | null>(null);

  const moveWorkflow = (idx: number, dir: -1 | 1) => {
    const next = [...workflow];
    const target = idx + dir;
    if (target < 0 || target >= next.length) return;
    [next[idx], next[target]] = [next[target], next[idx]];
    setWorkflow(next);
  };

  const evaluate = () => {
    let correct = 0;
    items.forEach((it) => {
      if (picks[it.id] === it.answer) correct++;
    });
    const wfCorrect = workflow.every((step, i) => step.startsWith(`${i + 1}.`));
    const totalPoints = correct + (wfCorrect ? 2 : 0);
    const score = Math.round((totalPoints / 7) * 100);
    const passed = score >= 70;
    setResult({
      score,
      passed,
      msg: passed
        ? `Great work! You scored ${score}%. You correctly distinguished AMR vs AGV and verified the warehouse workflow.`
        : `You scored ${score}%. Check your AMR vs AGV picks and make sure the 5 workflow steps go from 1 to 5.`,
    });
    onComplete(score, passed);
  };

  return (
    <div className="space-y-6">
      <div>
        <h4 className="font-bold text-slate-900 mb-2">Part A: Classify Each Feature as AMR or AGV</h4>
        <div className="space-y-2">
          {items.map((it) => (
            <div key={it.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50 border border-slate-200 rounded-lg p-3">
              <span className="text-sm text-slate-800">{it.text}</span>
              <div className="flex gap-2 shrink-0">
                {(['AMR', 'AGV'] as const).map((choice) => (
                  <button
                    key={choice}
                    type="button"
                    onClick={() => setPicks({ ...picks, [it.id]: choice })}
                    className={`px-3 py-1.5 rounded-md text-xs font-bold border transition ${
                      picks[it.id] === choice
                        ? 'bg-[#F26522] text-white border-[#F26522]'
                        : 'bg-white text-slate-700 border-slate-300 hover:border-slate-500'
                    }`}
                  >
                    {choice}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div>
        <h4 className="font-bold text-slate-900 mb-2">Part B: Arrange the Warehouse Workflow from Step 1 to Step 5</h4>
        <div className="space-y-2">
          {workflow.map((step, i) => (
            <div key={step} className="flex items-center justify-between bg-slate-50 border border-slate-200 rounded-lg px-3 py-2.5">
              <span className="text-sm font-medium text-slate-800">{step}</span>
              <div className="flex gap-1">
                <button type="button" onClick={() => moveWorkflow(i, -1)} className="p-1.5 rounded bg-white border border-slate-300 hover:bg-slate-100" title="Move Up">
                  <ArrowUp className="w-4 h-4" />
                </button>
                <button type="button" onClick={() => moveWorkflow(i, 1)} className="p-1.5 rounded bg-white border border-slate-300 hover:bg-slate-100" title="Move Down">
                  <ArrowDown className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-3">
        <button type="button" onClick={evaluate} className="px-5 py-2.5 rounded-lg bg-[#F26522] hover:bg-[#d95516] text-white font-semibold text-sm">
          Check Answers &amp; Complete Lab
        </button>
        {completed && <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">Lab Completed ✓</span>}
      </div>

      {result && (
        <div className={`p-3.5 rounded-lg border text-sm font-medium ${result.passed ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-amber-50 border-amber-200 text-amber-800'}`}>
          {result.msg}
        </div>
      )}
    </div>
  );
};

// =============================================================================
// MODULE 02 LAB: Clickable Technical SVG AMR Component Diagram + Matcher
// =============================================================================
export const Module02DiagramSim: React.FC<LabProps> = ({ onComplete, completed }) => {
  const parts = [
    { id: 'estop', name: 'Emergency Stop (E-Stop)', x: 350, y: 78, desc: 'Bright red safety button that immediately cuts drive motor power and engages mechanical brakes.' },
    { id: 'lidar', name: 'Safety LiDAR Scanner', x: 105, y: 158, desc: 'Laser sensor that measures distances, maps walls, and detects floor-level obstacles.' },
    { id: 'camera', name: '3D Obstacle Camera', x: 175, y: 118, desc: 'Detects overhanging pallets, forklift forks, or shelf edges above the 2D laser scan plane.' },
    { id: 'bumper', name: 'Safety Contact Bumper', x: 115, y: 215, desc: 'Pressure-sensitive strip around the base that halts the AMR instantly on physical contact.' },
    { id: 'wheels', name: 'Drive & Caster Wheels', x: 265, y: 235, desc: 'Powered drive wheels with encoders for movement plus swivel casters for load stability.' },
    { id: 'battery', name: 'Battery & Charging Pads', x: 425, y: 185, desc: 'Protected lithium battery pack and external contacts for automatic docking at charging stations.' },
    { id: 'leds', name: 'Status LEDs & Display', x: 290, y: 115, desc: 'Communicates current operating state (Auto, Caution, Charging, Fault) to nearby operators.' },
  ];

  const [inspected, setInspected] = useState<string[]>([]);
  const [selected, setSelected] = useState(parts[0]);
  const [matchAnswers, setMatchAnswers] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState<string>('');

  const inspectPart = (p: (typeof parts)[number]) => {
    setSelected(p);
    if (!inspected.includes(p.id)) {
      setInspected([...inspected, p.id]);
    }
  };

  const matchQs = [
    { id: 'q1', prompt: 'Immediately halts robot drive power in an emergency', target: 'estop' },
    { id: 'q2', prompt: 'Scans horizontal plane using laser pulses for obstacles and map matching', target: 'lidar' },
    { id: 'q3', prompt: 'Triggers safety stop if the robot physically touches an object', target: 'bumper' },
    { id: 'q4', prompt: 'Must be checked daily for wrapped shrink-wrap and wear', target: 'wheels' },
  ];

  const submit = () => {
    let correct = 0;
    matchQs.forEach((q) => {
      if (matchAnswers[q.id] === q.target) correct++;
    });
    const inspectBonus = inspected.length >= 5 ? 1 : 0;
    const score = Math.round(((correct + inspectBonus) / 5) * 100);
    const passed = score >= 80;
    setFeedback(
      passed
        ? `Passed (${score}%)! You inspected ${inspected.length}/${parts.length} components and matched ${correct}/4 functions.`
        : `Score: ${score}%. Click at least 5 diagram hotspots and check all 4 component function matches.`
    );
    onComplete(score, passed);
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
        <div className="lg:col-span-3 bg-[#141923] rounded-xl p-4 border border-slate-700">
          <div className="flex items-center justify-between text-xs text-slate-300 mb-2">
            <span className="font-semibold text-[#F26522]">GENERIC INDUSTRIAL AMR DIAGRAM (CLICK EACH NUMBER)</span>
            <span>Inspected: {inspected.length}/{parts.length}</span>
          </div>
          <svg viewBox="0 0 540 280" className="w-full h-auto">
            {/* Floor line */}
            <line x1="25" y1="252" x2="515" y2="252" stroke="#334155" strokeWidth="2" strokeDasharray="6 4" />
            {/* LiDAR laser cone */}
            <polygon points="105,158 20,125 20,192" fill="rgba(242,101,34,0.18)" stroke="#F26522" strokeWidth="1" strokeDasharray="4 3" />
            {/* AMR Body Chassis */}
            <rect x="115" y="100" width="320" height="115" rx="16" fill="#2A3447" stroke="#64748B" strokeWidth="2.5" />
            {/* Top Lift Deck */}
            <rect x="145" y="84" width="245" height="18" rx="4" fill="#1C2434" stroke="#F26522" strokeWidth="2" />
            {/* Status LED Strip */}
            <rect x="180" y="114" width="210" height="8" rx="4" fill="#22C55E" />
            {/* Front LiDAR Bay */}
            <rect x="98" y="142" width="24" height="32" rx="4" fill="#0F172A" stroke="#F26522" strokeWidth="2" />
            {/* Safety Bumper */}
            <path d="M 110 202 Q 100 212 115 220 L 435 220 Q 445 212 435 202" fill="none" stroke="#FACC15" strokeWidth="5" />
            {/* Charging Pads */}
            <rect x="430" y="168" width="12" height="34" rx="2" fill="#38BDF8" stroke="#E0F2FE" strokeWidth="1.5" />
            {/* E-Stop Mushroom */}
            <rect x="342" y="76" width="16" height="8" fill="#FACC15" />
            <ellipse cx="350" cy="74" rx="14" ry="7" fill="#DC2626" stroke="#FCA5A5" strokeWidth="1.5" />
            {/* Drive & Caster Wheels */}
            <circle cx="170" cy="232" r="18" fill="#0F172A" stroke="#94A3B8" strokeWidth="4" />
            <circle cx="275" cy="230" r="22" fill="#0F172A" stroke="#F26522" strokeWidth="5" />
            <circle cx="385" cy="232" r="18" fill="#0F172A" stroke="#94A3B8" strokeWidth="4" />

            {/* Interactive Hotspots */}
            {parts.map((p, idx) => {
              const isSel = selected.id === p.id;
              const isDone = inspected.includes(p.id);
              return (
                <g key={p.id} onClick={() => inspectPart(p)} className="cursor-pointer">
                  <circle
                    cx={p.x}
                    cy={p.y}
                    r={isSel ? 15 : 12}
                    fill={isSel ? '#F26522' : isDone ? '#16A34A' : '#2563EB'}
                    stroke="#FFFFFF"
                    strokeWidth="2.5"
                  />
                  <text x={p.x} y={p.y + 4} textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="bold">
                    {idx + 1}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        <div className="lg:col-span-2 bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-col justify-between">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#F26522]">Selected Component</span>
            <h4 className="text-lg font-bold text-slate-900 mt-1">{selected.name}</h4>
            <p className="text-sm text-slate-700 mt-2 leading-relaxed">{selected.desc}</p>
            <div className="mt-4 flex flex-wrap gap-1.5">
              {parts.map((p, i) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => inspectPart(p)}
                  className={`text-xs px-2.5 py-1 rounded-md border font-medium ${
                    selected.id === p.id
                      ? 'bg-[#141923] text-white border-[#141923]'
                      : inspected.includes(p.id)
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : 'bg-white text-slate-700 border-slate-300'
                  }`}
                >
                  {i + 1}. {p.name.split(' ')[0]}
                </button>
              ))}
            </div>
          </div>
          <p className="text-xs text-slate-500 mt-4 pt-3 border-t border-slate-200">
            Note: Generic AMR diagram for L1 training. Confirm exact component positions on your facility’s OEM manual.
          </p>
        </div>
      </div>

      <div className="space-y-2">
        <h4 className="font-bold text-slate-900">Component Function Matching</h4>
        {matchQs.map((q) => (
          <div key={q.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-slate-50 border border-slate-200 rounded-lg p-3">
            <span className="text-sm text-slate-800">{q.prompt}</span>
            <select
              value={matchAnswers[q.id] || ''}
              onChange={(e) => setMatchAnswers({ ...matchAnswers, [q.id]: e.target.value })}
              className="border border-slate-300 rounded-md px-3 py-1.5 text-sm bg-white"
            >
              <option value="">-- Select Component --</option>
              {parts.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
        ))}
      </div>

      <div className="flex items-center gap-3">
        <button type="button" onClick={submit} className="px-5 py-2.5 rounded-lg bg-[#F26522] hover:bg-[#d95516] text-white font-semibold text-sm">
          Verify Hardware Identification
        </button>
        {completed && <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">Lab Completed ✓</span>}
      </div>
      {feedback && <div className="p-3 rounded-lg bg-slate-100 border border-slate-300 text-sm font-medium text-slate-800">{feedback}</div>}
    </div>
  );
};

// =============================================================================
// MODULE 03 LAB: Interactive Safety Zone & Mandatory Safety Checkpoint Simulator
// =============================================================================
export const Module03SafetySim: React.FC<LabProps> = ({ onComplete, completed }) => {
  const [distance, setDistance] = useState(2.2);
  const actions = [
    { id: 'a1', text: 'Walk inside marked pedestrian walkways wearing safety shoes and hi-vis vest', safe: true },
    { id: 'a2', text: 'Reach over the safety fence into an active AMR grid to pick up a dropped pen', safe: false },
    { id: 'a3', text: 'Press the zone or robot E-Stop immediately if a co-worker is trapped in a pinch point', safe: true },
    { id: 'a4', text: 'Reset an activated E-Stop right away without checking why it was pressed', safe: false },
    { id: 'a5', text: 'Report water or oil spills in AMR lanes immediately because wet floors lengthen stopping distance', safe: true },
  ];
  const [answers, setAnswers] = useState<Record<string, boolean>>({});
  const [result, setResult] = useState<string>('');

  const zoneStatus =
    distance <= 0.8
      ? { label: 'PROTECTIVE STOP ZONE (RED) – Immediate Brake Triggered!', color: 'bg-red-600 text-white' }
      : distance <= 1.6
      ? { label: 'WARNING ZONE (AMBER) – AMR Slowing Down & Alerting', color: 'bg-amber-500 text-white' }
      : { label: 'SAFE CLEARANCE ZONE (GREEN) – Normal Safe Distance', color: 'bg-emerald-600 text-white' };

  const submit = () => {
    let correct = 0;
    actions.forEach((a) => {
      if (answers[a.id] === a.safe) correct++;
    });
    const score = Math.round((correct / actions.length) * 100);
    const passed = correct === actions.length; // Mandatory 100% safety checkpoint!
    setResult(
      passed
        ? 'MANDATORY SAFETY CHECKPOINT PASSED (100%)! You classified every safety scenario accurately.'
        : `Score: ${score}%. Safety checkpoints require 100% accuracy (${correct}/${actions.length} correct). Please review and retry.`
    );
    onComplete(score, passed, true);
  };

  return (
    <div className="space-y-5">
      <div className="bg-[#141923] text-white rounded-xl p-4 border border-slate-700">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <span className="text-xs font-bold uppercase tracking-wider text-[#F26522]">Interactive Safety Zone Distance Simulator</span>
          <span className={`text-xs font-bold px-3 py-1 rounded-full ${zoneStatus.color}`}>{zoneStatus.label}</span>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-xs text-slate-300 shrink-0">Operator Distance from Moving AMR: <strong>{distance.toFixed(1)} m</strong></span>
          <input
            type="range"
            min="0.3"
            max="3.0"
            step="0.1"
            value={distance}
            onChange={(e) => setDistance(Number(e.target.value))}
            className="w-full accent-[#F26522]"
          />
        </div>
        <div className="mt-3 grid grid-cols-3 text-center text-[11px] font-bold rounded-md overflow-hidden">
          <div className={`py-1.5 ${distance <= 0.8 ? 'bg-red-600' : 'bg-red-950/60 text-red-300'}`}>0.0 – 0.8m: STOP ZONE</div>
          <div className={`py-1.5 ${distance > 0.8 && distance <= 1.6 ? 'bg-amber-500 text-slate-950' : 'bg-amber-950/60 text-amber-300'}`}>0.9 – 1.6m: WARNING</div>
          <div className={`py-1.5 ${distance > 1.6 ? 'bg-emerald-600' : 'bg-emerald-950/60 text-emerald-300'}`}>&gt; 1.6m: SAFE DISTANCE</div>
        </div>
      </div>

      <div>
        <h4 className="font-bold text-slate-900 mb-2 flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 text-red-600" /> Mandatory Safety Checkpoint: Mark Every Action SAFE or UNSAFE (100% Required)
        </h4>
        <div className="space-y-2">
          {actions.map((a) => (
            <div key={a.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50 border border-slate-200 rounded-lg p-3">
              <span className="text-sm text-slate-800">{a.text}</span>
              <div className="flex gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setAnswers({ ...answers, [a.id]: true })}
                  className={`px-3 py-1.5 rounded-md text-xs font-bold border ${
                    answers[a.id] === true ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white text-slate-700 border-slate-300'
                  }`}
                >
                  ✓ SAFE
                </button>
                <button
                  type="button"
                  onClick={() => setAnswers({ ...answers, [a.id]: false })}
                  className={`px-3 py-1.5 rounded-md text-xs font-bold border ${
                    answers[a.id] === false ? 'bg-red-600 text-white border-red-600' : 'bg-white text-slate-700 border-slate-300'
                  }`}
                >
                  ✕ UNSAFE
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-3">
        <button type="button" onClick={submit} className="px-5 py-2.5 rounded-lg bg-[#F26522] hover:bg-[#d95516] text-white font-semibold text-sm">
          Submit Mandatory Safety Checkpoint
        </button>
        {completed && <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">Safety Checkpoint Passed ✓</span>}
      </div>
      {result && (
        <div className={`p-3 rounded-lg border text-sm font-semibold ${result.includes('PASSED') ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-red-50 border-red-200 text-red-800'}`}>
          {result}
        </div>
      )}
    </div>
  );
};

// =============================================================================
// MODULE 04 LAB: Virtual AMR Startup Checklist + Sequence Ordering Simulator
// =============================================================================
export const Module04OperationSim: React.FC<LabProps> = ({ onComplete, completed }) => {
  const [checks, setChecks] = useState({ clear: false, estop: false, sensors: false });
  const [powerState, setPowerState] = useState<'OFF' | 'BOOTING' | 'READY' | 'PAUSED' | 'ESTOP'>('OFF');
  const [steps, setSteps] = useState([
    '3. Turn main power switch ON and wait for self-test',
    '1. Inspect surrounding area for people, tools, and debris',
    '4. Confirm Online/Ready status before releasing to Auto Mode',
    '2. Verify E-Stop button is in released (normal) state',
  ]);
  const [msg, setMsg] = useState('');

  const allChecked = checks.clear && checks.estop && checks.sensors;

  const powerOn = () => {
    if (!allChecked) {
      setMsg('Complete all 3 pre-startup safety checks first before powering ON the virtual AMR!');
      return;
    }
    setPowerState('BOOTING');
    setMsg('Booting onboard sensors, brakes, and Wi-Fi...');
    setTimeout(() => {
      setPowerState('READY');
      setMsg('Virtual AMR is ONLINE and READY in Auto Mode.');
    }, 600);
  };

  const move = (idx: number, dir: -1 | 1) => {
    const next = [...steps];
    const t = idx + dir;
    if (t < 0 || t >= next.length) return;
    [next[idx], next[t]] = [next[t], next[idx]];
    setSteps(next);
  };

  const verifyLab = () => {
    const ordered = steps.every((s, i) => s.startsWith(`${i + 1}.`));
    const score = (allChecked ? 35 : 0) + (powerState === 'READY' || powerState === 'PAUSED' ? 25 : 0) + (ordered ? 40 : 0);
    const passed = score >= 80;
    setMsg(
      passed
        ? `Operation Lab Passed (${score}%)! Startup checklist completed, virtual AMR powered safely, and steps sequenced accurately.`
        : `Score: ${score}%. Complete all 3 checks, power ON the virtual AMR, and arrange steps 1 to 4 in order.`
    );
    onComplete(score, passed);
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2.5">
          <h4 className="font-bold text-slate-900 text-sm">1. Pre-Startup Checklist</h4>
          {[
            { k: 'clear', label: 'Area around AMR is clear of people, tools, and debris' },
            { k: 'estop', label: 'Red E-Stop button is released (normal state)' },
            { k: 'sensors', label: 'LiDAR glass and obstacle cameras are clean and unobstructed' },
          ].map((c) => (
            <label key={c.k} className="flex items-start gap-2.5 text-sm text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={(checks as any)[c.k]}
                onChange={(e) => setChecks({ ...checks, [c.k]: e.target.checked })}
                className="mt-1 accent-[#F26522]"
              />
              <span>{c.label}</span>
            </label>
          ))}
        </div>

        <div className="bg-[#141923] text-white rounded-xl p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#F26522]">VIRTUAL AMR CONTROL CONSOLE</span>
            <span
              className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                powerState === 'READY'
                  ? 'bg-emerald-600'
                  : powerState === 'ESTOP'
                  ? 'bg-red-600'
                  : powerState === 'PAUSED'
                  ? 'bg-amber-500 text-slate-950'
                  : 'bg-slate-700'
              }`}
            >
              STATUS: {powerState}
            </span>
          </div>
          <div className="flex flex-wrap gap-2 mt-4">
            <button type="button" onClick={powerOn} className="px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-xs font-bold flex items-center gap-1.5">
              <Power className="w-3.5 h-3.5" /> Power ON
            </button>
            <button type="button" onClick={() => setPowerState('PAUSED')} disabled={powerState !== 'READY'} className="px-3 py-2 rounded-lg bg-amber-500 text-slate-950 disabled:opacity-40 text-xs font-bold">
              Soft Pause
            </button>
            <button type="button" onClick={() => setPowerState('ESTOP')} className="px-3 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-xs font-bold">
              E-STOP
            </button>
            <button type="button" onClick={() => setPowerState('OFF')} className="px-3 py-2 rounded-lg bg-slate-700 hover:bg-slate-600 text-xs font-bold">
              Shutdown
            </button>
          </div>
        </div>
      </div>

      <div>
        <h4 className="font-bold text-slate-900 text-sm mb-2">2. Arrange the Power ON Procedure in Exact Safe Order (1 → 4)</h4>
        <div className="space-y-2">
          {steps.map((s, i) => (
            <div key={s} className="flex items-center justify-between bg-slate-50 border border-slate-200 rounded-lg px-3 py-2">
              <span className="text-sm text-slate-800">{s}</span>
              <div className="flex gap-1">
                <button type="button" onClick={() => move(i, -1)} className="p-1 bg-white border border-slate-300 rounded"><ArrowUp className="w-4 h-4" /></button>
                <button type="button" onClick={() => move(i, 1)} className="p-1 bg-white border border-slate-300 rounded"><ArrowDown className="w-4 h-4" /></button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-3">
        <button type="button" onClick={verifyLab} className="px-5 py-2.5 rounded-lg bg-[#F26522] hover:bg-[#d95516] text-white font-semibold text-sm">
          Verify Operation Simulation
        </button>
        {completed && <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">Lab Completed ✓</span>}
      </div>
      {msg && <div className="p-3 rounded-lg bg-slate-100 border border-slate-300 text-sm font-medium text-slate-800">{msg}</div>}
    </div>
  );
};

// =============================================================================
// MODULE 05 LAB: Interactive Warehouse Map & Dynamic Obstacle Avoidance Simulator
// =============================================================================
export const Module05NavMapSim: React.FC<LabProps> = ({ onComplete, completed }) => {
  const [obstacleBlocked, setObstacleBlocked] = useState(false);
  const [target, setTarget] = useState<'station' | 'charger'>('station');
  const [runDone, setRunDone] = useState(false);
  const [rerouteTested, setRerouteTested] = useState(false);
  const [locAnswer, setLocAnswer] = useState('');
  const [msg, setMsg] = useState('');

  const runSim = () => {
    setRunDone(true);
    if (obstacleBlocked) setRerouteTested(true);
    setMsg(
      obstacleBlocked
        ? 'Obstacle detected in Main Aisle B! Local planner calculated a safe detour via Bypass Lane C and arrived cleanly.'
        : 'AMR navigated cleanly via Main Aisle B to the target waypoint. Now toggle "Spawn Pallet Obstacle" and run again to test obstacle avoidance!'
    );
  };

  const finishLab = () => {
    const locOk = locAnswer === 'relocalize';
    const score = (runDone ? 30 : 0) + (rerouteTested ? 35 : 0) + (locOk ? 35 : 0);
    const passed = score >= 80;
    setMsg(
      passed
        ? `Navigation Lab Passed (${score}%)! You tested obstacle rerouting and selected the right localization recovery.`
        : `Score: ${score}%. Make sure to spawn the obstacle, run the AMR detour simulation, and answer the localization question.`
    );
    onComplete(score, passed);
  };

  const directPath = target === 'station' ? 'M 65 200 L 65 120 L 445 120' : 'M 65 200 L 65 120 L 255 120 L 255 45';
  const detourPath =
    target === 'station'
      ? 'M 65 200 L 445 200 L 445 120'
      : 'M 65 200 L 445 200 L 445 45 L 255 45';

  return (
    <div className="space-y-5">
      <div className="bg-[#141923] rounded-xl p-4 border border-slate-700 text-white">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <span className="text-xs font-bold text-[#F26522] uppercase">Interactive Warehouse Navigation Map</span>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setTarget('station')}
              className={`text-xs px-3 py-1 rounded-md font-bold ${target === 'station' ? 'bg-[#F26522]' : 'bg-slate-700'}`}
            >
              Target: Pick Station 1
            </button>
            <button
              type="button"
              onClick={() => setTarget('charger')}
              className={`text-xs px-3 py-1 rounded-md font-bold ${target === 'charger' ? 'bg-[#F26522]' : 'bg-slate-700'}`}
            >
              Target: Charging Bay
            </button>
            <button
              type="button"
              onClick={() => setObstacleBlocked(!obstacleBlocked)}
              className={`text-xs px-3 py-1 rounded-md font-bold ${obstacleBlocked ? 'bg-red-600' : 'bg-slate-700'}`}
            >
              {obstacleBlocked ? '✕ Clear Pallet Obstacle' : '+ Spawn Pallet Obstacle'}
            </button>
            <button type="button" onClick={runSim} className="text-xs px-3 py-1 rounded-md font-bold bg-emerald-600 hover:bg-emerald-700 flex items-center gap-1">
              <Play className="w-3 h-3" /> Dispatch AMR
            </button>
          </div>
        </div>

        <svg viewBox="0 0 520 240" className="w-full h-auto bg-[#0D1119] rounded-lg border border-slate-800">
          {/* Storage Racks */}
          <rect x="115" y="145" width="100" height="34" rx="4" fill="#1E293B" stroke="#475569" />
          <text x="165" y="166" fill="#94A3B8" fontSize="10" textAnchor="middle">RACK ZONE A</text>
          <rect x="275" y="145" width="110" height="34" rx="4" fill="#1E293B" stroke="#475569" />
          <text x="330" y="166" fill="#94A3B8" fontSize="10" textAnchor="middle">RACK ZONE B</text>

          {/* Keep-Out Zone */}
          <rect x="20" y="20" width="140" height="55" rx="4" fill="rgba(220,38,38,0.18)" stroke="#EF4444" strokeDasharray="4 3" />
          <text x="90" y="51" fill="#FCA5A5" fontSize="10" textAnchor="middle" fontWeight="bold">KEEP-OUT ZONE</text>

          {/* Lanes labels */}
          <text x="255" y="110" fill="#64748B" fontSize="10" textAnchor="middle">MAIN AISLE B</text>
          <text x="255" y="218" fill="#64748B" fontSize="10" textAnchor="middle">BYPASS LANE C</text>

          {/* Waypoints */}
          <circle cx="65" cy="200" r="14" fill="#F26522" />
          <text x="65" y="204" fill="#fff" fontSize="9" textAnchor="middle" fontWeight="bold">AMR</text>

          <rect x="425" y="96" width="76" height="44" rx="6" fill="#1D4ED8" />
          <text x="463" y="122" fill="#fff" fontSize="10" textAnchor="middle" fontWeight="bold">PICK STN 1</text>

          <rect x="215" y="20" width="82" height="40" rx="6" fill="#15803D" />
          <text x="256" y="44" fill="#fff" fontSize="10" textAnchor="middle" fontWeight="bold">CHARGER</text>

          {/* Obstacle */}
          {obstacleBlocked && (
            <g>
              <rect x="225" y="106" width="54" height="28" rx="4" fill="#DC2626" stroke="#FEF08A" strokeWidth="2" />
              <text x="252" y="124" fill="#fff" fontSize="9" textAnchor="middle" fontWeight="bold">PALLET</text>
            </g>
          )}

          {/* Computed Route */}
          {runDone && (
            <path
              d={obstacleBlocked ? detourPath : directPath}
              fill="none"
              stroke={obstacleBlocked ? '#38BDF8' : '#22C55E'}
              strokeWidth="4"
              strokeDasharray="8 5"
            />
          )}
        </svg>
      </div>

      <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2">
        <h4 className="font-bold text-slate-900 text-sm">Navigation Troubleshooting Check</h4>
        <p className="text-sm text-slate-700">If an AMR displays "Localization Lost" after wheel slippage on a wet corner, what is the right L1 step?</p>
        <div className="space-y-1.5">
          {[
            { v: 'push', label: 'Manually push the robot 5 meters while powered ON' },
            { v: 'relocalize', label: 'Clear floor hazard, inspect floor QR/LiDAR, and follow official relocalization SOP (or escalate to L2)' },
            { v: 'delete', label: 'Delete the digital warehouse map' },
          ].map((o) => (
            <label key={o.v} className="flex items-center gap-2 text-sm text-slate-800 cursor-pointer">
              <input type="radio" name="m5-loc" checked={locAnswer === o.v} onChange={() => setLocAnswer(o.v)} className="accent-[#F26522]" />
              <span>{o.label}</span>
            </label>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-3">
        <button type="button" onClick={finishLab} className="px-5 py-2.5 rounded-lg bg-[#F26522] hover:bg-[#d95516] text-white font-semibold text-sm">
          Verify Navigation Lab
        </button>
        {completed && <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">Lab Completed ✓</span>}
      </div>
      {msg && <div className="p-3 rounded-lg bg-slate-100 border border-slate-300 text-sm font-medium text-slate-800">{msg}</div>}
    </div>
  );
};
