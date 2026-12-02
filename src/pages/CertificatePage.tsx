import React, { useState } from 'react';
import { Award, CheckCircle2, Download, Printer, ShieldAlert, ShieldCheck } from 'lucide-react';
import { api, isStaticHostMode } from '../services/api';
import type { NavView } from '../components/Layout';
import type { LearnerSummary } from '../types';

interface CertificatePageProps {
  summary: LearnerSummary;
  onRefresh: () => Promise<void>;
  onNavigate: (v: NavView) => void;
}

export const CertificatePage: React.FC<CertificatePageProps> = ({ summary, onRefresh, onNavigate }) => {
  const [issuing, setIssuing] = useState(false);
  const [error, setError] = useState('');

  const cert = summary.certificate;
  const baseUrl = window.location.href.split('?')[0].replace(/\/$/, '');
  const verifyUrl = cert ? `${baseUrl}/?verify=${encodeURIComponent(cert.certificate_code)}` : '';

  const issueNow = async () => {
    setIssuing(true);
    setError('');
    try {
      await api.issueCertificate();
      await onRefresh();
    } catch (err: any) {
      setError(err?.message || 'Unable to issue certificate.');
    } finally {
      setIssuing(false);
    }
  };

  if (!cert) {
    return (
      <div className="space-y-6">
        <div className="bg-[#141923] text-white rounded-2xl p-6 border-b-4 border-[#F26522]">
          <span className="text-xs font-bold uppercase text-[#F26522]">Digital Credential</span>
          <h1 className="text-2xl font-black mt-1">AMR L1 Operator Certification</h1>
          <p className="text-sm text-slate-300 mt-1">
            Certificates are issued automatically only after all modules, mandatory safety checkpoints, practical tasks, and the Final Exam are passed.
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
          <h2 className="font-bold text-slate-900">Eligibility Checklist</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              { label: `All 10 Modules Completed (${summary.completedModules}/10)`, ok: summary.completedModules === 10 },
              { label: 'Module 03 Mandatory Safety Checkpoint', ok: summary.safetyCheckpointPassed },
              { label: `All 10 Practical Tasks & Safety Gate (${summary.practical.completedCount}/10)`, ok: summary.practical.allPassed && summary.practical.safetyGatePassed },
              { label: `Final Certification Exam ≥ ${summary.finalExam.passThreshold}% (Best: ${summary.finalExam.bestScore}%)`, ok: summary.finalExam.passed },
            ].map((req) => (
              <div key={req.label} className={`p-3.5 rounded-xl border flex items-center gap-2.5 text-sm font-semibold ${req.ok ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-slate-50 border-slate-200 text-slate-700'}`}>
                {req.ok ? <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" /> : <ShieldAlert className="w-5 h-5 text-[#F26522] shrink-0" />}
                <span>{req.label}</span>
              </div>
            ))}
          </div>

          {error && <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm font-semibold">{error}</div>}

          <div className="pt-2 flex flex-wrap gap-3">
            <button
              type="button"
              disabled={!summary.eligibleForCertificate || issuing}
              onClick={issueNow}
              className="px-6 py-3 rounded-xl bg-[#F26522] hover:bg-[#d95516] disabled:opacity-45 text-white font-bold text-sm flex items-center gap-2"
            >
              <Award className="w-4 h-4" />
              {issuing ? 'Generating Official Certificate...' : 'Generate Official AMR L1 Certificate'}
            </button>
            {!summary.eligibleForCertificate && (
              <button
                type="button"
                onClick={() => onNavigate({ page: 'final-exam' })}
                className="px-5 py-3 rounded-xl bg-[#141923] text-white font-bold text-sm"
              >
                Go to Practical &amp; Final Exam →
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 no-print">
        <div>
          <h1 className="text-xl font-black text-slate-900">Your Official AMR L1 Certificate</h1>
          <p className="text-xs text-slate-500">Certificate ID: <strong>{cert.certificate_code}</strong> · Status: <strong className={cert.status === 'valid' ? 'text-emerald-700' : 'text-red-600'}>{cert.status.toUpperCase()}</strong></p>
        </div>
        <div className="flex flex-wrap gap-2">
          {isStaticHostMode() ? (
            <button
              type="button"
              onClick={() => window.print()}
              className="px-4 py-2.5 rounded-lg bg-[#F26522] hover:bg-[#d95516] text-white text-xs font-bold flex items-center gap-1.5 shadow"
            >
              <Download className="w-4 h-4" /> Save / Download A4 PDF
            </button>
          ) : (
            <a
              href={`/api/certificates/${encodeURIComponent(cert.certificate_code)}/pdf`}
              download={`${cert.certificate_code}.pdf`}
              className="px-4 py-2.5 rounded-lg bg-[#F26522] hover:bg-[#d95516] text-white text-xs font-bold flex items-center gap-1.5 shadow"
            >
              <Download className="w-4 h-4" /> Download Official A4 PDF (with QR)
            </a>
          )}
          <button
            type="button"
            onClick={() => window.print()}
            className="px-4 py-2.5 rounded-lg bg-[#141923] hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-1.5"
          >
            <Printer className="w-4 h-4" /> Print A4 Landscape
          </button>
          <button
            type="button"
            onClick={() => onNavigate({ page: 'verify', code: cert.certificate_code })}
            className="px-4 py-2.5 rounded-lg bg-white border border-slate-300 text-slate-800 text-xs font-bold flex items-center gap-1.5"
          >
            <ShieldCheck className="w-4 h-4 text-emerald-600" /> Open Verification Page
          </button>
        </div>
      </div>

      {/* Print-Friendly A4 Landscape Certificate Card */}
      <div className="print-certificate bg-white border-4 border-[#141923] rounded-2xl overflow-hidden shadow-xl max-w-5xl mx-auto">
        <div className="bg-[#141923] text-white px-8 py-6 border-b-4 border-[#F26522] flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#F26522]">
              Industrial Robotics &amp; Warehouse Automation
            </div>
            <div className="text-xl font-black mt-0.5">{cert.issuing_organization}</div>
          </div>
          <span
            className={`px-4 py-1.5 rounded-full text-xs font-extrabold uppercase tracking-wider ${
              cert.status === 'valid' ? 'bg-emerald-600 text-white' : 'bg-red-600 text-white'
            }`}
          >
            {cert.status === 'valid' ? '✓ VERIFIED CREDENTIAL' : '✕ REVOKED'}
          </span>
        </div>

        <div className="p-8 sm:p-12 text-center space-y-6 bg-gradient-to-b from-white to-slate-50">
          <div>
            <div className="text-xs font-extrabold uppercase tracking-[0.22em] text-[#F26522]">
              Certificate of Industrial Competency
            </div>
            <h2 className="text-3xl sm:text-4xl font-black text-[#141923] mt-2 tracking-tight">
              AMR L1 OPERATOR CERTIFICATION
            </h2>
            <p className="text-sm text-slate-600 mt-3 max-w-2xl mx-auto">
              This certifies that the operator named below has successfully completed all 10 learning modules, mandatory industrial safety checkpoints, 10 practical competency tasks, and the 30-question Final Certification Examination.
            </p>
          </div>

          <div className="py-2">
            <div className="text-3xl sm:text-4xl font-black text-[#141923]">{cert.learner_name}</div>
            <div className="w-64 h-1 bg-[#F26522] mx-auto mt-3 rounded-full" />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-100 border border-slate-200 rounded-xl p-4 text-center">
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Certificate ID</div>
              <div className="text-sm font-black text-slate-900 mt-1 font-mono">{cert.certificate_code}</div>
            </div>
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Completion Date</div>
              <div className="text-sm font-black text-slate-900 mt-1">{String(cert.issued_at).slice(0, 10)}</div>
            </div>
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Assessment Score</div>
              <div className="text-sm font-black text-emerald-700 mt-1">{Number(cert.final_score).toFixed(1)}% (PASS)</div>
            </div>
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Training Duration</div>
              <div className="text-sm font-black text-slate-900 mt-1">{cert.training_minutes} mins</div>
            </div>
          </div>

          <div className="pt-6 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-6 text-left">
            <div>
              <div className="font-serif italic font-bold text-lg text-[#141923] border-b border-slate-400 pb-1 pr-8">
                {summary.settings.signatory_name}
              </div>
              <div className="text-xs font-bold text-slate-700 mt-1">{summary.settings.signatory_title}</div>
              <div className="text-[11px] text-slate-500">AMR L1 Safety &amp; Operations Program</div>
            </div>

            <div className="text-center sm:text-right">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Verification Portal URL</div>
              <div className="text-xs font-mono text-blue-700 break-all mt-0.5">{verifyUrl}</div>
              <div className="text-[11px] text-slate-500 mt-1">
                Download the official PDF above for the embedded scannable QR code.
              </div>
            </div>
          </div>
          <div className="pt-3 border-t border-slate-200/70 text-[11px] font-semibold text-slate-500">
            Platform Created by <span className="text-[#141923] font-bold">Toshit Kumar</span>
          </div>
        </div>
      </div>
    </div>
  );
};
