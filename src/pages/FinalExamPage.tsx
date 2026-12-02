import React, { useEffect, useState } from 'react';
import { Award, CheckCircle2, ClipboardCheck, ShieldAlert, ShieldCheck, XCircle } from 'lucide-react';
import { QuizRunner } from '../components/QuizRunner';
import { FINAL_EXAM_BANK } from '../data';
import { api } from '../services/api';
import { Module10PracticalSim } from '../simulations/Labs6To10';
import type { NavView } from '../components/Layout';
import type { LearnerSummary, QuizQuestion } from '../types';

interface FinalExamPageProps {
  summary: LearnerSummary;
  onSummaryUpdate: (s: LearnerSummary) => void;
  onNavigate: (v: NavView) => void;
}

export const FinalExamPage: React.FC<FinalExamPageProps> = ({ summary, onSummaryUpdate, onNavigate }) => {
  const [section, setSection] = useState<'practical' | 'exam'>('practical');
  const [customFinalQs, setCustomFinalQs] = useState<QuizQuestion[]>([]);

  useEffect(() => {
    api
      .getCustomQuestions('final')
      .then((r) =>
        setCustomFinalQs(
          (r.questions || []).map((q: any) => ({
            id: q.id,
            prompt: q.prompt,
            options: q.options,
            correctIndex: q.correct_index,
            explanation: q.explanation,
            isSafetyCritical: q.is_safety_critical,
            topicTag: 'CUSTOM',
          }))
        )
      )
      .catch(() => {});
  }, []);

  const combinedBank = [...FINAL_EXAM_BANK, ...customFinalQs];
  const attemptsExhausted = summary.finalExam.attemptsRemaining <= 0 && !summary.finalExam.passed;

  return (
    <div className="space-y-6">
      <div className="bg-[#141923] text-white rounded-2xl p-6 border-b-4 border-[#F26522] shadow flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#F26522]">Certification Gate</span>
          <h1 className="text-2xl font-black mt-0.5">Final Practical Assessment &amp; 30-Question Exam</h1>
          <p className="text-xs text-slate-300 mt-1">
            Pass all 10 Practical Tasks (including 4 mandatory Safety-Critical tasks) and score ≥ {summary.finalExam.passThreshold}% on the 30-question randomized Final Exam.
          </p>
        </div>
        {summary.eligibleForCertificate && (
          <button
            type="button"
            onClick={() => onNavigate({ page: 'certificate' })}
            className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm flex items-center gap-2"
          >
            <Award className="w-4 h-4" /> Claim Digital Certificate →
          </button>
        )}
      </div>

      {/* Readiness Checklist */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: '10 Course Modules', ok: summary.completedModules === 10, detail: `${summary.completedModules}/10 Completed` },
          { label: 'MOD-03 Safety Checkpoint', ok: summary.safetyCheckpointPassed, detail: summary.safetyCheckpointPassed ? 'Passed ✓' : 'Required' },
          { label: '10 Practical & Safety Tasks', ok: summary.practical.allPassed, detail: `${summary.practical.completedCount}/10 Passed` },
          { label: '30-Q Final Exam', ok: summary.finalExam.passed, detail: summary.finalExam.passed ? `Passed (${summary.finalExam.bestScore}%)` : `Attempts left: ${summary.finalExam.attemptsRemaining}` },
        ].map((item) => (
          <div key={item.label} className={`p-4 rounded-xl border bg-white ${item.ok ? 'border-emerald-300' : 'border-slate-200'}`}>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700">{item.label}</span>
              {item.ok ? <ShieldCheck className="w-4 h-4 text-emerald-600" /> : <ShieldAlert className="w-4 h-4 text-[#F26522]" />}
            </div>
            <div className={`text-sm font-extrabold mt-1 ${item.ok ? 'text-emerald-700' : 'text-slate-900'}`}>{item.detail}</div>
          </div>
        ))}
      </div>

      {/* Mode Switcher */}
      <div className="flex gap-2 bg-white p-2 rounded-xl border border-slate-200">
        <button
          type="button"
          onClick={() => setSection('practical')}
          className={`flex-1 py-2.5 rounded-lg text-xs font-bold flex items-center justify-center gap-2 ${
            section === 'practical' ? 'bg-[#141923] text-white' : 'bg-slate-50 text-slate-700'
          }`}
        >
          <ShieldCheck className="w-4 h-4 text-[#F26522]" /> 1. Practical Assessment (10 Tasks · Safety Gate)
        </button>
        <button
          type="button"
          onClick={() => setSection('exam')}
          className={`flex-1 py-2.5 rounded-lg text-xs font-bold flex items-center justify-center gap-2 ${
            section === 'exam' ? 'bg-[#141923] text-white' : 'bg-slate-50 text-slate-700'
          }`}
        >
          <ClipboardCheck className="w-4 h-4 text-[#F26522]" /> 2. 30-Question Final Certification Exam ({summary.finalExam.attemptsUsed}/{summary.finalExam.maxAttempts})
        </button>
      </div>

      {section === 'practical' ? (
        <Module10PracticalSim
          summary={summary}
          onSubmitTask={async (taskId, taskName, passed, score) => {
            const r = await api.submitPracticalTask(taskId, { taskName, passed, score });
            onSummaryUpdate(r.summary);
          }}
        />
      ) : (
        <div className="space-y-5">
          {!summary.practical.safetyGatePassed && (
            <div className="bg-red-50 border border-red-300 rounded-xl p-4 text-sm text-red-800 font-medium">
              <strong>Safety Gate Warning:</strong> You have {summary.practical.failedSafetyTasks.length} incomplete mandatory safety-critical practical task(s). Even if you score ≥ {summary.finalExam.passThreshold}% on the written exam, certification will remain blocked until all safety-critical practical tasks are passed.
            </div>
          )}

          <QuizRunner
            title="AMR L1 Operator Final Certification Examination (30 Randomized Questions)"
            questions={combinedBank}
            questionCount={30}
            passThreshold={summary.finalExam.passThreshold}
            disabled={attemptsExhausted}
            disabledReason={`Maximum attempts (${summary.finalExam.maxAttempts}) reached. Ask your Training Administrator in the Admin Portal to reset your attempts.`}
            onSubmit={async (payload) => {
              const res = await api.submitFinalExam(payload);
              onSummaryUpdate(res.summary);
              return res;
            }}
          />

          {/* Saved Attempt History */}
          {summary.finalExam.history.length > 0 && (
            <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
              <h3 className="font-bold text-sm text-slate-900 mb-3">Saved Final Examination Attempt History</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500">
                      <th className="py-2 pr-3">Attempt #</th>
                      <th className="py-2 pr-3">Score</th>
                      <th className="py-2 pr-3">Safety Gate</th>
                      <th className="py-2 pr-3">Status</th>
                      <th className="py-2">Date (UTC)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {summary.finalExam.history.map((h: any) => (
                      <tr key={h.id}>
                        <td className="py-2 pr-3 font-bold">Attempt #{h.attempt_number}</td>
                        <td className="py-2 pr-3">{h.raw_score}/{h.max_score} ({h.percentage}%)</td>
                        <td className="py-2 pr-3">{h.safety_gate_passed ? '✓ Passed' : '✕ Blocked'}</td>
                        <td className="py-2 pr-3">
                          {h.passed ? (
                            <span className="text-emerald-700 font-bold flex items-center gap-1"><CheckCircle2 className="w-3.5 h-3.5" /> PASS</span>
                          ) : (
                            <span className="text-red-700 font-bold flex items-center gap-1"><XCircle className="w-3.5 h-3.5" /> FAIL</span>
                          )}
                        </td>
                        <td className="py-2 text-slate-500">{String(h.created_at).slice(0, 19).replace('T', ' ')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
