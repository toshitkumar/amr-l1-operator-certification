import React, { useState } from 'react';
import {
  Award,
  CheckCircle2,
  ClipboardCheck,
  Gamepad2,
  LayoutDashboard,
  LogOut,
  Maximize2,
  Menu,
  Minimize2,
  Radio,
  ShieldCheck,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { COURSE_MODULES } from '../data';
import type { LearnerSummary, User } from '../types';

export type NavView =
  | { page: 'dashboard' }
  | { page: 'simulators'; initialTab?: 'control' | 'path' }
  | { page: 'module'; moduleId: number }
  | { page: 'final-exam' }
  | { page: 'certificate' }
  | { page: 'verify'; code?: string }
  | { page: 'xapi' }
  | { page: 'admin' };

interface LayoutProps {
  user: User;
  summary: LearnerSummary | null;
  view: NavView;
  xapiMode: string;
  isEmbedded: boolean;
  onNavigate: (v: NavView) => void;
  onLogout: () => void;
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({
  user,
  summary,
  view,
  xapiMode,
  isEmbedded,
  onNavigate,
  onLogout,
  children,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
      setFullscreen(true);
    } else {
      document.exitFullscreen?.().catch(() => {});
      setFullscreen(false);
    }
  };

  const navClick = (v: NavView) => {
    onNavigate(v);
    setMobileOpen(false);
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#141923] text-slate-200 select-none">
      {/* Brand Header — GreyOrange Industrial Theme */}
      <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between">
        <button type="button" onClick={() => navClick({ page: 'dashboard' })} className="flex items-center gap-3 text-left">
          <div className="w-9 h-9 rounded-lg bg-[#F26522] flex items-center justify-center font-black text-white text-sm shadow">
            AMR
          </div>
          <div>
            <div className="font-extrabold text-white text-sm tracking-wide leading-tight">
              AMR L1 <span className="text-[#F26522]">ACADEMY</span>
            </div>
            <div className="text-[10px] text-slate-400 uppercase tracking-wider">Operator Certification</div>
          </div>
        </button>
        <button type="button" onClick={() => setMobileOpen(false)} className="lg:hidden text-slate-400 hover:text-white">
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Main Nav Links */}
      <div className="p-3 space-y-1 overflow-y-auto flex-1">
        <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 px-2.5 pt-1 pb-1">Platform</div>
        <button
          type="button"
          onClick={() => navClick({ page: 'dashboard' })}
          className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold transition ${
            view.page === 'dashboard' ? 'bg-[#F26522] text-white' : 'hover:bg-slate-800 text-slate-300'
          }`}
        >
          <LayoutDashboard className="w-4 h-4" /> Learner Dashboard
        </button>

        <button
          type="button"
          onClick={() => navClick({ page: 'simulators', initialTab: 'control' })}
          className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold transition ${
            view.page === 'simulators' ? 'bg-[#F26522] text-white' : 'hover:bg-slate-800 text-slate-300'
          }`}
        >
          <span className="flex items-center gap-2.5">
            <Gamepad2 className="w-4 h-4" /> Robot Simulators
          </span>
          <span className={`text-[9px] px-1.5 py-0.5 rounded font-black ${view.page === 'simulators' ? 'bg-white/20 text-white' : 'bg-[#F26522]/20 text-[#F26522]'}`}>
            2 LIVE
          </span>
        </button>

        <button
          type="button"
          onClick={() => navClick({ page: 'final-exam' })}
          className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold transition ${
            view.page === 'final-exam' ? 'bg-[#F26522] text-white' : 'hover:bg-slate-800 text-slate-300'
          }`}
        >
          <ClipboardCheck className="w-4 h-4" /> Final Exam &amp; Practical
        </button>

        <button
          type="button"
          onClick={() => navClick({ page: 'certificate' })}
          className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold transition ${
            view.page === 'certificate' ? 'bg-[#F26522] text-white' : 'hover:bg-slate-800 text-slate-300'
          }`}
        >
          <Award className="w-4 h-4" /> Digital Certificate
        </button>

        <button
          type="button"
          onClick={() => navClick({ page: 'verify' })}
          className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold transition ${
            view.page === 'verify' ? 'bg-[#F26522] text-white' : 'hover:bg-slate-800 text-slate-300'
          }`}
        >
          <ShieldCheck className="w-4 h-4" /> Verify Credential
        </button>

        <button
          type="button"
          onClick={() => navClick({ page: 'xapi' })}
          className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold transition ${
            view.page === 'xapi' ? 'bg-[#F26522] text-white' : 'hover:bg-slate-800 text-slate-300'
          }`}
        >
          <span className="flex items-center gap-2.5">
            <Radio className="w-4 h-4" /> xAPI / LMS Setup
          </span>
          <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-[#F26522] font-bold">
            {xapiMode === 'lms' ? 'LMS' : 'LOCAL'}
          </span>
        </button>

        {user.role === 'admin' && (
          <button
            type="button"
            onClick={() => navClick({ page: 'admin' })}
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold transition ${
              view.page === 'admin' ? 'bg-[#F26522] text-white' : 'hover:bg-slate-800 text-slate-300'
            }`}
          >
            <SlidersHorizontal className="w-4 h-4" /> Admin Portal
          </button>
        )}

        {/* 10 Course Modules */}
        <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 px-2.5 pt-4 pb-1 flex items-center justify-between">
          <span>10 Course Modules</span>
          <span className="text-[#F26522]">{summary?.completedModules || 0}/10</span>
        </div>
        <div className="space-y-0.5">
          {COURSE_MODULES.map((m) => {
            const done = Boolean(summary?.modules?.[m.id]?.module_completed);
            const active = view.page === 'module' && view.moduleId === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => navClick({ page: 'module', moduleId: m.id })}
                className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs transition ${
                  active ? 'bg-[#1C2434] text-white border-l-2 border-[#F26522]' : 'hover:bg-slate-800/70 text-slate-300'
                }`}
              >
                <span className="truncate flex items-center gap-2">
                  <span className={`font-mono text-[10px] ${active ? 'text-[#F26522]' : 'text-slate-500'}`}>
                    {String(m.id).padStart(2, '0')}
                  </span>
                  <span className="truncate">{m.shortTitle}</span>
                </span>
                {done ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                ) : m.safetyMandatory ? (
                  <span className="w-2 h-2 rounded-full bg-red-500 shrink-0" title="Mandatory Safety" />
                ) : null}
              </button>
            );
          })}
        </div>
      </div>

      {/* User Footer */}
      <div className="p-3 border-t border-slate-800 bg-[#0F131B] space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="text-xs font-bold text-white truncate">{user.full_name}</div>
            <div className="text-[10px] text-slate-400 truncate">
              {user.role.toUpperCase()} · {user.employee_id || user.email}
            </div>
          </div>
          <button
            type="button"
            onClick={onLogout}
            className="p-1.5 rounded-md bg-slate-800 hover:bg-red-600 text-slate-300 hover:text-white transition"
            title="Sign out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
        <div className="pt-2 border-t border-slate-800/80 text-[10px] text-center text-slate-400 font-semibold tracking-wide">
          Created by <span className="text-[#F26522] font-bold">Toshit Kumar</span>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F4F6F9]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen no-print">{sidebarContent}</aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex no-print">
          <div className="w-72 h-full shadow-2xl">{sidebarContent}</div>
          <div className="flex-1 bg-black/60" onClick={() => setMobileOpen(false)} />
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Enterprise Header */}
        <header className="sticky top-0 z-30 bg-white border-b border-slate-200 px-4 sm:px-6 py-3 flex items-center justify-between gap-3 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button type="button" onClick={() => setMobileOpen(true)} className="lg:hidden p-1.5 rounded-lg border border-slate-300">
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-900 text-sm sm:text-base truncate">
                  AMR L1 Operator Certification
                </span>
                <span className="hidden sm:inline-block text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-[#FFF3EC] text-[#F26522] border border-[#F26522]/30">
                  xAPI 1.0.3 Ready
                </span>
                <span className="hidden xl:inline-block text-[10px] font-bold px-2.5 py-0.5 rounded bg-[#141923] text-white">
                  Created by <span className="text-[#F26522]">Toshit Kumar</span>
                </span>
                {isEmbedded && (
                  <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200">
                    LMS Embedded
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {summary && (
              <div className="hidden md:flex items-center gap-2 text-xs font-semibold text-slate-600">
                <span>Progress:</span>
                <div className="w-24 h-2 bg-slate-200 rounded-full overflow-hidden">
                  <div className="h-full bg-[#F26522]" style={{ width: `${summary.overallPercent}%` }} />
                </div>
                <span className="text-slate-900 font-bold">{summary.overallPercent}%</span>
              </div>
            )}
            <button
              type="button"
              onClick={toggleFullscreen}
              className="p-2 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-700"
              title="Toggle Fullscreen Learning Mode"
            >
              {fullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto">{children}</main>

        <footer className="border-t border-slate-200 bg-white px-4 sm:px-6 py-3 text-xs text-slate-500 flex flex-wrap items-center justify-between gap-2 no-print">
          <span>AMR L1 Operator Certification · Interactive Robotics E-Learning Platform</span>
          <span className="font-bold text-slate-800">
            Created by <span className="text-[#F26522]">Toshit Kumar</span>
          </span>
        </footer>
      </div>
    </div>
  );
};
