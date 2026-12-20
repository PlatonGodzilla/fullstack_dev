import { request } from '../../shared/api/request';

export type Credentials = { username: string; password: string };
type User = { id: number; username: string };
type AccessToken = { access_token: string; expires_in: number };
export type AuthSession = { user: User; token: string; expiresAt: number };

function postCredentials<T>(path: string, values: Credentials) {
  return request<T>(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(values),
  });
}

async function readSession(access: AccessToken, signal?: AbortSignal | null): Promise<AuthSession> {
  const expiresAt = Date.now() + access.expires_in * 1000;
  const user = await request<User>('/auth/me', { signal }, access.access_token);
  return { user, token: access.access_token, expiresAt };
}

export function register(values: Credentials) {
  return postCredentials<User>('/auth/register', values);
}

export async function login(values: Credentials) {
  return readSession(await postCredentials<AccessToken>('/auth/login', values));
}

export async function refreshSession(signal?: AbortSignal | null) {
  const access = await request<AccessToken>('/auth/refresh', { method: 'POST', signal });
  return readSession(access, signal);
}

export function logout() {
  return request<void>('/auth/logout', { method: 'POST' });
}
