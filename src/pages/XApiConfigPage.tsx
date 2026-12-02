import React, { useEffect, useState } from 'react';
import { CheckCircle2, Copy, Radio, RefreshCw, Save, Send, Shield, XCircle } from 'lucide-react';
import { api } from '../services/api';
import type { User } from '../types';

interface XApiConfigPageProps {
  user: User;
  onModeChanged: (mode: string) => void;
}

export const XApiConfigPage: React.FC<XApiConfigPageProps> = ({ user, onModeChanged }) => {
  const [cfg, setCfg] = useState<any>({
    mode: 'standalone',
    lrs_endpoint: '',
    auth_method: 'basic',
    auth_username: '',
    auth_secret: '',
    course_activity_id: 'https://training.greyorange-amr.local/courses/amr-l1-operator-certification',
    xapi_version: '1.0.3',
    batch_enabled: true,
    has_secret: false,
  });
  const [stats, setStats] = useState({ stored_local: 0, sent: 0, queued: 0, failed: 0 });
  const [logs, setLogs] = useState<any[]>([]);
  const [sample, setSample] = useState<any>(null);
  const [statusMsg, setStatusMsg] = useState('');
  const [testResult, setTestResult] = useState<{ ok: boolean; message: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const loadAll = async () => {
    try {
      const [c, l, s] = await Promise.all([api.getXapiConfig(), api.getXapiLogs(30), api.getXapiSample()]);
      setCfg((prev: any) => ({ ...prev, ...c.config, auth_secret: '' }));
      setStats(c.stats);
      setLogs(l.logs || []);
      setSample(s);
      onModeChanged(c.config.mode);
    } catch {}
  };

  useEffect(() => {
    loadAll();
  }, []);

  const saveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setStatusMsg('');
    try {
      const payload: any = {
        mode: cfg.mode,
        lrs_endpoint: cfg.lrs_endpoint,
        auth_method: cfg.auth_method,
        auth_username: cfg.auth_username,
        course_activity_id: cfg.course_activity_id,
        xapi_version: cfg.xapi_version,
        batch_enabled: cfg.batch_enabled,
      };
      if (cfg.auth_secret) payload.auth_secret = cfg.auth_secret;
      const res = await api.saveXapiConfig(payload);
      onModeChanged(res.config.mode);
      setStatusMsg('xAPI 1.0.3 configuration saved securely (credentials encrypted server-side).');
      await loadAll();
    } catch (err: any) {
      setStatusMsg('Error: ' + err.message);
    } finally {
      setBusy(false);
    }
  };

  const runTest = async () => {
    setBusy(true);
    setTestResult(null);
    try {
      const res = await api.testLrsConnection({
        lrs_endpoint: cfg.lrs_endpoint,
        auth_method: cfg.auth_method,
        auth_username: cfg.auth_username,
        auth_secret: cfg.auth_secret || undefined,
        xapi_version: cfg.xapi_version,
      });
      setTestResult(res);
    } catch (err: any) {
      setTestResult({ ok: false, message: err.message });
    } finally {
      setBusy(false);
    }
  };

  const retryQueue = async () => {
    setBusy(true);
    try {
      const res = await api.retryXapiQueue();
      setStatusMsg(`Retry batch finished: ${res.succeeded} sent, ${res.failed} failed (${res.message || ''}).`);
      await loadAll();
    } catch (err: any) {
      setStatusMsg('Retry error: ' + err.message);
    } finally {
      setBusy(false);
    }
  };

  const sendTestStatement = async () => {
    setBusy(true);
    try {
      const res: any = await api.sendXapiStatement({
        verbKey: 'progressed',
        objectId: 'xapi-diagnostic-ping',
        objectName: 'xAPI 1.0.3 Connectivity Check',
        objectDescription: 'Manual verification statement triggered from xAPI Console',
        result: { completion: true, durationSeconds: 2 },
      });
      setStatusMsg(`Statement ${res.statement.id} recorded (status: ${res.delivery_status}).`);
      await loadAll();
    } catch (err: any) {
      setStatusMsg('Error: ' + err.message);
    } finally {
      setBusy(false);
    }
  };

  const sampleLaunchUrl = `${window.location.origin}/?endpoint=${encodeURIComponent(cfg.lrs_endpoint || 'https://lrs.example.com/xapi')}&registration=${user.registration_uuid}&activity_id=${encodeURIComponent(cfg.course_activity_id)}&actor=${encodeURIComponent(JSON.stringify({ name: [user.full_name], mbox: [`mailto:${user.email}`] }))}`;

  return (
    <div className="space-y-6">
      <div className="bg-[#141923] text-white rounded-2xl p-6 border-b-4 border-[#F26522] shadow flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#F26522] flex items-center gap-1.5">
            <Radio className="w-4 h-4" /> xAPI 1.0.3 / Tin Can Interoperability Layer
          </span>
          <h1 className="text-2xl font-black mt-1">xAPI &amp; External LMS Integration Console</h1>
          <p className="text-xs text-slate-300 mt-1">
            Operates in <strong>Mode A (Standalone)</strong> or <strong>Mode B (External LMS/LRS)</strong> using a secure backend proxy. LRS secrets are encrypted server-side and never exposed in browser storage.
          </p>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={sendTestStatement} disabled={busy} className="px-4 py-2 rounded-lg bg-[#F26522] hover:bg-[#d95516] text-xs font-bold flex items-center gap-1.5">
            <Send className="w-3.5 h-3.5" /> Emit Live xAPI Ping
          </button>
          {user.role === 'admin' && (
            <button type="button" onClick={retryQueue} disabled={busy} className="px-4 py-2 rounded-lg bg-slate-700 hover:bg-slate-600 text-xs font-bold flex items-center gap-1.5">
              <RefreshCw className="w-3.5 h-3.5" /> Retry Failed Queue ({stats.failed + stats.queued})
            </button>
          )}
        </div>
      </div>

      {/* Telemetry Counters */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { k: 'Local Standalone Stored', v: stats.stored_local, cls: 'text-slate-900' },
          { k: 'Sent to External LRS', v: stats.sent, cls: 'text-emerald-700' },
          { k: 'Queued for Batch', v: stats.queued, cls: 'text-blue-700' },
          { k: 'Failed (Retry Queue)', v: stats.failed, cls: 'text-red-700' },
        ].map((s) => (
          <div key={s.k} className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
            <div className="text-[11px] font-bold uppercase text-slate-500">{s.k}</div>
            <div className={`text-2xl font-black mt-1 ${s.cls}`}>{s.v}</div>
          </div>
        ))}
      </div>

      {statusMsg && <div className="p-3.5 rounded-xl bg-blue-50 border border-blue-200 text-blue-900 text-xs font-semibold">{statusMsg}</div>}

      {/* Configuration Form */}
      <form onSubmit={saveConfig} className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-bold text-slate-900 text-base flex items-center gap-2">
            <Shield className="w-4 h-4 text-[#F26522]" /> LRS Endpoint &amp; Runtime Mode Configuration
          </h2>
          {user.role !== 'admin' && <span className="text-xs text-amber-700 font-semibold">Read-only (Sign in as Admin to edit LRS settings)</span>}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Operating Mode</label>
            <select
              disabled={user.role !== 'admin'}
              value={cfg.mode}
              onChange={(e) => setCfg({ ...cfg, mode: e.target.value })}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white"
            >
              <option value="standalone">MODE A – Standalone (Local SQLite/PG Storage)</option>
              <option value="lms">MODE B – External LMS / LRS Forwarding (Proxy)</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">xAPI Specification Version</label>
            <input disabled value={cfg.xapi_version} className="w-full border border-slate-200 bg-slate-50 rounded-lg px-3 py-2 text-sm" />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-bold text-slate-700 mb-1">LRS Endpoint URL (e.g. https://cloud.scorm.com/lrs/YOUR-KEY/sandbox/xapi)</label>
            <input
              disabled={user.role !== 'admin'}
              value={cfg.lrs_endpoint}
              onChange={(e) => setCfg({ ...cfg, lrs_endpoint: e.target.value })}
              placeholder="https://your-lrs.example.com/xapi"
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Authentication Method</label>
            <select
              disabled={user.role !== 'admin'}
              value={cfg.auth_method}
              onChange={(e) => setCfg({ ...cfg, auth_method: e.target.value })}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white"
            >
              <option value="basic">HTTP Basic Auth (Key / Secret)</option>
              <option value="bearer">OAuth / Bearer Token</option>
              <option value="none">None (Local Test LRS)</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Username / API Key</label>
            <input
              disabled={user.role !== 'admin'}
              value={cfg.auth_username}
              onChange={(e) => setCfg({ ...cfg, auth_username: e.target.value })}
              placeholder="LRS Key / Username"
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Password / Secret {cfg.has_secret && <span className="text-emerald-700">(Encrypted secret stored ✓)</span>}
            </label>
            <input
              type="password"
              disabled={user.role !== 'admin'}
              value={cfg.auth_secret}
              onChange={(e) => setCfg({ ...cfg, auth_secret: e.target.value })}
              placeholder="Leave blank to keep stored encrypted secret"
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Course Activity IRI</label>
            <input
              disabled={user.role !== 'admin'}
              value={cfg.course_activity_id}
              onChange={(e) => setCfg({ ...cfg, course_activity_id: e.target.value })}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm font-mono"
            />
          </div>
        </div>

        <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-xs text-slate-700 space-y-1">
          <div><strong>Current Actor:</strong> {user.full_name} (<code>mailto:{user.email}</code>)</div>
          <div><strong>Active Registration UUID:</strong> <code>{user.registration_uuid}</code></div>
          <div className="flex items-center justify-between gap-2 pt-1">
            <span className="truncate"><strong>Sample LMS Launch URL:</strong> <code>{sampleLaunchUrl}</code></span>
            <button
              type="button"
              onClick={() => navigator.clipboard?.writeText(sampleLaunchUrl)}
              className="px-2.5 py-1 rounded bg-white border border-slate-300 font-bold shrink-0 flex items-center gap-1"
            >
              <Copy className="w-3 h-3" /> Copy
            </button>
          </div>
        </div>

        {user.role === 'admin' && (
          <div className="flex flex-wrap gap-3">
            <button type="submit" disabled={busy} className="px-5 py-2.5 rounded-lg bg-[#F26522] hover:bg-[#d95516] text-white text-xs font-bold flex items-center gap-1.5">
              <Save className="w-4 h-4" /> Save Configuration
            </button>
            <button type="button" onClick={runTest} disabled={busy} className="px-5 py-2.5 rounded-lg bg-[#141923] hover:bg-slate-800 text-white text-xs font-bold">
              Test LRS Connection
            </button>
          </div>
        )}

        {testResult && (
          <div className={`p-3 rounded-lg text-xs font-semibold flex items-center gap-2 ${testResult.ok ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-red-50 text-red-800 border border-red-200'}`}>
            {testResult.ok ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
            {testResult.message}
          </div>
        )}
      </form>

      {/* Recent xAPI Statements Log */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-3">
        <h3 className="font-bold text-slate-900 text-sm">Recent xAPI 1.0.3 Statement Audit Log ({logs.length})</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-2 pr-3">Timestamp (UTC)</th>
                <th className="py-2 pr-3">Verb</th>
                <th className="py-2 pr-3">Activity Object IRI</th>
                <th className="py-2 pr-3">Delivery</th>
                <th className="py-2">Statement UUID</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {logs.map((l) => (
                <tr key={l.id}>
                  <td className="py-2 pr-3 font-mono text-slate-500">{String(l.created_at).slice(0, 19).replace('T', ' ')}</td>
                  <td className="py-2 pr-3 font-bold text-[#F26522]">{l.verb_display}</td>
                  <td className="py-2 pr-3 font-mono text-slate-700 truncate max-w-xs">{l.object_id}</td>
                  <td className="py-2 pr-3">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${l.delivery_status === 'sent' ? 'bg-emerald-100 text-emerald-800' : l.delivery_status === 'failed' ? 'bg-red-100 text-red-800' : 'bg-slate-100 text-slate-700'}`}>
                      {l.delivery_status}
                    </span>
                  </td>
                  <td className="py-2 font-mono text-[10px] text-slate-500">{l.id}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Validated Sample JSON */}
      {sample?.sample && (
        <div className="bg-[#141923] text-slate-100 rounded-2xl p-5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#F26522] uppercase">Validated xAPI 1.0.3 Statement Payload Preview</span>
            <span className="text-xs font-bold text-emerald-400">Schema Valid: {sample.validation.valid ? 'YES ✓' : 'NO'}</span>
          </div>
          <pre className="text-[11px] overflow-x-auto bg-[#0B0F17] p-4 rounded-xl border border-slate-800 text-emerald-300">
            {JSON.stringify(sample.sample, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
};
