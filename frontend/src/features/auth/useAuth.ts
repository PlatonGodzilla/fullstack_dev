import { useEffect, useState } from 'react';
import { login, logout, refreshSession } from './api';
import { ApiError, request } from '../../shared/api/request';
import type { AuthSession, Credentials } from './api';

export default function useAuth() {
  // undefined — ещё проверяем cookie, null — пользователь не вошёл.
  const [session, setSession] = useState<AuthSession | null>();
  const [error, setError] = useState('');

  useEffect(() => {
    if (session === null || error) return;
    const controller = new AbortController();

    async function restore() {
      try {
        const renewed = await refreshSession(controller.signal);
        if (!controller.signal.aborted) setSession(renewed);
      } catch (err) {
        if (controller.signal.aborted) return;
        if (err instanceof ApiError && err.status === 401) setSession(null);
        else setError('Не удалось проверить сессию. Убедитесь, что сервер запущен.');
      }
    }

    // При открытии страницы проверяем cookie сразу. Затем обновляем перед истечением JWT.
    const remaining = session ? session.expiresAt - Date.now() : 0;
    const delay = session ? Math.max(1000, remaining > 60_000 ? remaining - 30_000 : remaining + 1000) : 0;
    const timer = window.setTimeout(restore, delay);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [session, error]);

  async function signIn(values: Credentials) {
    setSession(await login(values));
  }

  async function signOut() {
    await logout();
    setSession(null);
    setError('');
  }

  async function authorizedRequest<T>(path: string, options?: RequestInit): Promise<T> {
    if (!session) throw new ApiError(401, 'Войдите в аккаунт.');
    try {
      return await request<T>(path, options, session.token);
    } catch (err) {
      if (!(err instanceof ApiError) || err.status !== 401) throw err;
    }

    // Вкладка могла быть в фоне, когда истёк токен. Повторяем запрос только после 401.
    let renewed: AuthSession;
    try {
      renewed = await refreshSession(options?.signal);
    } catch (err) {
      if (!options?.signal?.aborted && err instanceof ApiError && err.status === 401) {
        setSession((current) => current === session ? null : current);
      }
      throw err;
    }

    if (!options?.signal?.aborted) setSession((current) => current === session ? renewed : current);
    if (renewed.user.id !== session.user.id) {
      throw new ApiError(401, 'Аккаунт изменился. Повторите действие.');
    }
    return request<T>(path, options, renewed.token);
  }

  return { session, error, retry: () => setError(''), signIn, signOut, authorizedRequest };
}
