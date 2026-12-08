const TOKEN_KEY = 'userhub-token';

interface StoredSession {
  accessToken: string;
  /** Epoch milliseconds after which the token is no longer valid. */
  expiresAt: number;
}

/**
 * The UserHub API is stateless and only accepts bearer tokens (no cookies),
 * so the token has to live in browser storage. The token is short-lived and
 * is discarded as soon as it expires or the API answers 401.
 */
export function saveSession(accessToken: string, expiresInSeconds: number): void {
  const session: StoredSession = {
    accessToken,
    expiresAt: Date.now() + expiresInSeconds * 1000,
  };
  localStorage.setItem(TOKEN_KEY, JSON.stringify(session));
}

export function getToken(): string | null {
  const raw = localStorage.getItem(TOKEN_KEY);
  if (!raw) return null;

  try {
    const session = JSON.parse(raw) as Partial<StoredSession>;
    if (
      typeof session.accessToken !== 'string' ||
      typeof session.expiresAt !== 'number' ||
      session.expiresAt <= Date.now()
    ) {
      clearSession();
      return null;
    }
    return session.accessToken;
  } catch {
    clearSession();
    return null;
  }
}

export function clearSession(): void {
  localStorage.removeItem(TOKEN_KEY);
}
