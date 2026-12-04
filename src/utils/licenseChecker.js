const PERMISSIVE = /^(MIT|Apache-2\.0|BSD-[23]-Clause|ISC|Unlicense|0BSD|CC0-1\.0)$/i;
const COPYLEFT = /^(AGPL|GPL)(-|\b)/i;
const WEAK_COPYLEFT = /^(LGPL|MPL|EPL|CDDL)(-|\b)/i;

export function getLicenseKind(repo) {
  const spdx = repo?.license?.spdx_id;
  if (!spdx || spdx === 'NOASSERTION') return 'unknown';
  if (PERMISSIVE.test(spdx)) return 'permissive';
  if (COPYLEFT.test(spdx)) return 'strong-copyleft';
  if (WEAK_COPYLEFT.test(spdx)) return 'weak-copyleft';
  return 'other';
}

export function checkLicenses(repos = []) {
  const kinds = new Set(repos.map(getLicenseKind));
  const warnings = [];
  const unlicensed = repos.filter((repo) => getLicenseKind(repo) === 'unknown');
  if (unlicensed.length)
    warnings.push({
      severity: 'high',
      title: 'Missing or unrecognized license',
      detail: `${unlicensed.length} repository(s) lack a recognized SPDX license. Public source code is not automatically licensed for reuse.`,
    });
  if (kinds.has('strong-copyleft') && kinds.has('permissive'))
    warnings.push({
      severity: 'medium',
      title: 'Mixed strong copyleft and permissive licenses',
      detail:
        'GPL/AGPL terms can impose source-disclosure or distribution obligations when code is combined. MIT/Apache code can often be used alongside GPL code; compatibility depends on exact versions, combination and distribution.',
    });
  if (kinds.has('weak-copyleft') && kinds.has('permissive'))
    warnings.push({
      severity: 'low',
      title: 'Review weak copyleft obligations',
      detail:
        'MPL/LGPL/EPL-style licenses can require notices or source availability for covered files or libraries.',
    });
  return warnings;
}
