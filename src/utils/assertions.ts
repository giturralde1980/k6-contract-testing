import { check } from 'k6';
import { validateContract, validateArrayContract } from './contract-validator';
import { Contract } from '@contracts/core/types';
import { ApiResponse } from './http';

export function assertStatus(res: ApiResponse, expected: number): boolean {
  return check(res, {
    [`status is ${expected}`]: (r) => r.status === expected,
  });
}

export function assertContract(res: ApiResponse, contract: Contract): boolean {
  const result = validateContract(res.body, contract);

  return check(result, {
    [`[${contract.name}] contract is valid`]: (r) => r.passed,
    [`[${contract.name}] no violations`]: (r) => {
      if (!r.passed) {
        console.error(`Contract violations for ${contract.name}:`, JSON.stringify(r.violations, null, 2));
      }
      return r.passed;
    },
  });
}

export function assertArrayContract(res: ApiResponse, contract: Contract): boolean {
  const result = validateArrayContract(res.body, contract);

  return check(result, {
    [`[${contract.name}[]] contract is valid`]: (r) => r.passed,
    [`[${contract.name}[]] no violations`]: (r) => {
      if (!r.passed) {
        console.error(`Array contract violations for ${contract.name}:`, JSON.stringify(r.violations, null, 2));
      }
      return r.passed;
    },
  });
}

export function assertResponseTime(res: ApiResponse, maxMs: number): boolean {
  return check(res, {
    [`response time < ${maxMs}ms`]: (r) => r.timings.duration < maxMs,
  });
}

export function assertHeaders(res: ApiResponse, expectedHeaders: Record<string, string>): boolean {
  return check(res, {
    'required headers present': (r) => {
      const lowerHeaders: Record<string, string> = {};
      Object.entries(r.headers).forEach(([k, v]) => {
        lowerHeaders[k.toLowerCase()] = v.toLowerCase();
      });
      return Object.entries(expectedHeaders).every(([key, value]) =>
        lowerHeaders[key.toLowerCase()]?.includes(value.toLowerCase()),
      );
    },
  });
}
