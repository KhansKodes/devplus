const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

export function getHealthScore(repo, now = new Date()) {
  if (!repo || typeof repo !== 'object') return { score: 0, label: 'High Risk', tone: 'red' };
  const pushedAt = new Date(repo.pushed_at).getTime();
  const ageDays = Number.isFinite(pushedAt)
    ? Math.max(0, (now.getTime() - pushedAt) / 86400000)
    : 730;
  const freshness =
    ageDays <= 7
      ? 40
      : ageDays <= 30
        ? 34
        : ageDays <= 90
          ? 26
          : ageDays <= 180
            ? 18
            : ageDays <= 365
              ? 9
              : 0;
  const stars = Math.max(0, Number(repo.stargazers_count) || 0);
  const issues = Math.max(0, Number(repo.open_issues_count) || 0);
  const popularity = clamp(Math.log10(stars + 1) / 5, 0, 1) * 20;
  const issuePressure = 15 * (1 - clamp(issues / Math.max(20, stars * 0.2), 0, 1));
  const licensed = repo.license?.spdx_id && repo.license.spdx_id !== 'NOASSERTION';
  let score = Math.round(freshness + popularity + issuePressure + (licensed ? 25 : 0));
  if (repo.archived) score = Math.min(score, 20);
  score = clamp(score, 0, 100);
  const label = score >= 70 ? 'Thriving' : score >= 40 ? 'Maintenance Mode' : 'High Risk';
  const tone = score >= 70 ? 'green' : score >= 40 ? 'amber' : 'red';
  return { score, label, tone, ageDays: Math.round(ageDays) };
}
