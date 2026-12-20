export class ApiError extends Error {
  constructor(public status: number, message: string, public fields: string[] = []) {
    super(message);
  }
}

export type ApiRequest = <T>(path: string, options?: RequestInit) => Promise<T>;

export async function request<T>(path: string, options?: RequestInit, token?: string): Promise<T> {
  const headers = new Headers(options?.headers);
  if (options?.body) headers.set('Content-Type', 'application/json');
  if (token) headers.set('Authorization', 'Bearer ' + token);

  const response = await fetch('/api' + path, { ...options, headers, credentials: 'same-origin', cache: 'no-store' });
  if (!response.ok) {
    const body = await response.json().catch(() => null);
    const detail = typeof body?.detail === 'string' ? body.detail : 'Не удалось связаться с сервером.';
    const fields: string[] = [];
    if (response.status === 422 && Array.isArray(body?.errors)) {
      for (const error of body.errors) {
        if (typeof error?.field === 'string' && error.field.startsWith('body.')) {
          fields.push(error.field.slice(5));
        }
      }
    }
    throw new ApiError(response.status, detail, fields);
  }
  if (response.status === 204) return undefined as T;
  return response.json();
}

const fieldLabels: Record<string, string> = {
  name: 'название или имя',
  description: 'кем приходится',
  member_id: 'для кого',
  dose: 'дозировка',
  time: 'время приёма',
  note: 'примечание',
  taken: 'отметка о приёме',
};

export function describeError(error: unknown, fallback: string) {
  if (!(error instanceof ApiError)) return fallback;
  if (error.status === 403) return 'У вас нет доступа к этой операции.';
  if (error.status === 404) return 'Запись не найдена или недоступна. Обновите страницу.';
  if (error.status === 422) {
    const labels = error.fields.map((field) => fieldLabels[field]).filter(Boolean);
    return labels.length ? 'Проверьте поля: ' + labels.join(', ') + '.' : 'Проверьте введённые данные.';
  }
  return error.message;
}
