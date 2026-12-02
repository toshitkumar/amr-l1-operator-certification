import React from 'react';
import {
  ArrowRight,
  Award,
  BatteryCharging,
  BookOpen,
  CheckCircle2,
  Clock,
  Gamepad2,
  Play,
  Route,
  ShieldAlert,
  ShieldCheck,
  Target,
} from 'lucide-react';
import { IntroVideoCard } from '../components/IntroVideoCard';
import { COURSE_MODULES } from '../data';
import type { NavView } from '../components/Layout';
import type { LearnerSummary, User } from '../types';

interface DashboardPageProps {
  user: User;
  summary: LearnerSummary;
  onNavigate: (v: NavView) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({ user, summary, onNavigate }) => {
  const resumeMod = COURSE_MODULES.find((m) => m.id === summary.lastAccessedModule) || COURSE_MODULES[0];

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <div className="bg-[#141923] text-white rounded-2xl p-6 sm:p-8 border-b-4 border-[#F26522] shadow-md flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#F26522]">
            <span>Beginner / Level 1 Industrial Robotics</span>
            <span>·</span>
            <span>{user.site_name || 'Warehouse Operations'}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
            Welcome back, {user.full_name}
          </h1>
          <p className="text-sm text-slate-300 leading-relaxed">
            <strong>{summary.settings.course_title}</strong> — Complete all 10 interactive modules, mandatory safety checks, 10 practical tasks, and the 30-question Final Examination to earn your official PDF certificate.
          </p>
        </div>
        <div className="flex flex-wrap gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate({ page: 'module', moduleId: resumeMod.id })}
            className="px-5 py-3 rounded-xl bg-[#F26522] hover:bg-[#ff7838] text-white font-bold text-sm flex items-center gap-2 shadow-lg"
          >
            <Play className="w-4 h-4" /> Resume Module {String(resumeMod.id).padStart(2, '0')}
          </button>
          {summary.certificate ? (
            <button
              type="button"
              onClick={() => onNavigate({ page: 'certificate' })}
              className="px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm flex items-center gap-2"
            >
              <Award className="w-4 h-4" /> Download Certificate
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onNavigate({ page: 'final-exam' })}
              className="px-5 py-3 rounded-xl bg-[#1C2434] hover:bg-slate-700 border border-slate-600 text-white font-bold text-sm flex items-center gap-2"
            >
              <Target className="w-4 h-4 text-[#F26522]" /> Practical &amp; Final Exam
            </button>
          )}
        </div>
      </div>

      {/* KPI Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
          <div className="text-xs font-bold uppercase text-slate-500 flex items-center justify-between">
            <span>Overall Progress</span>
            <BookOpen className="w-4 h-4 text-[#F26522]" />
          </div>
          <div className="text-3xl font-black text-slate-900 mt-1">{summary.overallPercent}%</div>
          <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden mt-2">
            <div className="h-full bg-[#F26522]" style={{ width: `${summary.overallPercent}%` }} />
          </div>
          <div className="text-xs text-slate-500 mt-1.5">
            {summary.completedModules} completed · {summary.pendingModules} pending
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
          <div className="text-xs font-bold uppercase text-slate-500 flex items-center justify-between">
            <span>Final Exam Score</span>
            <Target className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-3xl font-black text-slate-900 mt-1">
            {summary.finalExam.attemptsUsed > 0 ? `${summary.finalExam.bestScore}%` : '—'}
          </div>
          <div className="text-xs text-slate-600 mt-2">
            {summary.finalExam.passed ? (
              <span className="text-emerald-700 font-bold">✓ Passed (Required {summary.finalExam.passThreshold}%)</span>
            ) : (
              <span>
                Attempts: {summary.finalExam.attemptsUsed}/{summary.finalExam.maxAttempts} · Need {summary.finalExam.passThreshold}%
              </span>
            )}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
          <div className="text-xs font-bold uppercase text-slate-500 flex items-center justify-between">
            <span>Total Learning Time</span>
            <Clock className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-3xl font-black text-slate-900 mt-1">{summary.totalLearningMinutes}m</div>
          <div className="text-xs text-slate-500 mt-2">
            Last accessed: Module {String(summary.lastAccessedModule).padStart(2, '0')}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
          <div className="text-xs font-bold uppercase text-slate-500 flex items-center justify-between">
            <span>Certification Status</span>
            {summary.eligibleForCertificate ? (
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
            ) : (
              <ShieldAlert className="w-4 h-4 text-[#F26522]" />
            )}
          </div>
          <div className="text-lg font-black mt-2">
            {summary.certificate ? (
              <span className="text-emerald-700">CERTIFIED ✓</span>
            ) : summary.eligibleForCertificate ? (
              <span className="text-[#F26522]">ELIGIBLE NOW</span>
            ) : (
              <span className="text-slate-700">IN PROGRESS</span>
            )}
          </div>
          <div className="text-xs text-slate-500 mt-1">
            Safety Gate: {summary.practical.safetyGatePassed ? 'Passed ✓' : 'Mandatory Pending'}
          </div>
        </div>
      </div>

      {/* Live Interactive Robot Simulators Showcase */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#F26522]">Hands-On Robotics Sandbox</span>
            <h2 className="text-lg font-extrabold text-slate-900">Live AMR Robot Simulators</h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate({ page: 'simulators', initialTab: 'control' })}
            className="text-xs font-bold text-[#F26522] hover:underline flex items-center gap-1"
          >
            Open Simulation Studio <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          <button
            type="button"
            onClick={() => onNavigate({ page: 'simulators', initialTab: 'control' })}
            className="text-left p-4 rounded-xl bg-[#141923] text-white border border-slate-700 hover:border-[#F26522] transition group flex items-start justify-between gap-3"
          >
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase px-2 py-0.5 rounded bg-[#F26522] text-white">
                <Gamepad2 className="w-3 h-3" /> Simulation 1 · User Control
              </div>
              <div className="font-extrabold text-sm">Manual Robot Control &amp; Pod Work Floor</div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Drive the AMR using WASD / Arrow Keys or D-Pad, lift &amp; deliver storage pods, yield to moving workers with live LiDAR safety zones, and test E-Stop.
              </p>
            </div>
            <ArrowRight className="w-5 h-5 text-[#F26522] shrink-0 mt-1 group-hover:translate-x-0.5 transition" />
          </button>

          <button
            type="button"
            onClick={() => onNavigate({ page: 'simulators', initialTab: 'path' })}
            className="text-left p-4 rounded-xl bg-[#141923] text-white border border-slate-700 hover:border-emerald-400 transition group flex items-start justify-between gap-3"
          >
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase px-2 py-0.5 rounded bg-emerald-600 text-white">
                <Route className="w-3 h-3" /> Simulation 2 · Auto-Charging
              </div>
              <div className="font-extrabold text-sm flex items-center gap-1.5">
                Path &amp; Stops Planner + Auto-Charging
                <BatteryCharging className="w-4 h-4 text-emerald-400" />
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Assign custom warehouse stops &amp; load/unload dwell times, spawn corridor obstacles, and watch automatic low-battery docking, charging, and mission resume.
              </p>
            </div>
            <ArrowRight className="w-5 h-5 text-emerald-400 shrink-0 mt-1 group-hover:translate-x-0.5 transition" />
          </button>
        </div>
      </div>

      {/* Official GreyOrange Intro Video */}
      <IntroVideoCard />

      {/* Module-Wise Progress Timeline */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">10-Module Operator Learning Path</h2>
            <p className="text-xs text-slate-500">Click any module to study lessons, run interactive warehouse labs, and complete quizzes.</p>
          </div>
          <span className="text-xs font-bold px-3 py-1 rounded-full bg-slate-100 text-slate-700">
            {summary.completedModules} / 10 Modules Complete
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {COURSE_MODULES.map((m) => {
            const p = summary.modules?.[m.id];
            const lessonsDone = p?.completed_lessons?.length || 0;
            const totalLessons = m.lessons.length;
            const isComplete = Boolean(p?.module_completed);
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => onNavigate({ page: 'module', moduleId: m.id })}
                className={`text-left p-4 rounded-xl border transition flex items-start justify-between gap-3 ${
                  isComplete
                    ? 'bg-emerald-50/40 border-emerald-200 hover:border-emerald-400'
                    : 'bg-slate-50 border-slate-200 hover:border-[#F26522]'
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-[#141923] text-white">
                      {m.code}
                    </span>
                    {m.safetyMandatory && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-100 text-red-700">
                        MANDATORY SAFETY
                      </span>
                    )}
                    {isComplete && (
                      <span className="text-[10px] font-bold text-emerald-700 flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Completed
                      </span>
                    )}
                  </div>
                  <div className="font-bold text-sm text-slate-900 mt-1.5">{m.title}</div>
                  <div className="text-xs text-slate-500 mt-1 flex flex-wrap gap-3">
                    <span>Lessons: {lessonsDone}/{totalLessons}</span>
                    <span>Lab: {p?.activity_completed ? '✓ Done' : 'Pending'}</span>
                    <span>Quiz: {p?.module_quiz_passed ? `✓ ${p.module_quiz_best_score}%` : 'Pending'}</span>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 shrink-0 mt-1" />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
