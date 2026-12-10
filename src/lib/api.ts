import { TOKEN_KEY } from '@/lib/constants';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001/api';

export type ApiBody = FormData | string | object | null | undefined;

export interface ApiRequestOptions extends Omit<RequestInit, 'body'> {
  body?: ApiBody;
  responseType?: 'json' | 'blob' | 'text';
}

function normalizePath(path: string): string {
  if (path.startsWith('/api/')) return path.slice(4);
  if (path === '/api') return '';
  return path.startsWith('/') ? path : `/${path}`;
}

export function getStoredToken(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

function extractMessage(value: unknown): string | null {
  if (typeof value === 'string' && value.trim()) return value;
  if (!value || typeof value !== 'object') return null;
  const record = value as Record<string, unknown>;
  if (typeof record.message === 'string' && record.message.trim()) return record.message;
  if (typeof record.error === 'string' && record.error.trim()) return record.error;
  if (record.error && typeof record.error === 'object') {
    const nested = record.error as Record<string, unknown>;
    if (typeof nested.message === 'string' && nested.message.trim()) return nested.message;
  }
  if (Array.isArray(record.errors) && record.errors.length > 0) {
    return extractMessage(record.errors[0]);
  }
  return null;
}

async function request<T>(
  path: string,
  options: ApiRequestOptions = {},
): Promise<T> {
  const { body, headers: customHeaders, responseType = 'json', ...rest } = options;
  const headers = new Headers(customHeaders ?? undefined);

  const token = getStoredToken();
  if (token) headers.set('Authorization', `Bearer ${token}`);

  const isFormData = typeof FormData !== 'undefined' && body instanceof FormData;
  let payload: BodyInit | undefined;

  if (body !== null && body !== undefined) {
    if (isFormData) {
      // Biarkan browser yang menentukan boundary untuk multipart/form-data.
      payload = body;
    } else if (typeof body === 'string') {
      payload = body;
      if (!headers.has('Content-Type')) {
        headers.set('Content-Type', 'application/json');
      }
    } else {
      payload = JSON.stringify(body);
      if (!headers.has('Content-Type')) {
        headers.set('Content-Type', 'application/json');
      }
    }
  }

  let response: Response;
  try {
    response = await fetch(`${API_URL}${normalizePath(path)}`, {
      ...rest,
      headers,
      body: payload,
    });
  } catch {
    throw new Error('Tidak dapat terhubung ke server. Silakan coba lagi.');
  }

  if (!response.ok) {
    let message = `Permintaan gagal (${response.status})`;
    const text = await response.text().catch(() => '');
    if (text) {
      try {
        message = extractMessage(JSON.parse(text)) ?? text;
      } catch {
        message = text;
      }
    }
    throw new Error(message);
  }

  if (responseType === 'blob') {
    return (await response.blob()) as T;
  }
  if (response.status === 204) {
    return undefined as T;
  }
  if (responseType === 'text') {
    return (await response.text()) as T;
  }

  const text = await response.text();
  if (!text) return undefined as T;
  try {
    return JSON.parse(text) as T;
  } catch {
    return text as T;
  }
}

export const api = {
  get: <T>(path: string, options?: ApiRequestOptions) =>
    request<T>(path, { ...options, method: 'GET' }),
  post: <T>(path: string, body?: ApiBody, options?: ApiRequestOptions) =>
    request<T>(path, { ...options, method: 'POST', body }),
  patch: <T>(path: string, body?: ApiBody, options?: ApiRequestOptions) =>
    request<T>(path, { ...options, method: 'PATCH', body }),
  put: <T>(path: string, body?: ApiBody, options?: ApiRequestOptions) =>
    request<T>(path, { ...options, method: 'PUT', body }),
  del: <T>(path: string, options?: ApiRequestOptions) =>
    request<T>(path, { ...options, method: 'DELETE' }),
  delete: <T>(path: string, options?: ApiRequestOptions) =>
    request<T>(path, { ...options, method: 'DELETE' }),
  getBlob: (path: string) =>
    request<Blob>(path, { method: 'GET', responseType: 'blob' }),
};

export default api;
