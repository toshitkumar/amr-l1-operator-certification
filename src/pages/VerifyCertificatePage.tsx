import React, { useEffect, useState } from 'react';
import { ArrowLeft, CheckCircle2, Download, Search, ShieldCheck, XCircle } from 'lucide-react';
import { api } from '../services/api';

interface VerifyCertificatePageProps {
  initialCode?: string;
  onBack?: () => void;
}

export const VerifyCertificatePage: React.FC<VerifyCertificatePageProps> = ({ initialCode = '', onBack }) => {
  const [code, setCode] = useState(initialCode);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const runVerify = async (lookup: string) => {
    const clean = lookup.trim();
    if (!clean) return;
    setLoading(true);
    setError('');
    setResult(null);
    try {
      const res = await api.verifyCertificate(clean);
      setResult(res);
    } catch (err: any) {
      setError(err?.message || 'Certificate ID not found.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialCode) runVerify(initialCode);
  }, [initialCode]);

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="bg-[#141923] text-white rounded-2xl p-6 border-b-4 border-[#F26522] shadow">
        {onBack && (
          <button type="button" onClick={onBack} className="text-xs text-slate-300 hover:text-white flex items-center gap-1 mb-3">
            <ArrowLeft className="w-3.5 h-3.5" /> Back
          </button>
        )}
        <div className="flex items-center gap-2.5 text-[#F26522] text-xs font-bold uppercase tracking-wider">
          <ShieldCheck className="w-4 h-4" /> Official Credential Registry
        </div>
        <h1 className="text-2xl font-black mt-1">Verify AMR L1 Operator Certificate</h1>
        <p className="text-sm text-slate-300 mt-1">
          Enter any unique Certificate ID (for example <code className="text-[#F26522]">AMR-L1-2026-XXXXXX</code>) to verify credential authenticity and live Valid/Revoked status.
        </p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          runVerify(code);
        }}
        className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col sm:flex-row gap-3"
      >
        <input
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="Enter Certificate ID (e.g. AMR-L1-2026-A1B2C3)"
          className="flex-1 border border-slate-300 rounded-lg px-4 py-2.5 text-sm font-mono uppercase focus:outline-none focus:border-[#F26522]"
        />
        <button
          type="submit"
          disabled={loading}
          className="px-6 py-2.5 rounded-lg bg-[#F26522] hover:bg-[#d95516] text-white font-bold text-sm flex items-center justify-center gap-2"
        >
          <Search className="w-4 h-4" /> {loading ? 'Checking...' : 'Verify Certificate'}
        </button>
      </form>

      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 text-sm font-semibold flex items-center gap-2">
          <XCircle className="w-5 h-5 text-red-600 shrink-0" /> {error}
        </div>
      )}

      {result?.certificate && (
        <div className={`bg-white rounded-2xl border-2 p-6 shadow-md space-y-4 ${result.certificate.status === 'valid' ? 'border-emerald-500' : 'border-red-500'}`}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              {result.certificate.status === 'valid' ? (
                <CheckCircle2 className="w-8 h-8 text-emerald-600" />
              ) : (
                <XCircle className="w-8 h-8 text-red-600" />
              )}
              <div>
                <div className={`font-black text-lg ${result.certificate.status === 'valid' ? 'text-emerald-700' : 'text-red-700'}`}>
                  {result.certificate.status === 'valid' ? 'VALID CERTIFICATE' : 'CERTIFICATE REVOKED'}
                </div>
                <div className="text-xs text-slate-500 font-mono">{result.certificate.certificate_code}</div>
              </div>
            </div>
            <a
              href={`/api/certificates/${encodeURIComponent(result.certificate.certificate_code)}/pdf`}
              download={`${result.certificate.certificate_code}.pdf`}
              className="px-4 py-2 rounded-lg bg-[#141923] text-white text-xs font-bold flex items-center gap-1.5"
            >
              <Download className="w-4 h-4" /> Download PDF
            </a>
          </div>

          {result.certificate.status === 'revoked' && result.certificate.revoke_reason && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800 font-semibold">
              Revocation Reason: {result.certificate.revoke_reason}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm pt-2 border-t border-slate-200">
            <div><span className="text-slate-500">Learner Name:</span> <strong className="text-slate-900">{result.certificate.learner_name}</strong></div>
            <div><span className="text-slate-500">Course:</span> <strong className="text-slate-900">{result.certificate.course_name}</strong></div>
            <div><span className="text-slate-500">Final Assessment Score:</span> <strong className="text-emerald-700">{result.certificate.final_score}%</strong></div>
            <div><span className="text-slate-500">Issued Date:</span> <strong className="text-slate-900">{String(result.certificate.issued_at).slice(0, 10)}</strong></div>
            <div><span className="text-slate-500">Issuing Org:</span> <strong className="text-slate-900">{result.certificate.issuing_organization}</strong></div>
            <div><span className="text-slate-500">Authorized Signatory:</span> <strong className="text-slate-900">{result.signatory_name}</strong></div>
          </div>
        </div>
      )}

      <div className="text-center text-xs text-slate-500 pt-2">
        AMR L1 Operator Certification Platform · <strong className="text-slate-800">Created by Toshit Kumar</strong>
      </div>
    </div>
  );
};
