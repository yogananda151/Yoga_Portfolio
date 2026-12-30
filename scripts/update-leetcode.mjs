import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const OUTPUT_PATH = path.join(ROOT_DIR, 'leetcode-stats.json');
const USERNAME = process.env.LEETCODE_USERNAME || 'yogananda151';
const STRICT_FAIL = process.env.STRICT_LEETCODE_FAIL === 'true';

const QUERY = `
query userPublicStats($username: String!) {
  matchedUser(username: $username) {
    username
    profile {
      ranking
    }
    submitStatsGlobal {
      acSubmissionNum {
        difficulty
        count
      }
    }
  }
  userContestRanking(username: $username) {
    attendedContestsCount
    rating
    globalRanking
    topPercentage
  }
  recentAcSubmissionList(username: $username, limit: 5) {
    id
    title
    titleSlug
    timestamp
  }
}
`;

function loadExisting() {
  try {
    if (fs.existsSync(OUTPUT_PATH)) {
      return JSON.parse(fs.readFileSync(OUTPUT_PATH, 'utf8'));
    }
  } catch (err) {
    console.warn('Warning: could not parse existing leetcode-stats.json:', err.message);
  }
  return null;
}

function statsEqual(a, b) {
  if (!a || !b) return false;
  const keys = [
    'username',
    'totalSolved',
    'easySolved',
    'mediumSolved',
    'hardSolved',
    'contestRating',
    'attendedContests',
    'topPercentage',
    'globalRanking',
    'profileRanking'
  ];
  if (!keys.every((k) => a[k] === b[k])) return false;
  return JSON.stringify(a.recentSubmissions || []) === JSON.stringify(b.recentSubmissions || []);
}

async function main() {
  const existing = loadExisting();

  let res;
  try {
    res = await fetch('https://leetcode.com/graphql', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Referer: `https://leetcode.com/u/${USERNAME}/`,
        'User-Agent': 'Mozilla/5.0 (compatible; PortfolioStatsUpdater/1.0)'
      },
      body: JSON.stringify({
        query: QUERY,
        variables: { username: USERNAME }
      }),
      signal: AbortSignal.timeout(15000)
    });
  } catch (err) {
    console.warn(`LeetCode network request failed (${err.message}); keeping existing stats.`);
    if (STRICT_FAIL) process.exit(1);
    return;
  }

  if (!res.ok) {
    console.warn(`LeetCode API returned HTTP ${res.status}; keeping existing stats.`);
    if (STRICT_FAIL) process.exit(1);
    return;
  }

  let payload;
  try {
    payload = await res.json();
  } catch (err) {
    console.warn(`Invalid JSON from LeetCode (${err.message}); keeping existing stats.`);
    if (STRICT_FAIL) process.exit(1);
    return;
  }

  const matchedUser = payload?.data?.matchedUser;
  const acList = matchedUser?.submitStatsGlobal?.acSubmissionNum;
  if (!matchedUser || !Array.isArray(acList)) {
    console.warn('Unexpected LeetCode payload shape; keeping existing stats.');
    if (STRICT_FAIL) process.exit(1);
    return;
  }

  const byDiff = Object.fromEntries(acList.map((item) => [item.difficulty, Number(item.count)]));
  const totalSolved = byDiff.All;
  const easySolved = byDiff.Easy;
  const mediumSolved = byDiff.Medium;
  const hardSolved = byDiff.Hard;

  if (!Number.isFinite(totalSolved) || totalSolved <= 0) {
    console.warn('Invalid solved count received; keeping existing stats.');
    if (STRICT_FAIL) process.exit(1);
    return;
  }

  const recentRaw = payload?.data?.recentAcSubmissionList;
  const recentSubmissions = Array.isArray(recentRaw)
    ? recentRaw.slice(0, 5).map((item) => ({
        title: item.title,
        titleSlug: item.titleSlug,
        timestamp: Number(item.timestamp) || 0
      }))
    : existing?.recentSubmissions ?? [];

  const contest = payload?.data?.userContestRanking;
  const nextStats = {
    username: matchedUser.username || USERNAME,
    totalSolved,
    easySolved: Number.isFinite(easySolved) ? easySolved : existing?.easySolved ?? 0,
    mediumSolved: Number.isFinite(mediumSolved) ? mediumSolved : existing?.mediumSolved ?? 0,
    hardSolved: Number.isFinite(hardSolved) ? hardSolved : existing?.hardSolved ?? 0,
    contestRating: contest?.rating ? Math.round(Number(contest.rating)) : existing?.contestRating ?? null,
    attendedContests: contest?.attendedContestsCount ?? existing?.attendedContests ?? 0,
    topPercentage: contest?.topPercentage ? Number(contest.topPercentage) : existing?.topPercentage ?? null,
    globalRanking: contest?.globalRanking ?? existing?.globalRanking ?? null,
    profileRanking: matchedUser?.profile?.ranking ?? existing?.profileRanking ?? null,
    recentSubmissions,
    updatedAt: new Date().toISOString()
  };

  if (statsEqual(existing, nextStats)) {
    console.log(`No LeetCode stat changes for @${USERNAME} (${nextStats.totalSolved} solved, rating ${nextStats.contestRating}).`);
    return;
  }

  fs.writeFileSync(OUTPUT_PATH, JSON.stringify(nextStats, null, 2) + '\n', 'utf8');
  console.log(`Updated leetcode-stats.json for @${USERNAME}:`, nextStats);
}

main();
