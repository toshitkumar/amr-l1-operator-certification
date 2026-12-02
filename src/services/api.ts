import type { CertificateRecord, LearnerSummary, User } from '../types';
import { localRuntime } from './localRuntime';

const TOKEN_KEY = 'amr_l1_auth_token';

export function getStoredToken(): string {
  return localStorage.getItem(TOKEN_KEY) || '';
}

export function setStoredToken(token: string) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

// Detect whether we are running on a static host (GitHub Pages) where no Express /api backend exists
let staticModePromise: Promise<boolean> | null = null;
let staticModeResolved: boolean | null = null;

export function isStaticHostMode(): boolean {
  if (staticModeResolved !== null) return staticModeResolved;
  if (typeof window !== 'undefined' && window.location.hostname.endsWith('github.io')) {
    staticModeResolved = true;
    return true;
  }
  return false;
}

async function detectStaticMode(): Promise<boolean> {
  if (staticModeResolved !== null) return staticModeResolved;
  if (typeof window !== 'undefined' && window.location.hostname.endsWith('github.io')) {
    staticModeResolved = true;
    return true;
  }
  if (!staticModePromise) {
    staticModePromise = fetch('/api/health')
      .then(async (res) => {
        const ct = res.headers.get('content-type') || '';
        if (!res.ok || !ct.includes('application/json')) return true;
        const j = await res.json();
        return !j?.ok;
      })
      .catch(() => true)
      .then((isStatic) => {
        staticModeResolved = isStatic;
        return isStatic;
      });
  }
  return staticModePromise;
}

async function apiFetch<T = any>(path: string, opts: RequestInit = {}): Promise<T> {
  const token = getStoredToken();
  const headers: Record<string, string> = {
    ...(opts.headers as Record<string, string>),
  };
  if (opts.body && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  const res = await fetch(path, { ...opts, headers });
  const text = await res.text();
  let data: any = {};
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    data = { raw: text };
  }
  if (!res.ok) {
    throw new Error(data?.error || `Request failed (${res.status})`);
  }
  return data as T;
}

export const api = {
  // Auth
  login: async (email: string, password: string) => {
    if (await detectStaticMode()) return localRuntime.login(email, password);
    return apiFetch<{ token: string; user: User }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  },
  register: async (payload: { full_name: string; email: string; password: string; employee_id?: string; site_name?: string }) => {
    if (await detectStaticMode()) return localRuntime.register(payload);
    return apiFetch<{ token: string; user: User }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
  me: async () => {
    if (await detectStaticMode()) return localRuntime.me(getStoredToken());
    return apiFetch<{ user: User }>('/api/auth/me');
  },

  // Course & Progress
  getSummary: async () => {
    if (await detectStaticMode()) return localRuntime.getSummary(getStoredToken());
    return apiFetch<LearnerSummary>('/api/course/summary');
  },
  launchModule: async (moduleId: number, moduleTitle: string) => {
    if (await detectStaticMode()) return localRuntime.launchModule(getStoredToken(), moduleId, moduleTitle);
    return apiFetch<{ ok: boolean; summary: LearnerSummary }>(`/api/course/module/${moduleId}/launch`, {
      method: 'POST',
      body: JSON.stringify({ moduleTitle }),
    });
  },
  trackLesson: async (
    moduleId: number,
    payload: { lessonId: string; lessonTitle: string; action: 'started' | 'completed'; totalLessons: number; spentSeconds?: number }
  ) => {
    if (await detectStaticMode()) return localRuntime.trackLesson(getStoredToken(), moduleId, payload);
    return apiFetch<{ ok: boolean; summary: LearnerSummary }>(`/api/course/module/${moduleId}/lesson`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
  completeActivity: async (
    moduleId: number,
    payload: { activityName: string; score: number; passed: boolean; totalLessons: number; safetyCheckpoint?: boolean }
  ) => {
    if (await detectStaticMode()) return localRuntime.completeActivity(getStoredToken(), moduleId, payload);
    return apiFetch<{ ok: boolean; summary: LearnerSummary }>(`/api/course/module/${moduleId}/activity`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
  completeKnowledgeCheck: async (moduleId: number, passed: boolean, score: number) => {
    if (await detectStaticMode()) return localRuntime.completeKnowledgeCheck(getStoredToken(), moduleId, passed, score);
    return apiFetch<{ ok: boolean; summary: LearnerSummary }>(`/api/course/module/${moduleId}/knowledge-check`, {
      method: 'POST',
      body: JSON.stringify({ passed, score }),
    });
  },
  heartbeat: async (moduleId: number, seconds = 30) => {
    if (await detectStaticMode()) return localRuntime.heartbeat(getStoredToken(), moduleId, seconds);
    return apiFetch('/api/course/heartbeat', { method: 'POST', body: JSON.stringify({ moduleId, seconds }) });
  },

  // Assessments
  getCustomQuestions: async (scope?: 'module' | 'final', moduleId?: number) => {
    if (await detectStaticMode()) return localRuntime.getCustomQuestions(scope, moduleId);
    const qs = new URLSearchParams();
    if (scope) qs.set('scope', scope);
    if (moduleId) qs.set('moduleId', String(moduleId));
    return apiFetch<{ questions: any[] }>(`/api/assessments/custom-questions?${qs.toString()}`);
  },
  submitModuleQuiz: async (
    moduleId: number,
    payload: { rawScore: number; maxScore: number; durationSeconds: number; totalLessons: number; answers: Record<string, number> }
  ) => {
    if (await detectStaticMode()) return localRuntime.submitModuleQuiz(getStoredToken(), moduleId, payload);
    return apiFetch<{ attempt: any; summary: LearnerSummary }>(`/api/assessments/module/${moduleId}/submit`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
  submitPracticalTask: async (taskId: string, payload: { taskName: string; passed: boolean; score: number; details?: any }) => {
    if (await detectStaticMode()) return localRuntime.submitPracticalTask(getStoredToken(), taskId, payload);
    return apiFetch<{ ok: boolean; passed: boolean; summary: LearnerSummary }>(`/api/assessments/practical/${taskId}`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
  submitFinalExam: async (payload: { rawScore: number; maxScore: number; durationSeconds: number; answers: Record<string, number> }) => {
    if (await detectStaticMode()) return localRuntime.submitFinalExam(getStoredToken(), payload);
    return apiFetch<{ attempt: any; summary: LearnerSummary }>('/api/assessments/final-exam/submit', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  // Certificates
  issueCertificate: async () => {
    if (await detectStaticMode()) return localRuntime.issueCertificate(getStoredToken());
    return apiFetch<{ certificate: CertificateRecord; existing: boolean }>('/api/certificates/issue', { method: 'POST' });
  },
  getMyCertificate: async () => {
    if (await detectStaticMode()) return localRuntime.getMyCertificate(getStoredToken());
    return apiFetch<{ certificate: CertificateRecord | null; settings: any }>('/api/certificates/mine');
  },
  verifyCertificate: async (code: string) => {
    if (await detectStaticMode()) return localRuntime.verifyCertificate(code);
    return apiFetch<{ found: boolean; certificate: CertificateRecord; signatory_name: string; signatory_title: string }>(
      `/api/certificates/verify/${encodeURIComponent(code)}`
    );
  },
  updateCertificateStatus: async (code: string, status: 'valid' | 'revoked', reason?: string) => {
    if (await detectStaticMode()) return localRuntime.updateCertificateStatus(getStoredToken(), code, status, reason);
    return apiFetch<{ ok: boolean; certificate: CertificateRecord }>(`/api/certificates/${encodeURIComponent(code)}/status`, {
      method: 'POST',
      body: JSON.stringify({ status, reason }),
    });
  },

  // xAPI
  getXapiConfig: async () => {
    if (await detectStaticMode()) return localRuntime.getXapiConfig();
    return apiFetch<{ config: any; stats: any }>('/api/xapi/config');
  },
  saveXapiConfig: async (payload: any) => {
    if (await detectStaticMode()) return localRuntime.saveXapiConfig(getStoredToken(), payload);
    return apiFetch<{ ok: boolean; config: any }>('/api/xapi/config', { method: 'POST', body: JSON.stringify(payload) });
  },
  testLrsConnection: async (payload?: any) => {
    if (await detectStaticMode()) return localRuntime.testLrsConnection();
    return apiFetch<{ ok: boolean; status: number; message: string }>('/api/xapi/test-connection', {
      method: 'POST',
      body: JSON.stringify(payload || {}),
    });
  },
  sendXapiStatement: async (payload: any) => {
    if (await detectStaticMode()) return localRuntime.sendXapiStatement(getStoredToken(), payload);
    return apiFetch('/api/xapi/statement', { method: 'POST', body: JSON.stringify(payload) });
  },
  retryXapiQueue: async () => {
    if (await detectStaticMode()) return localRuntime.retryXapiQueue();
    return apiFetch<any>('/api/xapi/retry-queue', { method: 'POST' });
  },
  getXapiLogs: async (limit = 40) => {
    if (await detectStaticMode()) return localRuntime.getXapiLogs(getStoredToken(), limit);
    return apiFetch<{ logs: any[] }>(`/api/xapi/logs?limit=${limit}`);
  },
  getXapiSample: async () => {
    if (await detectStaticMode()) return localRuntime.getXapiSample(getStoredToken());
    return apiFetch<{ sample: any; validation: any }>('/api/xapi/sample');
  },

  // Admin
  getAdminOverview: async () => {
    if (await detectStaticMode()) return localRuntime.getAdminOverview(getStoredToken());
    return apiFetch<any>('/api/admin/overview');
  },
  updateAdminSettings: async (payload: any) => {
    if (await detectStaticMode()) return localRuntime.updateAdminSettings(getStoredToken(), payload);
    return apiFetch<{ ok: boolean; settings: any }>('/api/admin/settings', { method: 'PUT', body: JSON.stringify(payload) });
  },
  resetLearnerAttempts: async (userId: string) => {
    if (await detectStaticMode()) return localRuntime.resetLearnerAttempts(getStoredToken(), userId);
    return apiFetch(`/api/admin/learners/${userId}/reset-attempts`, { method: 'POST' });
  },
  createQuestion: async (payload: any) => {
    if (await detectStaticMode()) return localRuntime.createQuestion(getStoredToken(), payload);
    return apiFetch('/api/admin/questions', { method: 'POST', body: JSON.stringify(payload) });
  },
  deleteQuestion: async (id: string) => {
    if (await detectStaticMode()) return localRuntime.deleteQuestion(getStoredToken(), id);
    return apiFetch(`/api/admin/questions/${id}`, { method: 'DELETE' });
  },
  exportCsv: async () => {
    if (await detectStaticMode()) {
      const csv = localRuntime.buildCsv(getStoredToken());
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'amr-l1-learner-report.csv';
      a.click();
      URL.revokeObjectURL(url);
      return;
    }
    window.location.href = `/api/admin/export/csv?token=${encodeURIComponent(getStoredToken())}`;
  },
};
