import type { ApiErrorBody } from '@/types';
import { fieldErrorsToMap } from '@/utils/format';

const API_BASE = '/api/v1';

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly fieldErrors?: Record<string, string>;

  constructor(status: number, body: ApiErrorBody) {
    super(body.message || 'Ошибка запроса');
    this.name = 'ApiError';
    this.status = status;
    this.code = body.code || 'UNKNOWN';
    this.fieldErrors = fieldErrorsToMap(body.fieldErrors);
  }
}

function readCookie(name: string): string | null {
  const match = document.cookie.match(new RegExp(`(?:^|; )${name.replace(/[$()*+.?[\\\]^{|}-]/g, '\\$&')}=([^;]*)`));
  return match?.[1] ? decodeURIComponent(match[1]) : null;
}

export function getCsrfToken(): string | null {
  return readCookie('XSRF-TOKEN');
}

export async function ensureCsrf(): Promise<string | null> {
  let token = getCsrfToken();
  if (token) return token;
  await fetch(`${API_BASE}/auth/csrf`, {
    method: 'GET',
    credentials: 'include',
  });
  token = getCsrfToken();
  return token;
}

type RequestOptions = Omit<RequestInit, 'body'> & {
  body?: unknown;
  params?: Record<string, string | number | boolean | undefined | null>;
};

function buildUrl(path: string, params?: RequestOptions['params']): string {
  const url = path.startsWith('http') ? path : `${API_BASE}${path.startsWith('/') ? path : `/${path}`}`;
  if (!params) return url;
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      search.set(key, String(value));
    }
  });
  const qs = search.toString();
  return qs ? `${url}?${qs}` : url;
}

async function parseError(response: Response): Promise<ApiError> {
  let body: ApiErrorBody = {
    code: `HTTP_${response.status}`,
    message: response.statusText || 'Ошибка сервера',
  };
  try {
    const json = (await response.json()) as Partial<ApiErrorBody>;
    body = {
      code: json.code || body.code,
      message: json.message || body.message,
      fieldErrors: json.fieldErrors,
    };
  } catch {
    // keep default
  }
  return new ApiError(response.status, body);
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const method = (options.method || 'GET').toUpperCase();
  const headers = new Headers(options.headers || {});

  if (!headers.has('Accept')) {
    headers.set('Accept', 'application/json');
  }

  const isMutating = !['GET', 'HEAD', 'OPTIONS', 'TRACE'].includes(method);
  if (isMutating) {
    const csrf = (await ensureCsrf()) || getCsrfToken();
    if (csrf) {
      headers.set('X-XSRF-TOKEN', csrf);
    }
  }

  let body: BodyInit | undefined;
  if (options.body !== undefined && options.body !== null) {
    if (options.body instanceof FormData || typeof options.body === 'string') {
      body = options.body as BodyInit;
    } else {
      headers.set('Content-Type', 'application/json');
      body = JSON.stringify(options.body);
    }
  }

  const response = await fetch(buildUrl(path, options.params), {
    ...options,
    method,
    headers,
    body,
    credentials: 'include',
  });

  if (response.status === 204) {
    return undefined as T;
  }

  if (!response.ok) {
    throw await parseError(response);
  }

  const contentType = response.headers.get('Content-Type') || '';
  if (contentType.includes('application/json')) {
    return (await response.json()) as T;
  }

  return (await response.text()) as T;
}

export async function apiBlob(path: string, params?: RequestOptions['params']): Promise<Blob> {
  const response = await fetch(buildUrl(path, params), {
    method: 'GET',
    credentials: 'include',
    headers: { Accept: 'text/csv,application/octet-stream,*/*' },
  });
  if (!response.ok) {
    throw await parseError(response);
  }
  return response.blob();
}
