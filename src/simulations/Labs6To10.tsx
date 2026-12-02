import React, { useState } from 'react';
import {
  AlertTriangle,
  BatteryCharging,
  CheckCircle2,
  ClipboardCheck,
  ShieldAlert,
  ShieldCheck,
  Wrench,
} from 'lucide-react';
import { PRACTICAL_TASKS } from '../data';
import type { LearnerSummary } from '../types';

interface LabProps {
  onComplete: (score: number, passed: boolean, safetyCheckpoint?: boolean) => void;
  completed?: boolean;
}

// =============================================================================
// MODULE 06 LAB: Simulated Generic Fleet Management Dashboard
// =============================================================================
export const Module06FleetSim: React.FC<LabProps> = ({ onComplete, completed }) => {
  const [robots, setRobots] = useState([
    { id: 'AMR-01', status: 'In Mission', battery: 82, zone: 'Aisle A', mission: 'MSU-14 → Pick Stn 1', alert: '' },
    { id: 'AMR-02', status: 'E-STOP FAULT', battery: 64, zone: 'Aisle C', mission: 'Halted', alert: 'CRITICAL: E-Stop Pressed' },
    { id: 'AMR-03', status: 'Charging', battery: 41, zone: 'Charger 2', mission: 'Opportunity Charge', alert: '' },
    { id: 'AMR-04', status: 'Low Battery', battery: 14, zone: 'Aisle B', mission: 'Waiting for Charger', alert: 'WARN: Low Battery (14%)' },
    { id: 'AMR-05', status: 'Idle', battery: 95, zone: 'Staging', mission: 'Ready', alert: '' },
    { id: 'AMR-06', status: 'Blocked', battery: 71, zone: 'Aisle D', mission: 'Path Blocked > 3m', alert: 'WARN: Obstacle in Lane' },
  ]);

  const [triageDone, setTriageDone] = useState<string[]>([]);
  const [msg, setMsg] = useState('');

  const handleAction = (id: string, action: string) => {
    setRobots((prev) =>
      prev.map((r) => {
        if (r.id !== id) return r;
        if (action === 'inspect_estop') {
          return { ...r, status: 'Out-of-Service', alert: 'Tagged for L1/L2 Safety Check' };
        }
        if (action === 'send_charge') {
          return { ...r, status: 'Charging', mission: 'Dispatched to Charger 1', alert: '' };
        }
        if (action === 'clear_block') {
          return { ...r, status: 'In Mission', mission: 'Resumed after Aisle Clearance', alert: '' };
        }
        return r;
      })
    );
    if (!triageDone.includes(id)) setTriageDone([...triageDone, id]);
  };

  const verify = () => {
    const score = Math.round((triageDone.length / 3) * 100);
    const passed = triageDone.length === 3;
    setMsg(
      passed
        ? 'Fleet Triage Passed (100%)! You responded to the Critical E-Stop, dispatched the Low-Battery robot, and cleared the Blocked aisle.'
        : `Resolved ${triageDone.length}/3 fleet issues. Take action on AMR-02 (E-Stop), AMR-04 (Low Battery), and AMR-06 (Blocked).`
    );
    onComplete(score, passed);
  };

  return (
    <div className="space-y-4">
      <div className="bg-amber-50 border border-amber-300 text-amber-900 text-xs px-3.5 py-2 rounded-lg font-medium">
        <strong>Training Disclaimer:</strong> This is a generic simulated Fleet Management Dashboard built for L1 training — not an actual GreyOrange GreyMatter™ interface.
      </div>

      <div className="bg-[#141923] text-white rounded-xl p-4 border border-slate-700 overflow-x-auto">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-bold text-[#F26522] uppercase">Simulated Fleet Operations Console</span>
          <span className="text-xs text-slate-300">Issues Resolved: {triageDone.length}/3</span>
        </div>
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-slate-700 text-slate-400">
              <th className="py-2 pr-3">Robot ID</th>
              <th className="py-2 pr-3">Status</th>
              <th className="py-2 pr-3">Battery</th>
              <th className="py-2 pr-3">Location / Mission</th>
              <th className="py-2">Operator Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {robots.map((r) => (
              <tr key={r.id}>
                <td className="py-2.5 pr-3 font-bold text-white">{r.id}</td>
                <td className="py-2.5 pr-3">
                  <span
                    className={`px-2 py-0.5 rounded-full font-bold ${
                      r.status.includes('E-STOP')
                        ? 'bg-red-600 text-white'
                        : r.status === 'Low Battery' || r.status === 'Blocked'
                        ? 'bg-amber-500 text-slate-950'
                        : r.status === 'Out-of-Service'
                        ? 'bg-purple-600 text-white'
                        : 'bg-emerald-600/80 text-white'
                    }`}
                  >
                    {r.status}
                  </span>
                </td>
                <td className="py-2.5 pr-3">{r.battery}%</td>
                <td className="py-2.5 pr-3 text-slate-300">
                  {r.zone} · {r.mission}
                </td>
                <td className="py-2.5">
                  {r.id === 'AMR-02' && !triageDone.includes('AMR-02') && (
                    <button type="button" onClick={() => handleAction('AMR-02', 'inspect_estop')} className="px-2.5 py-1 rounded bg-red-600 hover:bg-red-700 font-bold">
                      Inspect &amp; Tag Out-of-Service
                    </button>
                  )}
                  {r.id === 'AMR-04' && !triageDone.includes('AMR-04') && (
                    <button type="button" onClick={() => handleAction('AMR-04', 'send_charge')} className="px-2.5 py-1 rounded bg-[#F26522] hover:bg-[#d95516] font-bold">
                      Dispatch to Charger
                    </button>
                  )}
                  {r.id === 'AMR-06' && !triageDone.includes('AMR-06') && (
                    <button type="button" onClick={() => handleAction('AMR-06', 'clear_block')} className="px-2.5 py-1 rounded bg-blue-600 hover:bg-blue-700 font-bold">
                      Clear Aisle &amp; Resume
                    </button>
                  )}
                  {triageDone.includes(r.id) && <span className="text-emerald-400 font-semibold">✓ Action Logged</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex items-center gap-3">
        <button type="button" onClick={verify} className="px-5 py-2.5 rounded-lg bg-[#F26522] hover:bg-[#d95516] text-white font-semibold text-sm">
          Verify Fleet Monitoring Lab
        </button>
        {completed && <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">Lab Completed ✓</span>}
      </div>
      {msg && <div className="p-3 rounded-lg bg-slate-100 border border-slate-300 text-sm font-medium text-slate-800">{msg}</div>}
    </div>
  );
};

// =============================================================================
// MODULE 07 LAB: Battery & Charging Procedure Simulator
// =============================================================================
export const Module07ChargingSim: React.FC<LabProps> = ({ onComplete, completed }) => {
  const [battery, setBattery] = useState(18);
  const [bayClear, setBayClear] = useState(false);
  const [docked, setDocked] = useState(false);
  const [unsafePicks, setUnsafePicks] = useState<string[]>([]);
  const [msg, setMsg] = useState('');

  const practices = [
    { id: 'p1', text: 'Stacking empty cardboard boxes against the charging station', unsafe: true },
    { id: 'p2', text: 'Touching metal charging contacts with bare wet hands', unsafe: true },
    { id: 'p3', text: 'Using only the OEM-approved charging dock in a dry bay', unsafe: false },
    { id: 'p4', text: 'Opening a sealed lithium battery pack with a screwdriver', unsafe: true },
  ];

  const togglePick = (id: string) => {
    setUnsafePicks((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const dockAndCharge = () => {
    if (!bayClear) {
      setMsg('First verify that the charging bay is dry and clear of cardboard/obstacles!');
      return;
    }
    setDocked(true);
    setBattery(85);
    setMsg('AMR aligned cleanly with docking marker, completed BMS handshake, and charged safely from 18% to 85%.');
  };

  const verify = () => {
    const expected = ['p1', 'p2', 'p4'];
    const exactUnsafe =
      expected.every((id) => unsafePicks.includes(id)) && unsafePicks.length === expected.length;
    const score = (docked ? 50 : 0) + (exactUnsafe ? 50 : 0);
    const passed = score >= 80;
    setMsg(
      passed
        ? 'Battery & Charging Lab Passed (100%)! Safe docking completed and all 3 unsafe charging practices flagged.'
        : `Score: ${score}%. Clear the bay, dock the AMR, and select ONLY the 3 unsafe charging practices.`
    );
    onComplete(score, passed);
  };

  return (
    <div className="space-y-4">
      <div className="bg-[#141923] text-white rounded-xl p-4 border border-slate-700">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <span className="text-xs font-bold text-[#F26522] flex items-center gap-1.5">
            <BatteryCharging className="w-4 h-4" /> CHARGING BAY SIMULATOR (AMR-04)
          </span>
          <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${battery < 25 ? 'bg-amber-500 text-slate-950' : 'bg-emerald-600'}`}>
            Battery: {battery}% {docked ? '· Charged ✓' : '· Low Battery'}
          </span>
        </div>
        <div className="w-full h-3 bg-slate-800 rounded-full overflow-hidden mb-4">
          <div className={`h-full transition-all duration-500 ${battery < 25 ? 'bg-amber-500' : 'bg-emerald-500'}`} style={{ width: `${battery}%` }} />
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2 text-xs text-slate-200 cursor-pointer">
            <input type="checkbox" checked={bayClear} onChange={(e) => setBayClear(e.target.checked)} className="accent-[#F26522]" />
            Step 1: Verify bay floor is dry, clear of cardboard, and charger LED is ON
          </label>
          <button type="button" onClick={dockAndCharge} className="px-3.5 py-1.5 rounded-lg bg-[#F26522] hover:bg-[#d95516] text-xs font-bold">
            Step 2: Auto-Dock &amp; Charge
          </button>
        </div>
      </div>

      <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2">
        <h4 className="font-bold text-slate-900 text-sm">Select ALL 3 UNSAFE Charging Practices:</h4>
        {practices.map((p) => (
          <label key={p.id} className="flex items-center gap-2.5 text-sm text-slate-800 cursor-pointer">
            <input type="checkbox" checked={unsafePicks.includes(p.id)} onChange={() => togglePick(p.id)} className="accent-red-600" />
            <span>{p.text}</span>
          </label>
        ))}
      </div>

      <div className="flex items-center gap-3">
        <button type="button" onClick={verify} className="px-5 py-2.5 rounded-lg bg-[#F26522] hover:bg-[#d95516] text-white font-semibold text-sm">
          Verify Charging Lab
        </button>
        {completed && <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">Lab Completed ✓</span>}
      </div>
      {msg && <div className="p-3 rounded-lg bg-slate-100 border border-slate-300 text-sm font-medium text-slate-800">{msg}</div>}
    </div>
  );
};

// =============================================================================
// MODULE 08 LAB: Branching Troubleshooting Decision Tree + L1 vs L2 Sorter
// =============================================================================
export const Module08TroubleshootSim: React.FC<LabProps> = ({ onComplete, completed }) => {
  const [treeStep, setTreeStep] = useState<'start' | 'check_aisle' | 'resolved_l1' | 'escalate_l2' | 'wrong'>('start');
  const cases = [
    { id: 't1', text: 'Stray cardboard box blocking Aisle A', level: 'L1' },
    { id: 't2', text: 'Dusty external LiDAR glass window (robot safely stopped)', level: 'L1' },
    { id: 't3', text: 'Opening chassis cover to inspect internal motor wiring', level: 'L2' },
    { id: 't4', text: 'Updating robot firmware or editing the warehouse map', level: 'L2' },
    { id: 't5', text: 'Repeating unknown drive fault after one safe reset', level: 'L2' },
    { id: 't6', text: 'Resetting an E-Stop after verifying the area is 100% clear', level: 'L1' },
  ];
  const [picks, setPicks] = useState<Record<string, 'L1' | 'L2'>>({});
  const [msg, setMsg] = useState('');

  const verify = () => {
    let correct = 0;
    cases.forEach((c) => {
      if (picks[c.id] === c.level) correct++;
    });
    const treeOk = treeStep === 'escalate_l2';
    const score = Math.round(((correct + (treeOk ? 2 : 0)) / 8) * 100);
    const passed = score >= 80;
    setMsg(
      passed
        ? `Troubleshooting Lab Passed (${score}%)! You followed the right decision tree and accurately separated L1 vs L2 scope.`
        : `Score: ${score}%. Complete the branching decision tree above (find the right L2 escalation step) and classify all 6 L1 vs L2 cases.`
    );
    onComplete(score, passed);
  };

  return (
    <div className="space-y-5">
      <div className="bg-[#141923] text-white rounded-xl p-4 border border-slate-700 space-y-3">
        <div className="text-xs font-bold text-[#F26522] uppercase flex items-center gap-1.5">
          <Wrench className="w-4 h-4" /> Branching Fault Decision Tree: AMR-09 Stopped with Fault
        </div>
        {treeStep === 'start' && (
          <div className="space-y-2">
            <p className="text-sm text-slate-200">AMR-09 stopped in Aisle 3 with a Red LED. What is your FIRST L1 check?</p>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => setTreeStep('check_aisle')} className="px-3 py-1.5 rounded bg-[#F26522] text-xs font-bold">
                1. Check E-Stop, surroundings, obstacles &amp; screen message
              </button>
              <button type="button" onClick={() => setTreeStep('wrong')} className="px-3 py-1.5 rounded bg-slate-700 text-xs font-bold">
                2. Unscrew chassis cover immediately
              </button>
            </div>
          </div>
        )}
        {treeStep === 'check_aisle' && (
          <div className="space-y-2">
            <p className="text-sm text-emerald-300">Good! Aisle is clear, E-Stop is released, LiDAR is clean — yet screen shows a repeating Drive Motor Fault with clicking noise. Next step?</p>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => setTreeStep('escalate_l2')} className="px-3 py-1.5 rounded bg-emerald-600 text-xs font-bold">
                Mark Out-of-Service in FMS, apply Red Tag &amp; Escalate to L2 with exact Robot ID + error text
              </button>
              <button type="button" onClick={() => setTreeStep('wrong')} className="px-3 py-1.5 rounded bg-slate-700 text-xs font-bold">
                Force-push the robot into Aisle 1
              </button>
            </div>
          </div>
        )}
        {treeStep === 'escalate_l2' && (
          <p className="text-sm text-emerald-400 font-semibold">✓ Correct Decision Path! Mechanical/repeating faults are always tagged Out-of-Service and escalated to L2 with exact diagnostic details.</p>
        )}
        {treeStep === 'wrong' && (
          <div className="space-y-2">
            <p className="text-sm text-red-400">Unsafe / outside L1 scope! Never open chassis covers or force-push locked drive wheels.</p>
            <button type="button" onClick={() => setTreeStep('start')} className="px-3 py-1 rounded bg-slate-700 text-xs font-bold">Retry Decision Tree</button>
          </div>
        )}
      </div>

      <div>
        <h4 className="font-bold text-slate-900 text-sm mb-2">Classify Each Task: L1 Operator vs L2 Technical Support</h4>
        <div className="space-y-2">
          {cases.map((c) => (
            <div key={c.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-slate-50 border border-slate-200 rounded-lg p-3">
              <span className="text-sm text-slate-800">{c.text}</span>
              <div className="flex gap-2 shrink-0">
                {(['L1', 'L2'] as const).map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setPicks({ ...picks, [c.id]: lvl })}
                    className={`px-3 py-1 rounded-md text-xs font-bold border ${
                      picks[c.id] === lvl ? 'bg-[#F26522] text-white border-[#F26522]' : 'bg-white text-slate-700 border-slate-300'
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-3">
        <button type="button" onClick={verify} className="px-5 py-2.5 rounded-lg bg-[#F26522] hover:bg-[#d95516] text-white font-semibold text-sm">
          Verify Troubleshooting Lab
        </button>
        {completed && <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">Lab Completed ✓</span>}
      </div>
      {msg && <div className="p-3 rounded-lg bg-slate-100 border border-slate-300 text-sm font-medium text-slate-800">{msg}</div>}
    </div>
  );
};

// =============================================================================
// MODULE 09 LAB: Digital Inspection Checklist + Defect Spotter + Handover Report
// =============================================================================
export const Module09InspectionSim: React.FC<LabProps> = ({ onComplete, completed }) => {
  const [foundDefects, setFoundDefects] = useState<string[]>([]);
  const [checklist, setChecklist] = useState<Record<string, boolean>>({
    chassis: false,
    wheels: false,
    lidar: false,
    estop: false,
    charger: false,
  });
  const [reportGenerated, setReportGenerated] = useState(false);

  const defects = [
    { id: 'd1', label: 'Cracked Front LiDAR Glass', x: 105, y: 120 },
    { id: 'd2', label: 'Shrink-Wrap Tangled in Drive Wheel', x: 255, y: 195 },
    { id: 'd3', label: 'Torn Corner Safety Bumper', x: 405, y: 175 },
  ];

  const spot = (id: string) => {
    if (!foundDefects.includes(id)) setFoundDefects([...foundDefects, id]);
  };

  const allChecklistDone = Object.values(checklist).every(Boolean);

  const generateReport = () => {
    setReportGenerated(true);
    const score = Math.round(((foundDefects.length / 3) * 50) + (allChecklistDone ? 50 : 0));
    onComplete(score, score >= 80);
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-[#141923] text-white rounded-xl p-4 border border-slate-700">
          <div className="flex justify-between text-xs mb-2">
            <span className="font-bold text-[#F26522]">1. CLICK ALL 3 HIDDEN DEFECTS ON AMR-07</span>
            <span>Found: {foundDefects.length}/3</span>
          </div>
          <svg viewBox="0 0 500 230" className="w-full h-auto">
            <rect x="105" y="75" width="300" height="100" rx="14" fill="#2A3447" stroke="#64748B" strokeWidth="2" />
            <rect x="92" y="102" width="22" height="36" rx="4" fill="#0F172A" stroke="#F87171" strokeWidth="2" />
            <circle cx="160" cy="192" r="18" fill="#0F172A" stroke="#94A3B8" strokeWidth="3" />
            <circle cx="255" cy="192" r="22" fill="#0F172A" stroke="#FACC15" strokeWidth="4" />
            <circle cx="355" cy="192" r="18" fill="#0F172A" stroke="#94A3B8" strokeWidth="3" />
            {defects.map((d) => {
              const found = foundDefects.includes(d.id);
              return (
                <g key={d.id} onClick={() => spot(d.id)} className="cursor-pointer">
                  <circle cx={d.x} cy={d.y} r="18" fill={found ? 'rgba(22,163,74,0.85)' : 'rgba(220,38,38,0.65)'} stroke="#fff" strokeWidth="2" />
                  <text x={d.x} y={d.y + 4} textAnchor="middle" fill="#fff" fontSize="11" fontWeight="bold">
                    {found ? '✓' : '!'}
                  </text>
                </g>
              );
            })}
          </svg>
          <div className="mt-2 space-y-1">
            {defects.map((d) => (
              <div key={d.id} className="text-xs flex items-center gap-2">
                {foundDefects.includes(d.id) ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> : <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />}
                <span>{foundDefects.includes(d.id) ? `${d.label} (Tagged for L2)` : 'Click pulsing defect marker on robot...'}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2.5">
          <h4 className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
            <ClipboardCheck className="w-4 h-4 text-[#F26522]" /> 2. Digital Daily Inspection Checklist
          </h4>
          {[
            { k: 'chassis', l: 'Chassis, covers, and top deck inspected for cracks or loose panels' },
            { k: 'wheels', l: 'Drive wheels and casters checked for flat spots and shrink-wrap' },
            { k: 'lidar', l: 'LiDAR & obstacle camera lenses inspected / cleaned with microfiber' },
            { k: 'estop', l: 'E-Stop buttons and safety bumper verified intact and unobstructed' },
            { k: 'charger', l: 'Charging bay dry, clear of cardboard, cables intact, LED normal' },
          ].map((item) => (
            <label key={item.k} className="flex items-start gap-2 text-sm text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={checklist[item.k]}
                onChange={(e) => setChecklist({ ...checklist, [item.k]: e.target.checked })}
                className="mt-1 accent-[#F26522]"
              />
              <span>{item.l}</span>
            </label>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-3">
        <button type="button" onClick={generateReport} className="px-5 py-2.5 rounded-lg bg-[#F26522] hover:bg-[#d95516] text-white font-semibold text-sm">
          Generate Sample Shift Handover Report
        </button>
        {completed && <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">Lab Completed ✓</span>}
      </div>

      {reportGenerated && (
        <div className="bg-slate-900 text-slate-100 rounded-xl p-4 text-xs font-mono space-y-1">
          <div className="text-[#F26522] font-bold">=== SAMPLE SHIFT HANDOVER &amp; INSPECTION REPORT ===</div>
          <div>Unit Inspected: AMR-07 | Status: TAGGED OUT-OF-SERVICE (Escalated to L2)</div>
          <div>Defects Spotted: {foundDefects.length}/3 ({defects.filter((d) => foundDefects.includes(d.id)).map((d) => d.label).join(', ') || 'None'})</div>
          <div>Daily Checklist Items Verified: {Object.values(checklist).filter(Boolean).length}/5</div>
          <div>Recommended Action: Do not return AMR-07 to production until L2 replaces LiDAR glass, bumper &amp; clears axle wrap.</div>
        </div>
      )}
    </div>
  );
};

// =============================================================================
// MODULE 10 LAB: 10-Task Practical Assessment with Mandatory Safety Gate
// =============================================================================
export const Module10PracticalSim: React.FC<{
  summary: LearnerSummary;
  onSubmitTask: (taskId: string, taskName: string, passed: boolean, score: number) => Promise<void>;
}> = ({ summary, onSubmitTask }) => {
  const [selections, setSelections] = useState<Record<string, string[]>>({});
  const [feedbackMap, setFeedbackMap] = useState<Record<string, { ok: boolean; text: string }>>({});
  const [busyTask, setBusyTask] = useState<string>('');

  const toggleOption = (taskId: string, stepId: string) => {
    setSelections((prev) => {
      const cur = prev[taskId] || [];
      return {
        ...prev,
        [taskId]: cur.includes(stepId) ? cur.filter((x) => x !== stepId) : [...cur, stepId],
      };
    });
  };

  const evaluateTask = async (task: (typeof PRACTICAL_TASKS)[number]) => {
    const picked = selections[task.id] || [];
    const correctIds = task.steps.filter((s) => s.isCorrect).map((s) => s.id);
    const wrongPicked = picked.filter((id) => !correctIds.includes(id));
    const rightPicked = picked.filter((id) => correctIds.includes(id));
    const passed = rightPicked.length === task.requiredCorrectCount && wrongPicked.length === 0;
    const score = passed ? 100 : Math.max(0, Math.round(((rightPicked.length - wrongPicked.length) / task.requiredCorrectCount) * 100));

    setBusyTask(task.id);
    try {
      await onSubmitTask(task.id, task.title, passed, score);
      setFeedbackMap((prev) => ({
        ...prev,
        [task.id]: {
          ok: passed,
          text: passed
            ? `PASSED! ${task.explanation}`
            : `FAILED (${score}%). ${task.isSafetyCritical ? 'SAFETY-CRITICAL TASK: Must pass 100% to unlock certification. ' : ''}${task.explanation}`,
        },
      }));
    } finally {
      setBusyTask('');
    }
  };

  return (
    <div className="space-y-4">
      <div className="bg-[#141923] text-white rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h4 className="font-bold text-base">Practical Competency Checklist ({summary.practical.completedCount}/10 Passed)</h4>
          <p className="text-xs text-slate-300 mt-0.5">
            Tasks marked <span className="text-red-400 font-bold">SAFETY-CRITICAL</span> are mandatory pass gates. Failing any safety task blocks certification regardless of exam score.
          </p>
        </div>
        <span
          className={`px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 ${
            summary.practical.safetyGatePassed ? 'bg-emerald-600 text-white' : 'bg-red-600 text-white'
          }`}
        >
          {summary.practical.safetyGatePassed ? <ShieldCheck className="w-4 h-4" /> : <ShieldAlert className="w-4 h-4" />}
          {summary.practical.safetyGatePassed ? 'Safety Gate: PASSED' : `Safety Gate: ${summary.practical.failedSafetyTasks.length} Mandatory Pending`}
        </span>
      </div>

      <div className="space-y-3">
        {PRACTICAL_TASKS.map((task) => {
          const saved = summary.practical.tasks[task.id];
          const picked = selections[task.id] || [];
          const fb = feedbackMap[task.id];
          return (
            <div
              key={task.id}
              className={`border rounded-xl p-4 bg-white ${
                saved?.passed ? 'border-emerald-300' : task.isSafetyCritical ? 'border-red-200' : 'border-slate-200'
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-2 mb-2">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-bold bg-[#141923] text-white px-2 py-0.5 rounded">TASK {task.number}</span>
                    <span className="text-xs font-semibold text-slate-500">{task.category}</span>
                    {task.isSafetyCritical && (
                      <span className="text-[11px] font-bold bg-red-100 text-red-700 border border-red-200 px-2 py-0.5 rounded-full">
                        SAFETY-CRITICAL MANDATORY
                      </span>
                    )}
                  </div>
                  <h5 className="font-bold text-slate-900 mt-1">{task.title}</h5>
                  <p className="text-xs text-slate-600 mt-0.5">{task.scenarioPrompt}</p>
                </div>
                {saved?.passed && (
                  <span className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full">
                    ✓ Passed (100%)
                  </span>
                )}
              </div>

              <div className="space-y-1.5 my-3">
                {task.steps.map((s) => (
                  <label key={s.id} className="flex items-start gap-2.5 text-sm text-slate-800 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 cursor-pointer hover:bg-slate-100">
                    <input
                      type="checkbox"
                      checked={picked.includes(s.id)}
                      onChange={() => toggleOption(task.id, s.id)}
                      className="mt-1 accent-[#F26522]"
                    />
                    <span>{s.text}</span>
                  </label>
                ))}
              </div>

              <button
                type="button"
                disabled={busyTask === task.id}
                onClick={() => evaluateTask(task)}
                className="px-4 py-2 rounded-lg bg-[#F26522] hover:bg-[#d95516] disabled:opacity-50 text-white text-xs font-bold"
              >
                {busyTask === task.id ? 'Recording...' : `Submit Practical Task #${task.number}`}
              </button>

              {fb && (
                <div className={`mt-2.5 p-2.5 rounded-lg text-xs font-semibold ${fb.ok ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-red-50 text-red-800 border border-red-200'}`}>
                  {fb.text}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
