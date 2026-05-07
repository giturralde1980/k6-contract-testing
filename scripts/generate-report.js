const fs = require('fs');
const path = require('path');

const dataDir = path.join(__dirname, '../reports/data');
const outFile = path.join(__dirname, '../reports/sf-report.html');

const files = fs.readdirSync(dataDir).filter((f) => f.endsWith('.json'));
const results = files.map((f) => JSON.parse(fs.readFileSync(path.join(dataDir, f), 'utf8')));

const now = new Date().toLocaleString();
const totalTests = results.length;
const passedTests = results.filter((r) => r.passed).length;
const failedTests = totalTests - passedTests;
const overallPassed = failedTests === 0;

function fmt(n) {
  return `${n.toFixed(2)}ms`;
}

function summaryRows() {
  return results.map((r) => {
    const totalChecks = r.checks.reduce((s, c) => s + c.passes + c.fails, 0);
    const passedChecks = r.checks.reduce((s, c) => s + c.passes, 0);
    return `
      <tr>
        <td><span class="badge ${r.passed ? 'green' : 'red'}">${r.passed ? 'PASSED' : 'FAILED'}</span></td>
        <td>${r.name}</td>
        <td class="${r.passed ? 'green' : 'red'}">${passedChecks} / ${totalChecks}</td>
        <td class="blue">${r.metrics.requests}</td>
        <td class="blue">${fmt(r.metrics.avg)}</td>
        <td class="blue">${fmt(r.metrics.p95)}</td>
      </tr>`;
  }).join('');
}

function failureDetails() {
  const failed = results.filter((r) => !r.passed);
  if (failed.length === 0) return '';

  return failed.map((r) => {
    const failedChecks = r.checks.filter((c) => c.fails > 0);
    const rows = failedChecks.map((c) => `
      <tr class="fail">
        <td>✗</td>
        <td>${c.name}</td>
        <td>${c.passes}</td>
        <td>${c.fails}</td>
      </tr>`).join('');

    return `
      <div class="failure-block">
        <h3>${r.name}</h3>
        <table>
          <thead><tr><th></th><th>Check</th><th>Passed</th><th>Failed</th></tr></thead>
          <tbody>${rows}</tbody>
        </table>
      </div>`;
  }).join('');
}

const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>SF Contract Test Report</title>
  <style>
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; background: #f8fafc; color: #1e293b; padding: 2rem; max-width: 960px; margin: 0 auto; }
    h1 { font-size: 1.75rem; font-weight: 700; margin-bottom: 0.25rem; }
    h2 { font-size: 0.8rem; font-weight: 600; color: #64748b; text-transform: uppercase; letter-spacing: 0.06em; margin-bottom: 1rem; }
    h3 { font-size: 1rem; font-weight: 600; color: #1e293b; margin-bottom: 0.75rem; }
    .subtitle { color: #64748b; font-size: 0.875rem; margin-bottom: 2rem; }
    .overall { display: inline-block; padding: 0.4rem 1.25rem; border-radius: 9999px; font-weight: 700; font-size: 1rem; color: #fff; background: ${overallPassed ? '#16a34a' : '#dc2626'}; margin-bottom: 2rem; }
    .kpi { display: flex; gap: 1rem; margin-bottom: 2rem; }
    .kpi-card { background: #fff; border: 1px solid #e2e8f0; border-radius: 0.75rem; padding: 1.25rem 2rem; text-align: center; box-shadow: 0 1px 3px rgba(0,0,0,.06); }
    .kpi-card .label { font-size: 0.7rem; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.06em; margin-bottom: 0.4rem; }
    .kpi-card .value { font-size: 2rem; font-weight: 700; color: #1e293b; }
    .green { color: #16a34a; }
    .red { color: #dc2626; }
    .blue { color: #2563eb; }
    section { margin-bottom: 2.5rem; }
    table { width: 100%; border-collapse: collapse; background: #fff; border: 1px solid #e2e8f0; border-radius: 0.75rem; overflow: hidden; margin-bottom: 1rem; box-shadow: 0 1px 3px rgba(0,0,0,.06); }
    th { background: #f1f5f9; padding: 0.75rem 1rem; text-align: left; font-size: 0.7rem; color: #64748b; text-transform: uppercase; letter-spacing: 0.06em; border-bottom: 1px solid #e2e8f0; }
    td { padding: 0.75rem 1rem; font-size: 0.875rem; border-top: 1px solid #f1f5f9; color: #334155; }
    .badge { display: inline-block; padding: 0.2rem 0.75rem; border-radius: 9999px; font-size: 0.7rem; font-weight: 700; color: #fff; }
    .badge.green { background: #16a34a; }
    .badge.red { background: #dc2626; }
    tr.fail { background: #fff5f5; }
    tr.fail td:first-child { color: #dc2626; }
    .failure-block { margin-bottom: 1.5rem; }
    .divider { border: none; border-top: 1px solid #e2e8f0; margin: 2rem 0; }
    footer { color: #94a3b8; font-size: 0.75rem; margin-top: 2rem; }
  </style>
</head>
<body>
  <h1>Salesforce Contract Test Report</h1>
  <p class="subtitle">${now}</p>
  <div class="overall">${overallPassed ? 'ALL PASSED' : `${failedTests} FAILED`}</div>

  <div class="kpi">
    <div class="kpi-card">
      <div class="label">Tests</div>
      <div class="value">${totalTests}</div>
    </div>
    <div class="kpi-card">
      <div class="label">Passed</div>
      <div class="value green">${passedTests}</div>
    </div>
    <div class="kpi-card">
      <div class="label">Failed</div>
      <div class="value ${failedTests > 0 ? 'red' : 'green'}">${failedTests}</div>
    </div>
  </div>

  <section>
    <h2>Summary</h2>
    <table>
      <thead>
        <tr>
          <th>Status</th>
          <th>Contract</th>
          <th>Checks</th>
          <th>Requests</th>
          <th>Avg</th>
          <th>p(95)</th>
        </tr>
      </thead>
      <tbody>${summaryRows()}</tbody>
    </table>
  </section>

  ${failedTests > 0 ? `
  <hr class="divider" />
  <section>
    <h2>Failures detail</h2>
    ${failureDetails()}
  </section>` : ''}

  <footer>Generated by k6 contract testing · ${now}</footer>
</body>
</html>`;

fs.mkdirSync(path.dirname(outFile), { recursive: true });
fs.writeFileSync(outFile, html);
console.log(`Report generated: ${outFile}`);
