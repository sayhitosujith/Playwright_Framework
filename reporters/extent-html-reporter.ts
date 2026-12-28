import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import type { FullResult, Reporter, Suite, TestCase, TestResult } from '@playwright/test/reporter';

type TestOutcome = 'Passed' | 'Failed' | 'Flaky' | 'Skipped' | 'Timed out' | 'Interrupted';

interface TestEntry {
  title: string;
  project: string;
  location: string;
  outcome: TestOutcome;
  duration: number;
  retry: number;
  error?: string;
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[character]!);
}

function getOutcome(test: TestCase, result: TestResult): TestOutcome {
  if (result.status === 'skipped') return 'Skipped';
  if (result.status === 'timedOut') return 'Timed out';
  if (result.status === 'interrupted') return 'Interrupted';
  if (result.status === 'passed' && result.retry > 0) return 'Flaky';
  return result.status === test.expectedStatus ? 'Passed' : 'Failed';
}

export default class ExtentHtmlReporter implements Reporter {
  private readonly tests = new Map<string, TestEntry>();
  private plannedTests = 0;

  onBegin(_config: Parameters<NonNullable<Reporter['onBegin']>>[0], suite: Suite) {
    this.plannedTests = suite.allTests().length;
  }

  onTestEnd(test: TestCase, result: TestResult) {
    this.tests.set(test.id, {
      title: test.titlePath().join(' › '),
      project: test.parent.project()?.name || 'Default',
      location: `${test.location.file}:${test.location.line}`,
      outcome: getOutcome(test, result),
      duration: result.duration,
      retry: result.retry,
      error: result.error?.stack || result.error?.message,
    });
  }

  async onEnd(result: FullResult) {
    const entries = [...this.tests.values()];
    const count = (outcome: TestOutcome) => entries.filter((entry) => entry.outcome === outcome).length;
    const totals = {
      passed: count('Passed'),
      failed: count('Failed') + count('Timed out') + count('Interrupted'),
      flaky: count('Flaky'),
      skipped: count('Skipped'),
    };
    const reportDirectory = resolve(process.cwd(), 'extent-report');
    const reportPath = resolve(reportDirectory, 'index.html');

    await mkdir(reportDirectory, { recursive: true });
    await writeFile(reportPath, this.render(entries, totals, result), 'utf8');
    console.log(`Extent report generated: ${reportPath}`);
  }

  private render(
    entries: TestEntry[],
    totals: { passed: number; failed: number; flaky: number; skipped: number },
    result: FullResult,
  ) {
    const rows = entries.map((entry) => `
      <tr>
        <td><span class="badge ${entry.outcome.toLowerCase().replaceAll(' ', '-')}">${escapeHtml(entry.outcome)}</span></td>
        <td>${escapeHtml(entry.title)}${entry.error ? `<details><summary>Failure details</summary><pre>${escapeHtml(entry.error)}</pre></details>` : ''}</td>
        <td>${escapeHtml(entry.project)}</td>
        <td>${escapeHtml(entry.location)}</td>
        <td>${(entry.duration / 1000).toFixed(2)}s${entry.retry ? ` (retry ${entry.retry})` : ''}</td>
      </tr>`).join('');
    const runStatus = result.status === 'passed' ? 'Passed' : 'Failed';

    return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Extent Reports</title>
  <style>
    :root{font-family:Arial,Helvetica,sans-serif;color:#263238;background:#f4f6f8}
    body{margin:0}.header{background:#263238;color:#fff;padding:22px 5vw}
    h1{font-size:24px;margin:0 0 6px}.subtitle{color:#cfd8dc}
    main{max-width:1200px;margin:28px auto;padding:0 20px}
    .summary{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:14px;margin-bottom:24px}
    .card,section{background:#fff;border-radius:6px;box-shadow:0 1px 5px #00000014}
    .card{padding:18px}.card span{display:block;color:#607d8b;font-size:13px}.card strong{display:block;font-size:24px;margin-top:8px}
    section{overflow:hidden}h2{font-size:18px;padding:18px 20px;margin:0;border-bottom:1px solid #eceff1}
    table{width:100%;border-collapse:collapse;text-align:left}th,td{padding:13px 16px;border-bottom:1px solid #eceff1;vertical-align:top}
    th{font-size:12px;color:#607d8b;text-transform:uppercase}td{font-size:14px}
    .badge{display:inline-block;padding:5px 9px;border-radius:12px;font-size:12px;font-weight:bold;background:#e8f5e9;color:#2e7d32;white-space:nowrap}
    .failed,.timed-out,.interrupted{background:#ffebee;color:#c62828}.flaky{background:#fff8e1;color:#ef6c00}.skipped{background:#eceff1;color:#546e7a}
    details{margin-top:8px}summary{cursor:pointer;color:#c62828;font-size:12px}pre{white-space:pre-wrap;overflow-wrap:anywhere;background:#fafafa;padding:10px;font-size:12px}
    .empty{text-align:center;color:#607d8b;padding:28px}
    @media(max-width:700px){table{font-size:12px}th,td{padding:10px 8px}td:nth-child(3),th:nth-child(3){display:none}}
  </style>
</head>
<body>
  <header class="header"><h1>Extent Reports</h1><div class="subtitle">Playwright test execution summary</div></header>
  <main>
    <div class="summary">
      <div class="card"><span>Run status</span><strong>${runStatus}</strong></div>
      <div class="card"><span>Total tests</span><strong>${entries.length} / ${this.plannedTests}</strong></div>
      <div class="card"><span>Passed</span><strong>${totals.passed}</strong></div>
      <div class="card"><span>Failed</span><strong>${totals.failed}</strong></div>
      <div class="card"><span>Flaky</span><strong>${totals.flaky}</strong></div>
      <div class="card"><span>Skipped</span><strong>${totals.skipped}</strong></div>
      <div class="card"><span>Duration</span><strong>${(result.duration / 1000).toFixed(2)}s</strong></div>
    </div>
    <section>
      <h2>Test Details</h2>
      ${entries.length ? `<table><thead><tr><th>Status</th><th>Test</th><th>Project</th><th>Location</th><th>Duration</th></tr></thead><tbody>${rows}</tbody></table>` : '<div class="empty">No tests were executed.</div>'}
    </section>
  </main>
</body>
</html>`;
  }
}
