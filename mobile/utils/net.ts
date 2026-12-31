// Network helpers for weak connections: timeouts and clear error kinds.

export type NetErrorKind = 'timeout' | 'offline';

export class NetError extends Error {
  kind: NetErrorKind;

  constructor(kind: NetErrorKind) {
    super(kind === 'timeout' ? 'Request timed out' : 'No network connection');
    this.name = 'NetError';
    this.kind = kind;
  }
}

const NET_TIMEOUT_MS = 30000;

// fetch with a time limit. Throws NetError('timeout') or NetError('offline').
export async function fetchWithTimeout(
  url: string,
  init: RequestInit = {},
  timeoutMs: number = NET_TIMEOUT_MS,
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } catch (error: any) {
    if (error?.name === 'AbortError' || /abort/i.test(String(error?.message || ''))) {
      throw new NetError('timeout');
    }
    throw new NetError('offline');
  } finally {
    clearTimeout(timer);
  }
}

export function isTimeout(error: unknown): boolean {
  return error instanceof NetError && error.kind === 'timeout';
}

// Clear message for a failed network call, in the current app language.
export function netErrorMessage(t: Record<string, string>, error: unknown): string {
  return isTimeout(error) ? t.netTimeout : t.netErrRetry;
}
