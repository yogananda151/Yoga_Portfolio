import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const OUTPUT_PATH = path.join(ROOT_DIR, 'github-stats.json');
const USERNAME = process.env.GITHUB_USERNAME || 'yogananda151';
const TOKEN = process.env.GITHUB_TOKEN || '';
const STRICT_FAIL = process.env.STRICT_GITHUB_FAIL === 'true';

function loadExisting() {
  try {
    if (fs.existsSync(OUTPUT_PATH)) {
      return JSON.parse(fs.readFileSync(OUTPUT_PATH, 'utf8'));
    }
  } catch (err) {
    console.warn('Warning: could not parse existing github-stats.json:', err.message);
  }
  return null;
}

async function fetchJson(url) {
  const headers = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'PortfolioStatsUpdater/1.0'
  };
  if (TOKEN) {
    headers.Authorization = `Bearer ${TOKEN}`;
  }
  const res = await fetch(url, {
    headers,
    signal: AbortSignal.timeout(15000)
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} for ${url}`);
  }
  return res.json();
}

function summarizeEvent(ev) {
  const repoName = ev.repo?.name || `${USERNAME}/repo`;
  const repoUrl = `https://github.com/${repoName}`;
  const createdAt = ev.created_at || '';

  if (ev.type === 'PushEvent') {
    const commits = ev.payload?.commits || [];
    const latestMsg = commits.length ? commits[commits.length - 1].message.split('\n')[0] : '';
    const count = ev.payload?.size || commits.length || 1;
    const branch = String(ev.payload?.ref || '').replace('refs/heads/', '');
    const title = latestMsg
      ? `${repoName}: ${latestMsg}`
      : `Pushed ${count} commit${count === 1 ? '' : 's'} to ${repoName}${branch ? ` (${branch})` : ''}`;
    return { type: 'Push', title, repo: repoName, url: repoUrl, createdAt };
  }

  if (ev.type === 'PullRequestEvent') {
    const action = ev.payload?.action || 'updated';
    const prTitle = ev.payload?.pull_request?.title;
    const title = prTitle
      ? `PR (${action}) in ${repoName}: ${prTitle}`
      : `${action.charAt(0).toUpperCase() + action.slice(1)} pull request in ${repoName}`;
    return {
      type: 'Pull Request',
      title,
      repo: repoName,
      url: ev.payload?.pull_request?.html_url || repoUrl,
      createdAt
    };
  }

  if (ev.type === 'CreateEvent') {
    const refType = ev.payload?.ref_type || 'branch';
    const ref = ev.payload?.ref ? ` "${ev.payload.ref}"` : '';
    return {
      type: 'Create',
      title: `Created ${refType}${ref} in ${repoName}`,
      repo: repoName,
      url: repoUrl,
      createdAt
    };
  }

  if (ev.type === 'IssuesEvent') {
    const action = ev.payload?.action || 'updated';
    return {
      type: 'Issue',
      title: `${action.charAt(0).toUpperCase() + action.slice(1)} issue in ${repoName}`,
      repo: repoName,
      url: ev.payload?.issue?.html_url || repoUrl,
      createdAt
    };
  }

  if (ev.type === 'ForkEvent') {
    return { type: 'Fork', title: `Forked ${repoName}`, repo: repoName, url: repoUrl, createdAt };
  }

  return { type: ev.type.replace('Event', ''), title: `Activity in ${repoName}`, repo: repoName, url: repoUrl, createdAt };
}

function statsEqual(a, b) {
  if (!a || !b) return false;
  return (
    a.username === b.username &&
    a.publicRepos === b.publicRepos &&
    a.followers === b.followers &&
    a.following === b.following &&
    a.totalStars === b.totalStars &&
    JSON.stringify(a.repos || []) === JSON.stringify(b.repos || []) &&
    JSON.stringify(a.recentActivity || []) === JSON.stringify(b.recentActivity || [])
  );
}

async function main() {
  const existing = loadExisting();

  let user, allRepos, events;
  try {
    [user, allRepos, events] = await Promise.all([
      fetchJson(`https://api.github.com/users/${USERNAME}`),
      fetchJson(`https://api.github.com/users/${USERNAME}/repos?sort=pushed&per_page=100`),
      fetchJson(`https://api.github.com/users/${USERNAME}/events/public?per_page=20`)
    ]);
  } catch (err) {
    console.warn(`GitHub API sync failed (${err.message}); keeping existing stats.`);
    if (STRICT_FAIL) process.exit(1);
    return;
  }

  if (!user || !Array.isArray(allRepos)) {
    console.warn('Unexpected GitHub payload shape; keeping existing stats.');
    if (STRICT_FAIL) process.exit(1);
    return;
  }

  const totalStars = allRepos.reduce((sum, r) => sum + (Number(r.stargazers_count) || 0), 0);
  const ownedRepos = allRepos.filter((r) => !r.fork);
  const topRepos = (ownedRepos.length ? ownedRepos : allRepos).slice(0, 6).map((r) => ({
    name: r.name,
    language: r.language || 'Code',
    description: r.description || 'Engineering project repository on GitHub.',
    stars: Number(r.stargazers_count) || 0,
    forks: Number(r.forks_count) || 0,
    html_url: r.html_url,
    pushed_at: r.pushed_at ? String(r.pushed_at).slice(0, 10) : ''
  }));

  const recentActivity = Array.isArray(events)
    ? events
        .filter((ev) => ['PushEvent', 'PullRequestEvent', 'CreateEvent', 'IssuesEvent', 'ForkEvent'].includes(ev.type))
        .slice(0, 5)
        .map(summarizeEvent)
    : existing?.recentActivity ?? [];

  const nextStats = {
    username: user.login || USERNAME,
    publicRepos: Number(user.public_repos) || existing?.publicRepos || topRepos.length,
    followers: Number(user.followers) ?? existing?.followers ?? 0,
    following: Number(user.following) ?? existing?.following ?? 0,
    totalStars,
    repos: topRepos,
    recentActivity,
    updatedAt: new Date().toISOString()
  };

  if (statsEqual(existing, nextStats)) {
    console.log(`No GitHub stat changes for @${USERNAME} (${nextStats.publicRepos} repos, ${nextStats.totalStars} stars).`);
    return;
  }

  fs.writeFileSync(OUTPUT_PATH, JSON.stringify(nextStats, null, 2) + '\n', 'utf8');
  console.log(`Updated github-stats.json for @${USERNAME}: ${nextStats.publicRepos} repos, ${nextStats.totalStars} stars.`);
}

main();
