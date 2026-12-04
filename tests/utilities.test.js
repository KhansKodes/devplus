import test from 'node:test';
import assert from 'node:assert/strict';
import { getHealthScore } from '../src/utils/healthScore.js';
import { checkLicenses, getLicenseKind } from '../src/utils/licenseChecker.js';

const now = new Date('2026-11-16T12:00:00Z');
const repo = (spdx) => ({ license: spdx ? { spdx_id: spdx } : null });

test('recent, popular, licensed project scores as thriving', () => {
  const result = getHealthScore(
    {
      pushed_at: '2026-11-15T12:00:00Z',
      stargazers_count: 80000,
      open_issues_count: 3,
      license: { spdx_id: 'MIT' },
      archived: false,
    },
    now,
  );
  assert.equal(result.label, 'Thriving');
  assert.ok(result.score >= 90 && result.score <= 100);
});

test('archived projects never score above 20', () => {
  const result = getHealthScore(
    {
      pushed_at: now.toISOString(),
      stargazers_count: 100000,
      open_issues_count: 0,
      license: { spdx_id: 'MIT' },
      archived: true,
    },
    now,
  );
  assert.ok(result.score <= 20);
  assert.equal(result.label, 'High Risk');
});

test('unknown dates and absent SPDX identifiers do not crash', () => {
  assert.ok(
    getHealthScore({ pushed_at: null, stargazers_count: 0, license: null }, now).score >= 0,
  );
});

test('license classifications and obligation warnings', () => {
  assert.equal(getLicenseKind(repo('MIT')), 'permissive');
  assert.equal(getLicenseKind(repo('GPL-3.0')), 'strong-copyleft');
  assert.equal(getLicenseKind(repo('MPL-2.0')), 'weak-copyleft');
  assert.equal(getLicenseKind(repo('NOASSERTION')), 'unknown');
  const warnings = checkLicenses([repo('MIT'), repo('GPL-3.0'), repo(null)]);
  assert.equal(warnings.length, 2);
  assert.ok(warnings.some((warning) => warning.severity === 'high'));
  assert.ok(warnings.some((warning) => warning.severity === 'medium'));
});

test('compatible permissive licenses alone do not raise conflict warnings', () => {
  assert.deepEqual(checkLicenses([repo('MIT'), repo('Apache-2.0')]), []);
});
