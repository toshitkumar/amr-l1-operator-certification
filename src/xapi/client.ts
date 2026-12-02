/**
 * Frontend xAPI Launch Parameter Reader & Secure Cross-Origin Helper
 * Never holds production LRS secrets in browser storage — all statements route via /api/xapi/statement.
 */
export interface LmsLaunchContext {
  isEmbedded: boolean;
  hasLaunchParams: boolean;
  endpoint?: string;
  actorName?: string;
  actorEmail?: string;
  registration?: string;
  activityId?: string;
}

export function readLmsLaunchContext(): LmsLaunchContext {
  const params = new URLSearchParams(window.location.search);
  let actorName: string | undefined;
  let actorEmail: string | undefined;
  const rawActor = params.get('actor');
  if (rawActor) {
    try {
      const parsed = JSON.parse(rawActor);
      actorName = Array.isArray(parsed.name) ? parsed.name[0] : parsed.name;
      const mbox = Array.isArray(parsed.mbox) ? parsed.mbox[0] : parsed.mbox;
      if (typeof mbox === 'string') actorEmail = mbox.replace(/^mailto:/i, '');
    } catch {
      // Ignore malformed actor query parameter
    }
  }
  const endpoint = params.get('endpoint') || undefined;
  const registration = params.get('registration') || undefined;
  const activityId = params.get('activity_id') || undefined;

  let isEmbedded = false;
  try {
    isEmbedded = window.self !== window.top;
  } catch {
    isEmbedded = true;
  }

  return {
    isEmbedded,
    hasLaunchParams: Boolean(endpoint || registration || rawActor || activityId),
    endpoint,
    actorName,
    actorEmail,
    registration,
    activityId,
  };
}

export function notifyParentLms(eventType: string, payload: Record<string, unknown>) {
  try {
    if (window.parent && window.parent !== window) {
      window.parent.postMessage(
        {
          source: 'amr-l1-certification',
          version: 'xapi-1.0.3',
          eventType,
          payload,
          timestamp: new Date().toISOString(),
        },
        '*'
      );
    }
  } catch {
    // Safe fallback if cross-origin parent restricts messaging
  }
}
