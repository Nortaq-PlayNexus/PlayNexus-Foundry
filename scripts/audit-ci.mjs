import { execSync } from 'node:child_process';

/**
 * Documented, accepted-risk advisories.
 *
 * GHSA-qwww-vcr4-c8h2 — React Router RSC Mode CSRF Bypass (high, unreachable).
 * Only exploitable when the unstable RSC APIs are enabled. PlayNexus Foundry is a
 * fully client-side SPA using HashRouter; it never enables framework/RSC mode, so the
 * affected code path cannot be reached. The next available fix line (react-router 8.x)
 * additionally requires a React 19 upgrade. See docs/SECURITY.md for the full decision.
 */
const ACCEPTED_RISK = new Set(['GHSA-qwww-vcr4-c8h2']);

function advisoryId(item) {
  const ghsa = item.url?.match(/GHSA-[0-9a-z-]+/i)?.[0];
  return ghsa ?? item.name ?? item.source;
}

function runAudit() {
  let report;
  try {
    report = JSON.parse(
      execSync('npm audit --json', { stdio: ['ignore', 'pipe', 'ignore'] }).toString(),
    );
  } catch (error) {
    // npm exits non-zero when vulnerabilities exist but still writes the JSON report.
    try {
      report = JSON.parse(error.stdout?.toString() ?? '{}');
    } catch {
      console.error('Could not parse npm audit output.');
      process.exit(2);
    }
  }

  const found = Object.values(report.vulnerabilities ?? {}).flatMap((entry) => {
    const via = Array.isArray(entry.via)
      ? entry.via
      : [{ name: entry.source ?? entry.name, title: entry.title, severity: entry.severity }];
    return via
      .filter((item) => item && item.name !== undefined)
      .map((item) => ({
        advisory: advisoryId(item),
        title: item.title ?? '(no title)',
        severity: item.severity ?? entry.severity,
        package: entry.name,
        url: item.url,
      }));
  });

  const outstanding = found.filter((item) => !ACCEPTED_RISK.has(item.advisory));

  if (outstanding.length === 0) {
    const accepted = found.filter((item) => ACCEPTED_RISK.has(item.advisory));
    console.log('Dependency audit: no outstanding vulnerabilities.');
    if (accepted.length > 0) {
      console.log(
        `Accepted risk: ${accepted.map((item) => item.advisory).join(', ')} (documented in docs/SECURITY.md).`,
      );
    }
    return 0;
  }

  console.error('Dependency audit: outstanding vulnerabilities.');
  for (const item of outstanding) {
    console.error(
      `  [${item.severity}] ${item.advisory} ${item.title} (via ${item.package}) ${item.url ?? ''}`,
    );
  }
  console.error('Excluding documented accepted risk: ' + [...ACCEPTED_RISK].join(', '));
  return 1;
}

process.exit(runAudit());
