interface CheckResult {
  name: string;
  passes: number;
  fails: number;
}

interface MetricValues {
  avg?: number;
  min?: number;
  med?: number;
  max?: number;
  'p(90)'?: number;
  'p(95)'?: number;
  rate?: number;
  count?: number;
}

interface Metric {
  type: string;
  values: MetricValues;
}

interface Group {
  checks?: CheckResult[];
  groups?: Group[];
}

interface SummaryData {
  metrics: Record<string, Metric>;
  root_group: Group;
}

export interface TestResult {
  name: string;
  passed: boolean;
  checks: CheckResult[];
  metrics: {
    avg: number;
    p95: number;
    requests: number;
    failedRate: number;
  };
}

function collectChecks(group: Group): CheckResult[] {
  const checks: CheckResult[] = [];
  if (group.checks) checks.push(...group.checks);
  if (group.groups) group.groups.forEach((g) => checks.push(...collectChecks(g)));
  return checks;
}

export function buildJsonSummary(data: SummaryData, testName: string): string {
  const checks = collectChecks(data.root_group);
  const passed = checks.every((c) => c.fails === 0);
  const dur = data.metrics['http_req_duration']?.values;
  const reqs = data.metrics['http_reqs']?.values;
  const failed = data.metrics['http_req_failed']?.values;

  const result: TestResult = {
    name: testName,
    passed,
    checks,
    metrics: {
      avg: dur?.avg ?? 0,
      p95: dur?.['p(95)'] ?? 0,
      requests: reqs?.count ?? 0,
      failedRate: failed?.rate ?? 0,
    },
  };

  return JSON.stringify(result, null, 2);
}
