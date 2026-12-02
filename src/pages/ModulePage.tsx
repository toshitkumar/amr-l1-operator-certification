import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  FlaskConical,
  HelpCircle,
  Lightbulb,
  ShieldAlert,
  Table2,
  XCircle,
} from 'lucide-react';
import { IntroVideoCard } from '../components/IntroVideoCard';
import { QuizRunner } from '../components/QuizRunner';
import { TechnicalDiagram } from '../components/TechnicalDiagram';
import { getModuleById } from '../data';
import { MODULE_FIELD_DETAILS } from '../data/moduleDetails';
import { api } from '../services/api';
import {
  Module01CompareSim,
  Module02DiagramSim,
  Module03SafetySim,
  Module04OperationSim,
  Module05NavMapSim,
} from '../simulations/Labs1To5';
import {
  Module06FleetSim,
  Module07ChargingSim,
  Module08TroubleshootSim,
  Module09InspectionSim,
  Module10PracticalSim,
} from '../simulations/Labs6To10';
import { PathAutoChargeSim } from '../simulations/PathAutoChargeSim';
import { RobotControlSim } from '../simulations/RobotControlSim';
import type { NavView } from '../components/Layout';
import type { LearnerSummary, QuizQuestion } from '../types';

interface ModulePageProps {
  moduleId: number;
  summary: LearnerSummary;
  onSummaryUpdate: (s: LearnerSummary) => void;
  onNavigate: (v: NavView) => void;
}

export const ModulePage: React.FC<ModulePageProps> = ({ moduleId, summary, onSummaryUpdate, onNavigate }) => {
  const mod = getModuleById(moduleId);
  const [tab, setTab] = useState<'lessons' | 'activity' | 'scenario' | 'quiz'>('lessons');
  const [activeLessonIdx, setActiveLessonIdx] = useState(0);
  const [scenarioPick, setScenarioPick] = useState<number | null>(null);
  const [kcPick, setKcPick] = useState<number | null>(null);
  const [customQs, setCustomQs] = useState<QuizQuestion[]>([]);
  const [lessonBusy, setLessonBusy] = useState(false);

  useEffect(() => {
    if (!mod) return;
    setTab('lessons');
    setActiveLessonIdx(0);
    setScenarioPick(null);
    setKcPick(null);
    api.launchModule(mod.id, `${mod.code} – ${mod.title}`).then((r) => onSummaryUpdate(r.summary)).catch(() => {});
    api
      .getCustomQuestions('module', mod.id)
      .then((r) =>
        setCustomQs(
          (r.questions || []).map((q: any) => ({
            id: q.id,
            prompt: q.prompt,
            options: q.options,
            correctIndex: q.correct_index,
            explanation: q.explanation,
            isSafetyCritical: q.is_safety_critical,
          }))
        )
      )
      .catch(() => setCustomQs([]));
  }, [moduleId]);

  if (!mod) return <div className="p-8 text-center">Module not found.</div>;

  const progress = summary.modules?.[mod.id];
  const completedLessons = progress?.completed_lessons || [];
  const currentLesson = mod.lessons[activeLessonIdx] || mod.lessons[0];
  const allQuizQuestions = [...mod.quiz, ...customQs];

  const markLessonComplete = async () => {
    setLessonBusy(true);
    try {
      const res = await api.trackLesson(mod.id, {
        lessonId: currentLesson.id,
        lessonTitle: currentLesson.title,
        action: 'completed',
        totalLessons: mod.lessons.length,
        spentSeconds: currentLesson.durationMin * 25,
      });
      onSummaryUpdate(res.summary);
      if (activeLessonIdx < mod.lessons.length - 1) {
        setActiveLessonIdx(activeLessonIdx + 1);
      } else {
        setTab('activity');
      }
    } finally {
      setLessonBusy(false);
    }
  };

  const handleActivityComplete = async (score: number, passed: boolean, safetyCheckpoint = false) => {
    const res = await api.completeActivity(mod.id, {
      activityName: mod.activityTitle,
      score,
      passed,
      totalLessons: mod.lessons.length,
      safetyCheckpoint,
    });
    onSummaryUpdate(res.summary);
  };

  const handleKnowledgeCheck = async (idx: number) => {
    setKcPick(idx);
    const passed = idx === mod.knowledgeCheck.correctIndex;
    const res = await api.completeKnowledgeCheck(mod.id, passed, passed ? 100 : 0);
    onSummaryUpdate(res.summary);
  };

  const renderSimulation = () => {
    const props = {
      onComplete: handleActivityComplete,
      completed: Boolean(progress?.activity_completed),
    };
    switch (mod.id) {
      case 1: return <Module01CompareSim {...props} />;
      case 2: return <Module02DiagramSim {...props} />;
      case 3: return <Module03SafetySim {...props} />;
      case 4:
        return (
          <div className="space-y-6">
            <div className="border border-slate-200 rounded-2xl p-4 bg-slate-50/70 space-y-3">
              <div className="text-xs font-extrabold uppercase text-[#F26522]">
                Live Simulator — Direct User-Controlled Robot Operation
              </div>
              <RobotControlSim onComplete={(score, passed) => handleActivityComplete(score, passed, false)} />
            </div>
            <Module04OperationSim {...props} />
          </div>
        );
      case 5:
        return (
          <div className="space-y-6">
            <div className="border border-slate-200 rounded-2xl p-4 bg-slate-50/70 space-y-3">
              <div className="text-xs font-extrabold uppercase text-[#F26522]">
                Live Simulator — Assign Path, Stops, Obstacle Rerouting &amp; Auto-Charging
              </div>
              <PathAutoChargeSim onComplete={(score, passed) => handleActivityComplete(score, passed, false)} />
            </div>
            <Module05NavMapSim {...props} />
          </div>
        );
      case 6: return <Module06FleetSim {...props} />;
      case 7:
        return (
          <div className="space-y-6">
            <div className="border border-slate-200 rounded-2xl p-4 bg-slate-50/70 space-y-3">
              <div className="text-xs font-extrabold uppercase text-emerald-700">
                Live Auto-Charging &amp; Low-Battery Mission Resume Simulator
              </div>
              <PathAutoChargeSim onComplete={(score, passed) => handleActivityComplete(score, passed, false)} />
            </div>
            <Module07ChargingSim {...props} />
          </div>
        );
      case 8: return <Module08TroubleshootSim {...props} />;
      case 9: return <Module09InspectionSim {...props} />;
      case 10:
        return (
          <Module10PracticalSim
            summary={summary}
            onSubmitTask={async (taskId, taskName, passed, score) => {
              const r = await api.submitPracticalTask(taskId, { taskName, passed, score });
              onSummaryUpdate(r.summary);
            }}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      {/* Module Header */}
      <div className="bg-[#141923] text-white rounded-2xl p-6 border-b-4 border-[#F26522] shadow">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded bg-[#F26522] text-white">{mod.code}</span>
            <span className="text-xs text-slate-300">~{mod.estimatedMinutes} min</span>
            {mod.safetyMandatory && (
              <span className="text-[11px] font-bold bg-red-600 text-white px-2.5 py-0.5 rounded-full flex items-center gap-1">
                <ShieldAlert className="w-3.5 h-3.5" /> MANDATORY SAFETY MODULE
              </span>
            )}
          </div>
          <span
            className={`text-xs font-bold px-3 py-1 rounded-full ${
              progress?.module_completed ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-300'
            }`}
          >
            {progress?.module_completed ? '✓ Module Completed' : 'In Progress'}
          </span>
        </div>

        <h1 className="text-2xl font-black">{mod.title}</h1>
        <p className="text-sm text-slate-300 mt-2 leading-relaxed">{mod.intro}</p>

        <div className="mt-4 bg-[#1C2434] border border-slate-700 rounded-xl p-3.5">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#F26522] mb-1.5">Learning Objectives</div>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs text-slate-200">
            {mod.objectives.map((o) => (
              <li key={o} className="flex items-start gap-1.5">
                <span className="text-[#F26522]">•</span>
                <span>{o}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="mt-3 text-[11px] text-slate-400">
          <strong>Technical Validation Notice:</strong> {mod.guidanceLabel}
        </div>
      </div>

      {/* Section Navigation Tabs */}
      <div className="flex flex-wrap gap-2 bg-white p-2 rounded-xl border border-slate-200 shadow-sm">
        {[
          { id: 'lessons', label: `1. Lessons (${completedLessons.length}/${mod.lessons.length})`, icon: BookOpen },
          { id: 'activity', label: `2. Interactive Lab ${progress?.activity_completed ? '✓' : ''}`, icon: FlaskConical },
          { id: 'scenario', label: `3. Warehouse Scenario & Check ${progress?.knowledge_check_passed ? '✓' : ''}`, icon: HelpCircle },
          { id: 'quiz', label: `4. Module Assessment ${progress?.module_quiz_passed ? `(${progress.module_quiz_best_score}% ✓)` : ''}`, icon: CheckCircle2 },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as any)}
              className={`flex-1 min-w-[160px] py-2.5 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition ${
                tab === t.id ? 'bg-[#141923] text-white' : 'bg-slate-50 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <Icon className={`w-4 h-4 ${tab === t.id ? 'text-[#F26522]' : 'text-slate-500'}`} />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: STEP-BY-STEP LESSONS */}
      {tab === 'lessons' && (
        <div className="space-y-5">
          {mod.id === 1 && <IntroVideoCard compact />}
          <TechnicalDiagram type={mod.diagramType} />

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-5">
            <div className="bg-white border border-slate-200 rounded-xl p-3 space-y-1 h-fit">
              <div className="text-[11px] font-bold uppercase text-slate-500 px-2 pb-1">Module Lessons</div>
              {mod.lessons.map((l, idx) => {
                const done = completedLessons.includes(l.id);
                return (
                  <button
                    key={l.id}
                    type="button"
                    onClick={() => setActiveLessonIdx(idx)}
                    className={`w-full text-left px-3 py-2 rounded-lg text-xs flex items-center justify-between gap-2 transition ${
                      idx === activeLessonIdx
                        ? 'bg-[#FFF3EC] text-slate-900 font-bold border border-[#F26522]/40'
                        : 'hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <span className="truncate">{l.title}</span>
                    {done && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />}
                  </button>
                );
              })}
            </div>

            <div className="lg:col-span-3 bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-[#F26522]">
                  Lesson {activeLessonIdx + 1} of {mod.lessons.length} · ~{currentLesson.durationMin} min
                </span>
                <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600">
                  {currentLesson.guidanceNote === 'greyorange-verified'
                    ? 'Verified GreyOrange Overview'
                    : 'Generic Industrial AMR Guidance'}
                </span>
              </div>

              <h2 className="text-xl font-extrabold text-slate-900">{currentLesson.title}</h2>
              <p className="text-sm text-slate-700 bg-slate-50 border-l-4 border-[#F26522] p-3.5 rounded-r-lg leading-relaxed">
                {currentLesson.summary}
              </p>

              <div className="space-y-2.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Step-by-Step Explanation</h3>
                {currentLesson.steps.map((step, sIdx) => (
                  <div key={sIdx} className="flex items-start gap-3 text-sm text-slate-800 bg-white border border-slate-200 rounded-lg p-3">
                    <span className="w-6 h-6 rounded-full bg-[#141923] text-white text-xs font-bold flex items-center justify-center shrink-0">
                      {sIdx + 1}
                    </span>
                    <span className="leading-relaxed">{step}</span>
                  </div>
                ))}
              </div>

              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4">
                <div className="text-xs font-bold uppercase text-emerald-800 mb-1.5">Key Takeaways</div>
                <ul className="space-y-1 text-sm text-emerald-900">
                  {currentLesson.keyPoints.map((kp) => (
                    <li key={kp}>✓ {kp}</li>
                  ))}
                </ul>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-slate-200">
                <button
                  type="button"
                  disabled={activeLessonIdx === 0}
                  onClick={() => setActiveLessonIdx(activeLessonIdx - 1)}
                  className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-bold text-slate-700 disabled:opacity-40 flex items-center gap-1"
                >
                  <ArrowLeft className="w-3.5 h-3.5" /> Previous
                </button>
                <button
                  type="button"
                  disabled={lessonBusy}
                  onClick={markLessonComplete}
                  className="px-5 py-2.5 rounded-lg bg-[#F26522] hover:bg-[#d95516] text-white text-xs font-bold flex items-center gap-1.5"
                >
                  {completedLessons.includes(currentLesson.id) ? 'Next Step' : 'Mark Lesson Complete & Continue'}{' '}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* Expanded Operator Field Reference & Deep Dive Details */}
          {MODULE_FIELD_DETAILS[mod.id] && (() => {
            const fd = MODULE_FIELD_DETAILS[mod.id];
            return (
              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-5">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#F26522]">
                    Expanded Operator Field Guide
                  </span>
                  <h3 className="text-lg font-extrabold text-slate-900 mt-0.5">{fd.deepDiveTitle}</h3>
                </div>

                {/* Deep Dive Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {fd.deepDivePoints.map((pt) => (
                    <div key={pt.heading} className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-1.5">
                      <div className="text-xs font-extrabold text-slate-900">{pt.heading}</div>
                      <p className="text-xs text-slate-700 leading-relaxed">{pt.detail}</p>
                    </div>
                  ))}
                </div>

                {/* Quick Reference Table */}
                <div className="space-y-2">
                  <div className="text-xs font-extrabold uppercase text-slate-700 flex items-center gap-1.5">
                    <Table2 className="w-4 h-4 text-[#F26522]" /> {fd.tableTitle}
                  </div>
                  <div className="overflow-x-auto border border-slate-200 rounded-xl">
                    <table className="w-full text-xs text-left">
                      <thead className="bg-[#141923] text-white">
                        <tr>
                          <th className="px-3.5 py-2.5 font-bold">{fd.tableHeaders[0]}</th>
                          <th className="px-3.5 py-2.5 font-bold">{fd.tableHeaders[1]}</th>
                          <th className="px-3.5 py-2.5 font-bold">{fd.tableHeaders[2]}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200 bg-white">
                        {fd.tableRows.map((row, idx) => (
                          <tr key={idx} className="hover:bg-slate-50">
                            <td className="px-3.5 py-2.5 font-bold text-slate-900">{row.col1}</td>
                            <td className="px-3.5 py-2.5 text-slate-700">{row.col2}</td>
                            <td className="px-3.5 py-2.5 text-slate-700">{row.col3}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Do's and Don'ts */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  <div className="bg-emerald-50/70 border border-emerald-200 rounded-xl p-4 space-y-2">
                    <div className="text-xs font-extrabold uppercase text-emerald-800 flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Operator DO&apos;s (Best Practices)
                    </div>
                    <ul className="space-y-1.5 text-xs text-emerald-950">
                      {fd.dos.map((d) => (
                        <li key={d} className="flex items-start gap-1.5">
                          <span className="text-emerald-600 font-bold">✓</span>
                          <span>{d}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="bg-red-50/70 border border-red-200 rounded-xl p-4 space-y-2">
                    <div className="text-xs font-extrabold uppercase text-red-800 flex items-center gap-1.5">
                      <XCircle className="w-4 h-4 text-red-600" /> Operator DON&apos;Ts (Avoid These Mistakes)
                    </div>
                    <ul className="space-y-1.5 text-xs text-red-950">
                      {fd.donts.map((d) => (
                        <li key={d} className="flex items-start gap-1.5">
                          <span className="text-red-600 font-bold">✕</span>
                          <span>{d}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Real Shift Tip */}
                <div className="bg-[#FFF3EC] border border-[#F26522]/30 rounded-xl p-3.5 text-xs text-slate-800 flex items-start gap-2">
                  <Lightbulb className="w-4 h-4 text-[#F26522] shrink-0 mt-0.5" />
                  <span>
                    <strong className="text-[#141923]">Real Warehouse Shift Tip:</strong> {fd.shiftTip}
                  </span>
                </div>
              </div>
            );
          })()}
        </div>
      )}

      {/* TAB 2: INTERACTIVE SIMULATION LAB */}
      {tab === 'activity' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
          <div>
            <span className="text-xs font-bold uppercase text-[#F26522]">Hands-On Interactive Activity</span>
            <h2 className="text-xl font-extrabold text-slate-900 mt-0.5">{mod.activityTitle}</h2>
            <p className="text-sm text-slate-600 mt-1">{mod.activityDescription}</p>
          </div>
          {renderSimulation()}
        </div>
      )}

      {/* TAB 3: REAL-WORLD WAREHOUSE SCENARIO + KNOWLEDGE CHECK */}
      {tab === 'scenario' && (
        <div className="space-y-5">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
            <span className="text-xs font-bold uppercase text-[#F26522]">Real-World Warehouse Scenario</span>
            <h2 className="text-xl font-extrabold text-slate-900">{mod.scenario.title}</h2>
            <p className="text-sm text-slate-700 bg-slate-50 border border-slate-200 rounded-xl p-4 leading-relaxed">
              {mod.scenario.situation}
            </p>
            <p className="text-sm font-bold text-slate-900">{mod.scenario.question}</p>
            <div className="space-y-2">
              {mod.scenario.options.map((opt, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setScenarioPick(idx)}
                  className={`w-full text-left p-3.5 rounded-xl border text-sm transition ${
                    scenarioPick === idx
                      ? opt.isCorrect
                        ? 'bg-emerald-50 border-emerald-500 text-emerald-900 font-semibold'
                        : 'bg-red-50 border-red-400 text-red-900 font-semibold'
                      : 'bg-white border-slate-200 hover:border-slate-400'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            {scenarioPick !== null && (
              <div
                className={`p-3.5 rounded-xl text-sm font-medium ${
                  mod.scenario.options[scenarioPick].isCorrect
                    ? 'bg-emerald-50 text-emerald-900 border border-emerald-200'
                    : 'bg-amber-50 text-amber-900 border border-amber-200'
                }`}
              >
                {mod.scenario.options[scenarioPick].feedback}
              </div>
            )}
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase text-[#F26522]">Quick Knowledge Check</span>
              {progress?.knowledge_check_passed && (
                <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full">✓ Passed</span>
              )}
            </div>
            <p className="text-sm font-bold text-slate-900">{mod.knowledgeCheck.prompt}</p>
            <div className="space-y-2">
              {mod.knowledgeCheck.options.map((opt, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleKnowledgeCheck(idx)}
                  className={`w-full text-left p-3 rounded-xl border text-sm transition ${
                    kcPick === idx
                      ? idx === mod.knowledgeCheck.correctIndex
                        ? 'bg-emerald-50 border-emerald-500 text-emerald-900 font-semibold'
                        : 'bg-red-50 border-red-400 text-red-900'
                      : 'bg-slate-50 border-slate-200 hover:border-slate-400'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
            {kcPick !== null && (
              <div className="p-3 rounded-lg bg-slate-100 text-xs text-slate-800 font-medium">
                <strong>Explanation:</strong> {mod.knowledgeCheck.explanation}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 4: MODULE ASSESSMENT */}
      {tab === 'quiz' && (
        <QuizRunner
          title={`${mod.code} Assessment – ${mod.shortTitle}`}
          questions={allQuizQuestions}
          passThreshold={summary.settings.module_pass_threshold}
          onSubmit={async (payload) => {
            const res = await api.submitModuleQuiz(mod.id, {
              ...payload,
              totalLessons: mod.lessons.length,
            });
            onSummaryUpdate(res.summary);
            return res;
          }}
        />
      )}

      {/* Next / Previous Module Footer */}
      <div className="flex items-center justify-between pt-2">
        {mod.id > 1 ? (
          <button
            type="button"
            onClick={() => onNavigate({ page: 'module', moduleId: mod.id - 1 })}
            className="px-4 py-2 rounded-lg bg-white border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-50 flex items-center gap-1.5"
          >
            <ArrowLeft className="w-4 h-4" /> Module {String(mod.id - 1).padStart(2, '0')}
          </button>
        ) : (
          <div />
        )}
        {mod.id < 10 ? (
          <button
            type="button"
            onClick={() => onNavigate({ page: 'module', moduleId: mod.id + 1 })}
            className="px-4 py-2 rounded-lg bg-[#141923] text-white text-xs font-bold hover:bg-slate-800 flex items-center gap-1.5"
          >
            Next: Module {String(mod.id + 1).padStart(2, '0')} <ArrowRight className="w-4 h-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => onNavigate({ page: 'final-exam' })}
            className="px-5 py-2.5 rounded-lg bg-[#F26522] text-white text-xs font-bold hover:bg-[#d95516] flex items-center gap-1.5"
          >
            Proceed to 30-Question Final Exam <ArrowRight className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
};
