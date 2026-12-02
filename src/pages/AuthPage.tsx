import React, { useState } from 'react';
import { Award, Lock, ShieldCheck, UserPlus } from 'lucide-react';
import { api, setStoredToken } from '../services/api';
import type { User } from '../types';

interface AuthPageProps {
  onLogin: (user: User) => void;
  onOpenVerify: () => void;
}

export const AuthPage: React.FC<AuthPageProps> = ({ onLogin, onOpenVerify }) => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('operator@amrl1.local');
  const [password, setPassword] = useState('Operator@123');
  const [employeeId, setEmployeeId] = useState('');
  const [siteName, setSiteName] = useState('Fulfillment Center 01');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res =
        mode === 'login'
          ? await api.login(email, password)
          : await api.register({ full_name: fullName, email, password, employee_id: employeeId, site_name: siteName });
      setStoredToken(res.token);
      onLogin(res.user);
    } catch (err: any) {
      setError(err?.message || 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  const quickFill = (role: 'learner' | 'admin') => {
    setMode('login');
    if (role === 'admin') {
      setEmail('admin@amrl1.local');
      setPassword('Admin@123');
    } else {
      setEmail('operator@amrl1.local');
      setPassword('Operator@123');
    }
  };

  return (
    <div className="min-h-screen bg-[#141923] flex flex-col lg:flex-row">
      {/* Left Enterprise Brand Panel */}
      <div className="lg:w-1/2 p-8 sm:p-12 lg:p-16 flex flex-col justify-between text-white border-b lg:border-b-0 lg:border-r border-slate-800">
        <div>
          <div className="inline-flex items-center gap-3 mb-8">
            <div className="w-11 h-11 rounded-xl bg-[#F26522] flex items-center justify-center font-black text-white text-base shadow-lg">
              AMR
            </div>
            <div>
              <div className="font-black text-lg tracking-wide">
                AMR L1 <span className="text-[#F26522]">ACADEMY</span>
              </div>
              <div className="text-xs text-slate-400">Industrial Robotics &amp; Warehouse Automation</div>
            </div>
          </div>

          <div className="inline-block text-xs font-bold uppercase tracking-widest text-[#F26522] bg-[#F26522]/10 border border-[#F26522]/30 px-3 py-1 rounded-full mb-4">
            Interactive E-Learning · xAPI 1.0.3 Interoperable
          </div>

          <h1 className="text-3xl sm:text-4xl font-black leading-tight tracking-tight">
            AMR L1 Operator <span className="text-[#F26522]">Certification</span> Platform
          </h1>
          <p className="text-slate-300 mt-4 text-sm sm:text-base leading-relaxed max-w-xl">
            Complete hands-on industrial training in simple English — featuring 10 interactive modules, GreyOrange Ranger™ AMR overview video, virtual safety &amp; fleet simulations, mandatory practical safety gates, and verifiable A4 PDF certification.
          </p>

          <div className="grid grid-cols-2 gap-3 mt-8 max-w-lg">
            {[
              ['10 Modules', 'Illustrated & Interactive'],
              ['30-Q Final Exam', 'Randomized + Attempt History'],
              ['Safety Gate', 'Mandatory Practical Checks'],
              ['xAPI 1.0.3', 'Standalone & External LMS/LRS'],
            ].map(([k, v]) => (
              <div key={k} className="bg-[#1C2434] border border-slate-700/80 rounded-xl p-3.5">
                <div className="font-bold text-[#F26522] text-sm">{k}</div>
                <div className="text-xs text-slate-300 mt-0.5">{v}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-400">
          <span>
            Created by <strong className="text-[#F26522]">Toshit Kumar</strong> · Industrial Robotics L1
          </span>
          <button type="button" onClick={onOpenVerify} className="text-[#F26522] hover:underline font-semibold flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4" /> Public Certificate Verification Portal →
          </button>
        </div>
      </div>

      {/* Right Login/Register Card */}
      <div className="lg:w-1/2 p-6 sm:p-12 flex items-center justify-center bg-[#F4F6F9]">
        <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-lg p-7">
          <div className="flex gap-2 mb-6 bg-slate-100 p-1 rounded-xl">
            <button
              type="button"
              onClick={() => setMode('login')}
              className={`flex-1 py-2 rounded-lg text-sm font-bold transition ${
                mode === 'login' ? 'bg-[#141923] text-white' : 'text-slate-600'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => setMode('register')}
              className={`flex-1 py-2 rounded-lg text-sm font-bold transition ${
                mode === 'register' ? 'bg-[#141923] text-white' : 'text-slate-600'
              }`}
            >
              New Operator Signup
            </button>
          </div>

          <form onSubmit={submit} className="space-y-4">
            {mode === 'register' && (
              <>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Full Name (Appears on Certificate)</label>
                  <input
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Toshit Kumar"
                    className="w-full border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#F26522]"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Employee ID</label>
                    <input
                      value={employeeId}
                      onChange={(e) => setEmployeeId(e.target.value)}
                      placeholder="OPR-2041"
                      className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#F26522]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Warehouse Site</label>
                    <input
                      value={siteName}
                      onChange={(e) => setSiteName(e.target.value)}
                      className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#F26522]"
                    />
                  </div>
                </div>
              </>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Work Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#F26522]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#F26522]"
              />
            </div>

            {error && <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">{error}</div>}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-lg bg-[#F26522] hover:bg-[#d95516] text-white font-bold text-sm flex items-center justify-center gap-2 shadow"
            >
              {mode === 'login' ? <Lock className="w-4 h-4" /> : <UserPlus className="w-4 h-4" />}
              {loading ? 'Please wait...' : mode === 'login' ? 'Sign In to Training Platform' : 'Create Operator Account'}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-slate-200">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2">
              Quick Demo Credentials (Standalone Mode)
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => quickFill('learner')}
                className="px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 hover:border-[#F26522] text-left transition"
              >
                <div className="text-xs font-bold text-slate-900">Demo Operator</div>
                <div className="text-[10px] text-slate-500">operator@amrl1.local</div>
              </button>
              <button
                type="button"
                onClick={() => quickFill('admin')}
                className="px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 hover:border-[#F26522] text-left transition"
              >
                <div className="text-xs font-bold text-slate-900">Demo Admin</div>
                <div className="text-[10px] text-slate-500">admin@amrl1.local</div>
              </button>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-100 text-center text-[11px] font-semibold text-slate-500">
              Created by <span className="text-[#F26522] font-bold">Toshit Kumar</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
