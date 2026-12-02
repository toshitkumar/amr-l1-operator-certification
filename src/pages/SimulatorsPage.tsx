import React, { useEffect, useState } from 'react';
import { BatteryCharging, Gamepad2, Info, Route } from 'lucide-react';
import { PathAutoChargeSim } from '../simulations/PathAutoChargeSim';
import { RobotControlSim } from '../simulations/RobotControlSim';

interface SimulatorsPageProps {
  initialTab?: 'control' | 'path';
}

export const SimulatorsPage: React.FC<SimulatorsPageProps> = ({ initialTab = 'control' }) => {
  const [activeTab, setActiveTab] = useState<'control' | 'path'>(initialTab);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  return (
    <div className="space-y-5">
      {/* Studio Header */}
      <div className="bg-[#141923] text-white rounded-2xl p-6 border-b-4 border-[#F26522] shadow-md">
        <div className="text-xs font-bold uppercase tracking-wider text-[#F26522]">
          Hands-On Warehouse Robotics Sandbox
        </div>
        <h1 className="text-2xl font-black mt-1">Interactive AMR Simulation Studio</h1>
        <p className="text-sm text-slate-300 mt-1.5 max-w-3xl leading-relaxed">
          Practice real L1 operator skills safely in two interactive simulators: directly drive and lift racks with live LiDAR safety zones, or assign multi-stop warehouse routes and watch automatic low-battery docking, charging, and mission resume.
        </p>

        {/* Simulator Switcher Tabs */}
        <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setActiveTab('control')}
            className={`p-4 rounded-xl border text-left transition flex items-start gap-3 ${
              activeTab === 'control'
                ? 'bg-[#F26522] border-[#F26522] text-white shadow-lg'
                : 'bg-[#1C2434] border-slate-700 text-slate-200 hover:border-slate-500'
            }`}
          >
            <div className={`p-2 rounded-lg shrink-0 ${activeTab === 'control' ? 'bg-white/20' : 'bg-slate-800 text-[#F26522]'}`}>
              <Gamepad2 className="w-5 h-5" />
            </div>
            <div>
              <div className="font-extrabold text-sm">Simulation 1: User-Controlled Robot Work</div>
              <div className={`text-xs mt-0.5 ${activeTab === 'control' ? 'text-orange-100' : 'text-slate-400'}`}>
                Drive AMR (WASD / Arrows / D-Pad), lift &amp; deliver pods, test LiDAR safety stops &amp; E-Stop.
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('path')}
            className={`p-4 rounded-xl border text-left transition flex items-start gap-3 ${
              activeTab === 'path'
                ? 'bg-[#F26522] border-[#F26522] text-white shadow-lg'
                : 'bg-[#1C2434] border-slate-700 text-slate-200 hover:border-slate-500'
            }`}
          >
            <div className={`p-2 rounded-lg shrink-0 ${activeTab === 'path' ? 'bg-white/20' : 'bg-slate-800 text-emerald-400'}`}>
              <Route className="w-5 h-5" />
            </div>
            <div>
              <div className="font-extrabold text-sm flex items-center gap-1.5">
                Simulation 2: Path, Stops &amp; Auto-Charging
                <BatteryCharging className="w-4 h-4 shrink-0" />
              </div>
              <div className={`text-xs mt-0.5 ${activeTab === 'path' ? 'text-orange-100' : 'text-slate-400'}`}>
                Assign ordered warehouse stops, spawn aisle obstacles, and watch automatic low-battery charging &amp; resume.
              </div>
            </div>
          </button>
        </div>
      </div>

      {/* Active Simulator Panel */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
        {activeTab === 'control' ? (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100">
              <div>
                <h2 className="text-lg font-extrabold text-slate-900">
                  Simulation 1 — User-Controlled Robot Work &amp; Safety Floor
                </h2>
                <p className="text-xs text-slate-500">
                  Drive under a yellow Rack Pod, press <strong>Lift (Space)</strong>, yield to the moving worker on the crosswalk, and drop the pod inside GTP Pick Station 1 or Outbound Drop Bay.
                </p>
              </div>
            </div>
            <RobotControlSim />
          </>
        ) : (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100">
              <div>
                <h2 className="text-lg font-extrabold text-slate-900">
                  Simulation 2 — Autonomous Path &amp; Stops Planner + Auto-Charging
                </h2>
                <p className="text-xs text-slate-500">
                  Click stations or open floor spots to assign stops, configure Load/Unload dwell times and Auto-Charge battery thresholds, then click <strong>Start Autonomous Mission</strong>.
                </p>
              </div>
            </div>
            <PathAutoChargeSim />
          </>
        )}
      </div>

      {/* Training Disclaimer */}
      <div className="bg-slate-100 border border-slate-200 rounded-xl p-3.5 text-xs text-slate-600 flex items-start gap-2">
        <Info className="w-4 h-4 text-[#F26522] shrink-0 mt-0.5" />
        <span>
          <strong>Training Simulation Notice:</strong> These simulators teach generic industrial AMR L1 workflows (manual jog safety, LiDAR fields, waypoint dispatch, and opportunity/auto-charging). Always follow your specific warehouse SOP and OEM robot manual on the live floor.
        </span>
      </div>
    </div>
  );
};
