import { clearSession, getToken, saveSession } from './session';

const API_URL = (import.meta.env.VITE_API_URL || '/api').replace(/\/+$/, '');

export interface User {
  id: number;
  email: string;
  name: string;
  role: 'USER' | 'ADMIN';
  balance: number;
}

interface LoginResponse {
  accessToken: string;
  tokenType: string;
  expiresIn: number;
}

/** RFC 7807 body returned by the UserHub API. */
interface ProblemDetail {
  title?: string;
  detail?: string;
  status?: number;
  errors?: Record<string, string>;
}

export class ApiError extends Error {
  readonly status: number;
  readonly fieldErrors: Record<string, string>;

  constructor(status: number, message: string, fieldErrors: Record<string, string> = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

type UnauthorizedListener = () => void;
let onUnauthorized: UnauthorizedListener | null = null;

/** Called when an authenticated request is rejected (expired or revoked token). */
export function setUnauthorizedListener(listener: UnauthorizedListener | null): void {
  onUnauthorized = listener;
}

const STATUS_MESSAGES: Record<number, string> = {
  400: 'Verifique os dados informados.',
  401: 'E-mail ou senha inválidos.',
  403: 'Você não tem permissão para realizar esta ação.',
  404: 'Recurso não encontrado.',
  409: 'Este e-mail já está cadastrado.',
  422: 'Não foi possível concluir a operação.',
};

async function request<T>(
  path: string,
  options: { method?: string; body?: unknown; auth?: boolean } = {},
): Promise<T> {
  const { method = 'GET', body, auth = false } = options;
  const headers: Record<string, string> = { Accept: 'application/json' };

  if (body !== undefined) headers['Content-Type'] = 'application/json';

  if (auth) {
    const token = getToken();
    if (!token) {
      onUnauthorized?.();
      throw new ApiError(401, 'Sua sessão expirou. Entre novamente.');
    }
    headers.Authorization = `Bearer ${token}`;
  }

  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(0, 'Não foi possível conectar ao servidor. Tente novamente.');
  }

  if (!response.ok) {
    const problem = (await response.json().catch(() => ({}))) as ProblemDetail;

    if (response.status === 401 && auth) {
      clearSession();
      onUnauthorized?.();
      throw new ApiError(401, 'Sua sessão expirou. Entre novamente.');
    }

    const message =
      STATUS_MESSAGES[response.status] ?? 'Ocorreu um erro inesperado. Tente novamente.';
    throw new ApiError(response.status, message, problem.errors ?? {});
  }

  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}

export async function login(email: string, password: string): Promise<User> {
  const data = await request<LoginResponse>('/auth/login', {
    method: 'POST',
    body: { email: email.trim(), password },
  });
  saveSession(data.accessToken, data.expiresIn);
  return getCurrentUser();
}

export async function register(name: string, email: string, password: string): Promise<User> {
  await request<User>('/users', {
    method: 'POST',
    body: { name: name.trim(), email: email.trim(), password },
  });
  return login(email, password);
}

export async function getCurrentUser(): Promise<User> {
  const user = await request<User>('/users/me', { auth: true });
  return { ...user, balance: Number(user.balance) };
}

export function logout(): void {
  clearSession();
}
