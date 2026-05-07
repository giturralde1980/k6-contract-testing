import http, { RefinedParams, RefinedResponse, ResponseType } from 'k6/http';
import { check } from 'k6';
import { config } from '@config/environments';

export interface ApiResponse<T = unknown> {
  status: number;
  body: T;
  headers: Record<string, string>;
  timings: { duration: number };
}

const defaultHeaders = {
  'Content-Type': 'application/json',
  Accept: 'application/json',
};

function buildUrl(path: string): string {
  return `${config.baseUrl}${path}`;
}

function parseBody<T>(res: RefinedResponse<ResponseType>): T {
  try {
    return res.json() as T;
  } catch {
    return res.body as unknown as T;
  }
}

export function get<T = unknown>(path: string, params?: RefinedParams<ResponseType>): ApiResponse<T> {
  const res = http.get(buildUrl(path), {
    headers: defaultHeaders,
    timeout: `${config.timeoutMs}ms`,
    ...params,
  });

  check(res, {
    'response received': (r) => r !== null,
  });

  return {
    status: res.status,
    body: parseBody<T>(res),
    headers: res.headers as Record<string, string>,
    timings: { duration: res.timings.duration },
  };
}

export function post<T = unknown>(
  path: string,
  payload: unknown,
  params?: RefinedParams<ResponseType>,
): ApiResponse<T> {
  const res = http.post(buildUrl(path), JSON.stringify(payload), {
    headers: defaultHeaders,
    timeout: `${config.timeoutMs}ms`,
    ...params,
  });

  return {
    status: res.status,
    body: parseBody<T>(res),
    headers: res.headers as Record<string, string>,
    timings: { duration: res.timings.duration },
  };
}

export function put<T = unknown>(
  path: string,
  payload: unknown,
  params?: RefinedParams<ResponseType>,
): ApiResponse<T> {
  const res = http.put(buildUrl(path), JSON.stringify(payload), {
    headers: defaultHeaders,
    timeout: `${config.timeoutMs}ms`,
    ...params,
  });

  return {
    status: res.status,
    body: parseBody<T>(res),
    headers: res.headers as Record<string, string>,
    timings: { duration: res.timings.duration },
  };
}

export function del<T = unknown>(path: string, params?: RefinedParams<ResponseType>): ApiResponse<T> {
  const res = http.del(buildUrl(path), null, {
    headers: defaultHeaders,
    timeout: `${config.timeoutMs}ms`,
    ...params,
  });

  return {
    status: res.status,
    body: parseBody<T>(res),
    headers: res.headers as Record<string, string>,
    timings: { duration: res.timings.duration },
  };
}
