import React, { useEffect, useState } from 'react';
import { Layout, type NavView } from './components/Layout';
import { AdminPage } from './pages/AdminPage';
import { AuthPage } from './pages/AuthPage';
import { CertificatePage } from './pages/CertificatePage';
import { DashboardPage } from './pages/DashboardPage';
import { FinalExamPage } from './pages/FinalExamPage';
import { ModulePage } from './pages/ModulePage';
import { SimulatorsPage } from './pages/SimulatorsPage';
import { VerifyCertificatePage } from './pages/VerifyCertificatePage';
import { XApiConfigPage } from './pages/XApiConfigPage';
import { api, getStoredToken, setStoredToken } from './services/api';
import { notifyParentLms, readLmsLaunchContext } from './xapi/client';
import type { LearnerSummary, User } from './types';

export function App() {
  const [user, setUser] = useState<User | null>(null);
  const [summary, setSummary] = useState<LearnerSummary | null>(null);
  const [xapiMode, setXapiMode] = useState('standalone');
  const [view, setView] = useState<NavView>({ page: 'dashboard' });
  const [publicVerifyCode, setPublicVerifyCode] = useState<string | null>(() => {
    const p = new URLSearchParams(window.location.search).get('verify');
    return p ? p : null;
  });
  const [booting, setBooting] = useState(true);
  const launchCtx = readLmsLaunchContext();

  const refreshSummary = async () => {
    const [s, xc] = await Promise.all([api.getSummary(), api.getXapiConfig().catch(() => ({ config: { mode: 'standalone' } }))]);
    setSummary(s);
    setXapiMode(xc.config?.mode || 'standalone');
    notifyParentLms('progress_updated', {
      overallPercent: s.overallPercent,
      completedModules: s.completedModules,
      eligibleForCertificate: s.eligibleForCertificate,
    });
  };

  useEffect(() => {
    const token = getStoredToken();
    if (!token) {
      setBooting(false);
      return;
    }
    api
      .me()
      .then(async (r) => {
        setUser(r.user);
        await refreshSummary();
      })
      .catch(() => setStoredToken(''))
      .finally(() => setBooting(false));
  }, []);

  // Periodic learning-time heartbeat while viewing a module
  useEffect(() => {
    if (!user || view.page !== 'module') return;
    const timer = setInterval(() => {
      api.heartbeat(view.moduleId, 30).catch(() => {});
    }, 30000);
    return () => clearInterval(timer);
  }, [user, view]);

  if (booting) {
    return (
      <div className="min-h-screen bg-[#141923] text-white flex items-center justify-center text-sm font-bold">
        Loading AMR L1 Operator Certification Platform...
      </div>
    );
  }

  // Public certificate verification mode (accessible without login via QR scan / link)
  if (publicVerifyCode !== null && !user) {
    return (
      <div className="min-h-screen bg-[#F4F6F9] p-4 sm:p-8">
        <VerifyCertificatePage
          initialCode={publicVerifyCode}
          onBack={() => {
            setPublicVerifyCode(null);
            window.history.replaceState({}, '', '/');
          }}
        />
      </div>
    );
  }

  if (!user) {
    return (
      <AuthPage
        onLogin={async (u) => {
          setUser(u);
          await refreshSummary();
        }}
        onOpenVerify={() => setPublicVerifyCode('')}
      />
    );
  }

  if (!summary) {
    return (
      <div className="min-h-screen bg-[#F4F6F9] flex items-center justify-center text-sm font-semibold text-slate-600">
        Loading your learner dashboard...
      </div>
    );
  }

  const handleLogout = () => {
    setStoredToken('');
    setUser(null);
    setSummary(null);
    setView({ page: 'dashboard' });
  };

  return (
    <Layout
      user={user}
      summary={summary}
      view={view}
      xapiMode={xapiMode}
      isEmbedded={launchCtx.isEmbedded}
      onNavigate={setView}
      onLogout={handleLogout}
    >
      {view.page === 'dashboard' && <DashboardPage user={user} summary={summary} onNavigate={setView} />}
      {view.page === 'simulators' && <SimulatorsPage initialTab={view.initialTab || 'control'} />}
      {view.page === 'module' && (
        <ModulePage
          moduleId={view.moduleId}
          summary={summary}
          onSummaryUpdate={setSummary}
          onNavigate={setView}
        />
      )}
      {view.page === 'final-exam' && (
        <FinalExamPage summary={summary} onSummaryUpdate={setSummary} onNavigate={setView} />
      )}
      {view.page === 'certificate' && (
        <CertificatePage summary={summary} onRefresh={refreshSummary} onNavigate={setView} />
      )}
      {view.page === 'verify' && <VerifyCertificatePage initialCode={view.code || ''} />}
      {view.page === 'xapi' && <XApiConfigPage user={user} onModeChanged={setXapiMode} />}
      {view.page === 'admin' && user.role === 'admin' && <AdminPage />}
    </Layout>
  );
}

export default App;
