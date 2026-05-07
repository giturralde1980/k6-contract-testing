import http from 'k6/http';
import { check } from 'k6';
import { SalesforceToken, authHeaders } from './auth';
import { sfConfig } from '@config/sf-config';

export interface SfResponse<T = unknown> {
  status: number;
  body: T;
  headers: Record<string, string>;
  timings: { duration: number };
}

export interface SoqlResponse<T = unknown> {
  totalSize: number;
  done: boolean;
  records: T[];
}

function baseUrl(token: SalesforceToken): string {
  return `${token.instanceUrl}/services/data/${sfConfig.apiVersion}`;
}

export function sfGet<T = unknown>(path: string, token: SalesforceToken): SfResponse<T> {
  const res = http.get(`${baseUrl(token)}${path}`, { headers: authHeaders(token) });

  check(res, { 'response received': (r) => r !== null });

  return {
    status: res.status,
    body: res.json() as T,
    headers: res.headers as Record<string, string>,
    timings: { duration: res.timings.duration },
  };
}

export function sfQuery<T = unknown>(soql: string, token: SalesforceToken): SfResponse<SoqlResponse<T>> {
  const encoded = encodeURIComponent(soql);
  return sfGet<SoqlResponse<T>>(`/query?q=${encoded}`, token);
}
