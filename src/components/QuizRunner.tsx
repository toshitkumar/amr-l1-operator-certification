import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, RotateCcw, ShieldAlert, XCircle } from 'lucide-react';
import type { QuizQuestion } from '../types';

interface QuizRunnerProps {
  title: string;
  questions: QuizQuestion[];
  questionCount?: number;
  passThreshold: number;
  disabled?: boolean;
  disabledReason?: string;
  onSubmit: (payload: {
    rawScore: number;
    maxScore: number;
    durationSeconds: number;
    answers: Record<string, number>;
  }) => Promise<any>;
}

interface ShuffledQ {
  id: string;
  prompt: string;
  options: { text: string; isCorrect: boolean }[];
  explanation: string;
  isSafetyCritical?: boolean;
  topicTag?: string;
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export const QuizRunner: React.FC<QuizRunnerProps> = ({
  title,
  questions,
  questionCount,
  passThreshold,
  disabled,
  disabledReason,
  onSubmit,
}) => {
  const [seed, setSeed] = useState(1);
  const [startedAt, setStartedAt] = useState(() => Date.now());
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [serverResult, setServerResult] = useState<any>(null);
  const [error, setError] = useState('');

  const activeQuestions: ShuffledQ[] = useMemo(() => {
    const picked = shuffle(questions).slice(0, questionCount || questions.length);
    return picked.map((q) => ({
      id: q.id,
      prompt: q.prompt,
      explanation: q.explanation,
      isSafetyCritical: q.isSafetyCritical,
      topicTag: q.topicTag,
      options: shuffle(
        q.options.map((text, idx) => ({
          text,
          isCorrect: idx === q.correctIndex,
        }))
      ),
    }));
  }, [questions, questionCount, seed]);

  useEffect(() => {
    setAnswers({});
    setSubmitted(false);
    setServerResult(null);
    setError('');
    setStartedAt(Date.now());
  }, [seed, questions]);

  const answeredCount = Object.keys(answers).length;
  const allAnswered = answeredCount === activeQuestions.length;

  const handleSubmit = async () => {
    if (!allAnswered || submitting) return;
    let rawScore = 0;
    activeQuestions.forEach((q) => {
      const idx = answers[q.id];
      if (idx !== undefined && q.options[idx]?.isCorrect) {
        rawScore++;
      }
    });
    const durationSeconds = Math.max(5, Math.round((Date.now() - startedAt) / 1000));
    setSubmitting(true);
    setError('');
    try {
      const res = await onSubmit({
        rawScore,
        maxScore: activeQuestions.length,
        durationSeconds,
        answers,
      });
      setServerResult(res);
      setSubmitted(true);
    } catch (err: any) {
      setError(err?.message || 'Could not submit assessment.');
    } finally {
      setSubmitting(false);
    }
  };

  if (disabled) {
    return (
      <div className="bg-amber-50 border border-amber-300 rounded-xl p-5 text-sm text-amber-900 font-medium">
        {disabledReason || 'This assessment is currently locked.'}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 bg-[#141923] text-white px-5 py-3.5 rounded-xl">
        <div>
          <h3 className="font-bold text-base">{title}</h3>
          <p className="text-xs text-slate-300">
            {activeQuestions.length} randomized questions · Passing score: {passThreshold}% · Instant explanations
          </p>
        </div>
        <span className="text-xs font-bold bg-slate-800 px-3 py-1.5 rounded-full text-[#F26522]">
          Answered: {answeredCount}/{activeQuestions.length}
        </span>
      </div>

      {error && (
        <div className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-red-800 text-sm font-semibold">
          {error}
        </div>
      )}

      {submitted && serverResult?.attempt && (
        <div
          className={`p-4 rounded-xl border flex flex-wrap items-center justify-between gap-3 ${
            serverResult.attempt.passed
              ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
              : 'bg-red-50 border-red-300 text-red-900'
          }`}
        >
          <div className="flex items-center gap-3">
            {serverResult.attempt.passed ? (
              <CheckCircle2 className="w-7 h-7 text-emerald-600 shrink-0" />
            ) : (
              <XCircle className="w-7 h-7 text-red-600 shrink-0" />
            )}
            <div>
              <div className="font-bold text-base">
                {serverResult.attempt.passed ? 'ASSESSMENT PASSED!' : 'ASSESSMENT NOT PASSED'} — Score:{' '}
                {serverResult.attempt.rawScore}/{serverResult.attempt.maxScore} ({serverResult.attempt.percentage}%)
              </div>
              <div className="text-xs mt-0.5">
                Attempt #{serverResult.attempt.attemptNumber} · Required: {passThreshold}%
                {serverResult.attempt.safetyGatePassed === false &&
                  ' · BLOCKED: Mandatory safety-critical practical checks must be passed.'}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setSeed((s) => s + 1)}
            className="px-4 py-2 rounded-lg bg-[#141923] text-white text-xs font-bold flex items-center gap-1.5 hover:bg-slate-800"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Retry with New Random Order
          </button>
        </div>
      )}

      <div className="space-y-4">
        {activeQuestions.map((q, qIdx) => {
          const pickedIdx = answers[q.id];
          const isRight = submitted && pickedIdx !== undefined && q.options[pickedIdx]?.isCorrect;
          return (
            <div key={q.id} className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
              <div className="flex items-start justify-between gap-2 mb-3">
                <div className="font-semibold text-sm text-slate-900">
                  <span className="text-[#F26522] font-bold mr-2">Q{qIdx + 1}.</span>
                  {q.prompt}
                </div>
                <div className="flex gap-1.5 shrink-0">
                  {q.topicTag && (
                    <span className="text-[10px] font-bold bg-slate-100 text-slate-600 px-2 py-0.5 rounded">
                      {q.topicTag}
                    </span>
                  )}
                  {q.isSafetyCritical && (
                    <span className="text-[10px] font-bold bg-red-100 text-red-700 px-2 py-0.5 rounded flex items-center gap-1">
                      <ShieldAlert className="w-3 h-3" /> SAFETY
                    </span>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                {q.options.map((opt, oIdx) => {
                  const isChosen = pickedIdx === oIdx;
                  let style = 'bg-slate-50 border-slate-200 hover:border-slate-400 text-slate-800';
                  if (submitted) {
                    if (opt.isCorrect) style = 'bg-emerald-50 border-emerald-500 text-emerald-900 font-semibold';
                    else if (isChosen && !opt.isCorrect) style = 'bg-red-50 border-red-400 text-red-900';
                  } else if (isChosen) {
                    style = 'bg-[#FFF3EC] border-[#F26522] text-slate-900 font-semibold';
                  }
                  return (
                    <button
                      key={oIdx}
                      type="button"
                      disabled={submitted}
                      onClick={() => setAnswers({ ...answers, [q.id]: oIdx })}
                      className={`w-full text-left px-3.5 py-2.5 rounded-lg border text-sm transition ${style}`}
                    >
                      {opt.text}
                    </button>
                  );
                })}
              </div>

              {submitted && (
                <div className={`mt-3 p-2.5 rounded-lg text-xs font-medium ${isRight ? 'bg-emerald-50 text-emerald-800' : 'bg-amber-50 text-amber-900'}`}>
                  <strong>{isRight ? '✓ Correct: ' : '✕ Explanation: '}</strong>
                  {q.explanation}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {!submitted && (
        <div className="flex items-center justify-between bg-slate-50 border border-slate-200 rounded-xl p-4">
          <span className="text-xs text-slate-600">
            {allAnswered
              ? 'All questions answered. Ready to submit for scoring and xAPI tracking.'
              : `Please answer remaining ${activeQuestions.length - answeredCount} question(s).`}
          </span>
          <button
            type="button"
            disabled={!allAnswered || submitting}
            onClick={handleSubmit}
            className="px-6 py-2.5 rounded-lg bg-[#F26522] hover:bg-[#d95516] disabled:opacity-45 text-white font-bold text-sm"
          >
            {submitting ? 'Grading...' : 'Submit Assessment'}
          </button>
        </div>
      )}
    </div>
  );
};
