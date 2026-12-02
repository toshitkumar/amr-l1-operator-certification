import React from 'react';
import type { CourseModule } from '../types';

export const TechnicalDiagram: React.FC<{ type: CourseModule['diagramType'] }> = ({ type }) => {
  if (type === 'safety-zones') {
    return (
      <div className="bg-[#141923] rounded-xl p-4 border border-slate-700">
        <div className="text-[11px] font-bold text-[#F26522] uppercase tracking-wider mb-2">
          Technical Diagram: Dynamic AMR Safety Laser Zones (Generic Industrial Standard)
        </div>
        <svg viewBox="0 0 600 175" className="w-full h-auto">
          <ellipse cx="300" cy="92" rx="230" ry="70" fill="rgba(250,204,21,0.12)" stroke="#FACC15" strokeWidth="2" strokeDasharray="6 4" />
          <ellipse cx="300" cy="92" rx="135" ry="44" fill="rgba(220,38,38,0.22)" stroke="#EF4444" strokeWidth="2" />
          <rect x="255" y="68" width="90" height="48" rx="8" fill="#1C2434" stroke="#F26522" strokeWidth="2.5" />
          <text x="300" y="96" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontWeight="bold">AMR UNIT</text>
          <text x="455" y="45" fill="#FDE047" fontSize="11" fontWeight="bold">Warning Zone (Slow Down)</text>
          <text x="395" y="128" fill="#FCA5A5" fontSize="11" fontWeight="bold">Protective Stop Zone (Halt)</text>
          <text x="80" y="155" fill="#94A3B8" fontSize="10">Safe Clearance &gt; 1.5–2.0m</text>
        </svg>
      </div>
    );
  }

  if (type === 'escalation-l1-l2') {
    return (
      <div className="bg-[#141923] rounded-xl p-4 border border-slate-700">
        <div className="text-[11px] font-bold text-[#F26522] uppercase tracking-wider mb-2">
          Technical Diagram: L1 Operator vs L2 Technical Support Boundary
        </div>
        <svg viewBox="0 0 600 155" className="w-full h-auto">
          <rect x="20" y="20" width="250" height="115" rx="10" fill="#1C2434" stroke="#22C55E" strokeWidth="2" />
          <text x="145" y="45" textAnchor="middle" fill="#4ADE80" fontSize="13" fontWeight="bold">L1 OPERATOR SCOPE</text>
          <text x="36" y="70" fill="#E2E8F0" fontSize="11">• Clear floor obstacles &amp; spills</text>
          <text x="36" y="90" fill="#E2E8F0" fontSize="11">• Wipe external lenses (microfiber)</text>
          <text x="36" y="110" fill="#E2E8F0" fontSize="11">• Reset cleared E-Stop &amp; FMS check</text>

          <line x1="275" y1="78" x2="320" y2="78" stroke="#F26522" strokeWidth="3" />
          <polygon points="325,78 315,72 315,84" fill="#F26522" />

          <rect x="330" y="20" width="250" height="115" rx="10" fill="#1C2434" stroke="#F26522" strokeWidth="2" />
          <text x="455" y="45" textAnchor="middle" fill="#FB923C" fontSize="13" fontWeight="bold">L2 TECHNICAL ESCALATION</text>
          <text x="346" y="70" fill="#E2E8F0" fontSize="11">• Opening covers / wiring / motors</text>
          <text x="346" y="90" fill="#E2E8F0" fontSize="11">• Sensor calibration / map / firmware</text>
          <text x="346" y="110" fill="#E2E8F0" fontSize="11">• Repeating faults &amp; battery packs</text>
        </svg>
      </div>
    );
  }

  // Clean general industrial architecture/workflow diagram tailored by type
  const stages: Record<string, string[]> = {
    workflow: ['1. Inbound WMS', '2. Put-Away AMR', '3. GTP Picking', '4. Sort & Pack', '5. Dispatch & Charge'],
    hardware: ['Chassis & Deck', 'Safety LiDAR', '3D Cameras', 'E-Stop & Bumper', 'Battery & Pads'],
    'operation-modes': ['Pre-Check', 'Power ON', 'Auto Mode', 'Safe Loading', 'Shift Shutdown'],
    'navigation-lidar': ['Digital Map', 'LiDAR + Odometry', 'Localization', 'Path Planning', 'Precision Dock'],
    'fleet-arch': ['WMS Orders', 'FMS Brain', 'Traffic Lock', 'AMR Telemetry', 'Alerts & Triage'],
    'charging-cycle': ['Battery Monitor', 'Low Threshold', 'Auto-Dock', 'BMS Handshake', 'Return to Fleet'],
    'inspection-points': ['Walk-Around', 'Wheels & Axles', 'Optical Lenses', 'E-Stop & Bumper', 'Shift Handover'],
    'certification-path': ['10 Modules', 'Safety Checkpoint', '10 Practicals', '30-Q Final Exam', 'PDF Certificate'],
  };

  const list = stages[type] || stages.workflow;

  return (
    <div className="bg-[#141923] rounded-xl p-4 border border-slate-700">
      <div className="text-[11px] font-bold text-[#F26522] uppercase tracking-wider mb-2">
        Process Overview Diagram
      </div>
      <svg viewBox="0 0 650 96" className="w-full h-auto">
        {list.map((label, i) => {
          const x = 12 + i * 128;
          return (
            <g key={label}>
              <rect x={x} y="20" width="112" height="54" rx="8" fill="#1C2434" stroke={i === 0 ? '#F26522' : '#3B82F6'} strokeWidth="2" />
              <text x={x + 56} y="51" textAnchor="middle" fill="#FFFFFF" fontSize="10.5" fontWeight="bold">
                {label}
              </text>
              {i < list.length - 1 && (
                <g>
                  <line x1={x + 114} y1="47" x2={x + 124} y2="47" stroke="#F26522" strokeWidth="2.5" />
                  <polygon points={`${x + 127},47 ${x + 121},43 ${x + 121},51`} fill="#F26522" />
                </g>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
};
