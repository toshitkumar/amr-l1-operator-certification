import React, { useEffect, useState } from 'react';
import {
  Award,
  Download,
  Plus,
  RefreshCw,
  RotateCcw,
  Save,
  ShieldAlert,
  Trash2,
  Users,
} from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { api } from '../services/api';

export const AdminPage: React.FC = () => {
  const [data, setData] = useState<any>(null);
  const [customQuestions, setCustomQuestions] = useState<any[]>([]);
  const [tab, setTab] = useState<'learners' | 'settings' | 'questions' | 'certificates' | 'audit'>('learners');
  const [msg, setMsg] = useState('');

  // Settings form state
  const [settingsForm, setSettingsForm] = useState<any>({});

  // New question form
  const [newQ, setNewQ] = useState({
    scope: 'module',
    module_id: 1,
    prompt: '',
    opt0: '',
    opt1: '',
    opt2: '',
    opt3: '',
    correct_index: 0,
    explanation: '',
    is_safety_critical: false,
  });

  const load = async () => {
    try {
      const [ov, qs] = await Promise.all([api.getAdminOverview(), api.getCustomQuestions()]);
      setData(ov);
      setSettingsForm(ov.settings);
      setCustomQuestions(qs.questions || []);
    } catch (err: any) {
      setMsg('Error loading admin dashboard: ' + err.message);
    }
  };

  useEffect(() => {
    load();
  }, []);

  if (!data) return <div className="p-8 text-center text-sm text-slate-500">Loading Admin Portal...</div>;

  const saveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.updateAdminSettings(settingsForm);
      setMsg('Course assessment & certificate settings saved successfully.');
      await load();
    } catch (err: any) {
      setMsg('Error: ' + err.message);
    }
  };

  const addQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.createQuestion({
        scope: newQ.scope,
        module_id: newQ.module_id,
        prompt: newQ.prompt,
        options: [newQ.opt0, newQ.opt1, newQ.opt2, newQ.opt3].filter(Boolean),
        correct_index: newQ.correct_index,
        explanation: newQ.explanation,
        is_safety_critical: newQ.is_safety_critical,
      });
      setNewQ({ ...newQ, prompt: '', opt0: '', opt1: '', opt2: '', opt3: '', explanation: '' });
      setMsg('Custom question added to question bank.');
      await load();
    } catch (err: any) {
      setMsg('Error: ' + err.message);
    }
  };

  const toggleCertStatus = async (code: string, current: string) => {
    const next = current === 'valid' ? 'revoked' : 'valid';
    const reason = next === 'revoked' ? 'Revoked by Training Administrator via Admin Portal' : '';
    await api.updateCertificateStatus(code, next, reason);
    setMsg(`Certificate ${code} updated to ${next.toUpperCase()}.`);
    await load();
  };

  const resetAttempts = async (userId: string, name: string) => {
    await api.resetLearnerAttempts(userId);
    setMsg(`Final exam attempts reset for ${name}.`);
    await load();
  };

  return (
    <div className="space-y-6">
      <div className="bg-[#141923] text-white rounded-2xl p-6 border-b-4 border-[#F26522] flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#F26522]">Administrator Control Center</span>
          <h1 className="text-2xl font-black mt-1">AMR L1 Training Analytics &amp; Administration</h1>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => api.exportCsv()}
            className="px-4 py-2 rounded-lg bg-[#F26522] hover:bg-[#d95516] text-xs font-bold flex items-center gap-1.5"
          >
            <Download className="w-4 h-4" /> Export Learner CSV
          </button>
          <button type="button" onClick={load} className="px-3.5 py-2 rounded-lg bg-slate-700 hover:bg-slate-600 text-xs font-bold flex items-center gap-1.5">
            <RefreshCw className="w-3.5 h-3.5" /> Refresh
          </button>
        </div>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        {[
          { k: 'Total Learners', v: data.metrics.totalLearners, icon: Users },
          { k: 'Certified Operators', v: data.metrics.certifiedCount, icon: Award },
          { k: 'Avg Completion', v: `${data.metrics.avgCompletion}%`, icon: RefreshCw },
          { k: 'Needs Attention / Failed', v: data.metrics.failedLearnersCount, icon: ShieldAlert },
          { k: 'xAPI Statements', v: data.xapiStats.stored_local + data.xapiStats.sent + data.xapiStats.failed, icon: RefreshCw },
        ].map((m) => (
          <div key={m.k} className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
            <div className="text-[11px] font-bold uppercase text-slate-500">{m.k}</div>
            <div className="text-2xl font-black text-slate-900 mt-1">{m.v}</div>
          </div>
        ))}
      </div>

      {msg && <div className="p-3 rounded-lg bg-blue-50 border border-blue-200 text-blue-900 text-xs font-semibold">{msg}</div>}

      {/* Module Analytics Chart */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
        <h2 className="font-bold text-sm text-slate-900 mb-3">Module-Wise Average Assessment Scores (%)</h2>
        <div className="h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data.moduleStats}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
              <XAxis dataKey="module" tick={{ fontSize: 12 }} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="avgQuizScore" name="Avg Quiz Score %" fill="#F26522" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Admin Tabs */}
      <div className="flex flex-wrap gap-2 bg-white p-2 rounded-xl border border-slate-200">
        {[
          { id: 'learners', label: `Learner Progress (${data.learners.length})` },
          { id: 'certificates', label: `Certificates (${data.certificates.length})` },
          { id: 'settings', label: 'Course & Assessment Config' },
          { id: 'questions', label: `Question Bank (+${customQuestions.length})` },
          { id: 'audit', label: 'Security Audit Logs' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id as any)}
            className={`px-4 py-2 rounded-lg text-xs font-bold ${tab === t.id ? 'bg-[#141923] text-white' : 'bg-slate-50 text-slate-700'}`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'learners' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-2 pr-3">Operator</th>
                <th className="py-2 pr-3">Completion</th>
                <th className="py-2 pr-3">Practicals</th>
                <th className="py-2 pr-3">Safety Gate</th>
                <th className="py-2 pr-3">Final Exam</th>
                <th className="py-2 pr-3">Certificate</th>
                <th className="py-2">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.learners.map((l: any) => (
                <tr key={l.id}>
                  <td className="py-2.5 pr-3">
                    <div className="font-bold text-slate-900">{l.full_name}</div>
                    <div className="text-[11px] text-slate-500">{l.email} · {l.employee_id}</div>
                  </td>
                  <td className="py-2.5 pr-3 font-bold">{l.overallPercent}% ({l.completedModules}/10)</td>
                  <td className="py-2.5 pr-3">{l.practicalCompleted}/10</td>
                  <td className="py-2.5 pr-3">
                    <span className={`px-2 py-0.5 rounded-full font-bold ${l.safetyGatePassed ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-700'}`}>
                      {l.safetyGatePassed ? 'PASS' : 'PENDING'}
                    </span>
                  </td>
                  <td className="py-2.5 pr-3">
                    {l.finalBestScore}% ({l.finalAttemptsUsed} att.)
                  </td>
                  <td className="py-2.5 pr-3 font-mono">{l.certificate?.certificate_code || '—'}</td>
                  <td className="py-2.5">
                    <button
                      type="button"
                      onClick={() => resetAttempts(l.id, l.full_name)}
                      className="px-2.5 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold flex items-center gap-1"
                    >
                      <RotateCcw className="w-3 h-3" /> Reset Exam
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'certificates' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-2 pr-3">Certificate ID</th>
                <th className="py-2 pr-3">Learner</th>
                <th className="py-2 pr-3">Score</th>
                <th className="py-2 pr-3">Issued</th>
                <th className="py-2 pr-3">Status</th>
                <th className="py-2">Manage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.certificates.length === 0 ? (
                <tr><td colSpan={6} className="py-6 text-center text-slate-500">No certificates issued yet.</td></tr>
              ) : (
                data.certificates.map((c: any) => (
                  <tr key={c.id}>
                    <td className="py-2.5 pr-3 font-mono font-bold">{c.certificate_code}</td>
                    <td className="py-2.5 pr-3 font-semibold">{c.learner_name}</td>
                    <td className="py-2.5 pr-3">{c.final_score}%</td>
                    <td className="py-2.5 pr-3">{String(c.issued_at).slice(0, 10)}</td>
                    <td className="py-2.5 pr-3">
                      <span className={`px-2 py-0.5 rounded-full font-bold ${c.status === 'valid' ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-700'}`}>
                        {c.status.toUpperCase()}
                      </span>
                    </td>
                    <td className="py-2.5">
                      <button
                        type="button"
                        onClick={() => toggleCertStatus(c.certificate_code, c.status)}
                        className={`px-3 py-1 rounded text-white font-bold ${c.status === 'valid' ? 'bg-red-600 hover:bg-red-700' : 'bg-emerald-600 hover:bg-emerald-700'}`}
                      >
                        {c.status === 'valid' ? 'Revoke' : 'Restore'}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'settings' && (
        <form onSubmit={saveSettings} className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Module Quiz Pass Threshold (%)</label>
              <input
                type="number"
                min={50}
                max={100}
                value={settingsForm.module_pass_threshold || 80}
                onChange={(e) => setSettingsForm({ ...settingsForm, module_pass_threshold: Number(e.target.value) })}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Final Exam Pass Threshold (%)</label>
              <input
                type="number"
                min={50}
                max={100}
                value={settingsForm.final_exam_pass_threshold || 80}
                onChange={(e) => setSettingsForm({ ...settingsForm, final_exam_pass_threshold: Number(e.target.value) })}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Max Final Exam Attempts</label>
              <input
                type="number"
                min={1}
                max={10}
                value={settingsForm.final_exam_max_attempts || 3}
                onChange={(e) => setSettingsForm({ ...settingsForm, final_exam_max_attempts: Number(e.target.value) })}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
              />
            </div>
            <div className="md:col-span-3">
              <label className="block text-xs font-bold text-slate-700 mb-1">Issuing Organization (Certificate Header)</label>
              <input
                value={settingsForm.issuing_organization || ''}
                onChange={(e) => setSettingsForm({ ...settingsForm, issuing_organization: e.target.value })}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Authorized Signatory Name</label>
              <input
                value={settingsForm.signatory_name || ''}
                onChange={(e) => setSettingsForm({ ...settingsForm, signatory_name: e.target.value })}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Authorized Signatory Title</label>
              <input
                value={settingsForm.signatory_title || ''}
                onChange={(e) => setSettingsForm({ ...settingsForm, signatory_title: e.target.value })}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
              />
            </div>
          </div>
          <button type="submit" className="px-5 py-2.5 rounded-lg bg-[#F26522] hover:bg-[#d95516] text-white text-xs font-bold flex items-center gap-1.5">
            <Save className="w-4 h-4" /> Save Assessment &amp; Certificate Policy
          </button>
        </form>
      )}

      {tab === 'questions' && (
        <div className="space-y-4">
          <form onSubmit={addQuestion} className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-3">
            <h3 className="font-bold text-sm text-slate-900">Add Custom Question to Question Bank</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <select value={newQ.scope} onChange={(e) => setNewQ({ ...newQ, scope: e.target.value })} className="border border-slate-300 rounded-lg px-3 py-2 text-xs bg-white">
                <option value="module">Module Assessment</option>
                <option value="final">Final Exam Pool</option>
              </select>
              {newQ.scope === 'module' && (
                <select value={newQ.module_id} onChange={(e) => setNewQ({ ...newQ, module_id: Number(e.target.value) })} className="border border-slate-300 rounded-lg px-3 py-2 text-xs bg-white">
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((m) => (
                    <option key={m} value={m}>Module {String(m).padStart(2, '0')}</option>
                  ))}
                </select>
              )}
              <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                <input type="checkbox" checked={newQ.is_safety_critical} onChange={(e) => setNewQ({ ...newQ, is_safety_critical: e.target.checked })} className="accent-red-600" />
                Safety-Critical Question
              </label>
            </div>
            <input required value={newQ.prompt} onChange={(e) => setNewQ({ ...newQ, prompt: e.target.value })} placeholder="Question prompt..." className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input required value={newQ.opt0} onChange={(e) => setNewQ({ ...newQ, opt0: e.target.value })} placeholder="Option A (Index 0)" className="border border-slate-300 rounded-lg px-3 py-2 text-xs" />
              <input required value={newQ.opt1} onChange={(e) => setNewQ({ ...newQ, opt1: e.target.value })} placeholder="Option B (Index 1)" className="border border-slate-300 rounded-lg px-3 py-2 text-xs" />
              <input value={newQ.opt2} onChange={(e) => setNewQ({ ...newQ, opt2: e.target.value })} placeholder="Option C (Index 2)" className="border border-slate-300 rounded-lg px-3 py-2 text-xs" />
              <input value={newQ.opt3} onChange={(e) => setNewQ({ ...newQ, opt3: e.target.value })} placeholder="Option D (Index 3)" className="border border-slate-300 rounded-lg px-3 py-2 text-xs" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <select value={newQ.correct_index} onChange={(e) => setNewQ({ ...newQ, correct_index: Number(e.target.value) })} className="border border-slate-300 rounded-lg px-3 py-2 text-xs bg-white">
                <option value={0}>Correct: Option A</option>
                <option value={1}>Correct: Option B</option>
                <option value={2}>Correct: Option C</option>
                <option value={3}>Correct: Option D</option>
              </select>
              <input value={newQ.explanation} onChange={(e) => setNewQ({ ...newQ, explanation: e.target.value })} placeholder="Explanation shown after answer..." className="sm:col-span-2 border border-slate-300 rounded-lg px-3 py-2 text-xs" />
            </div>
            <button type="submit" className="px-4 py-2 rounded-lg bg-[#F26522] text-white text-xs font-bold flex items-center gap-1.5">
              <Plus className="w-4 h-4" /> Add Question
            </button>
          </form>

          {customQuestions.length > 0 && (
            <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-2">
              {customQuestions.map((q) => (
                <div key={q.id} className="flex items-center justify-between gap-3 p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs">
                  <div>
                    <span className="font-bold text-[#F26522] mr-2">[{q.scope === 'final' ? 'FINAL' : `MOD-${q.module_id}`}]</span>
                    <span className="font-semibold text-slate-900">{q.prompt}</span>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      await api.deleteQuestion(q.id);
                      await load();
                    }}
                    className="p-1.5 rounded bg-red-50 text-red-700 hover:bg-red-100"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'audit' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-2 pr-3">UTC Time</th>
                <th className="py-2 pr-3">Action</th>
                <th className="py-2 pr-3">Target</th>
                <th className="py-2">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.auditLogs.map((a: any) => (
                <tr key={a.id}>
                  <td className="py-2 pr-3 font-mono text-slate-500">{String(a.created_at).slice(0, 19).replace('T', ' ')}</td>
                  <td className="py-2 pr-3 font-bold text-slate-900">{a.action}</td>
                  <td className="py-2 pr-3">{a.target_type} {a.target_id}</td>
                  <td className="py-2 font-mono text-slate-600">{a.details_json}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
