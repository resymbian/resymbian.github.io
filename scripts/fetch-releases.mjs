import fs from 'node:fs/promises';
import path from 'node:path';

const PROJECTS = [
  {
    repo: 'ResyGram',
    name: 'ResyGram',
    category: 'Messaging',
    description: 'Telegram client for J2ME / Symbian (direct MTProto, no proxy).',
    notes: 'Install the .jar. Optional: NotiHelper for background notifications.'
  },
  {
    repo: 'SymCord',
    name: 'SymCord',
    category: 'Messaging',
    description: 'Discord client for Symbian S60v3 / J2ME with emojis and reactions.',
    notes: 'Requires nnproject TLS 1.2 patch on S60v3.'
  },
  {
    repo: 'NotiHelper',
    name: 'NotiHelper',
    category: 'System',
    description: 'Background notification helper for ResyGram and SymCord.',
    notes: 'Requires hacked Symbian (installserver / Open4All).'
  },
  {
    repo: 'STube',
    name: 'STube',
    category: 'Media',
    description: 'YouTube client via S60Tube with RealPlayer video & MP3 audio player.',
    notes: 'Install the .jar.'
  },
  {
    repo: 'SymTimer',
    name: 'SymTimer',
    category: 'Utilities',
    description: 'Countdown timer and stopwatch with laps and alarm.',
    notes: 'Install the .jar.'
  },
  {
    repo: 'SymFeed',
    name: 'SymFeed',
    category: 'Utilities',
    description: 'Lightweight RSS/Atom feed reader for S60 / J2ME.',
    notes: 'HTTPS feeds require nnproject TLS 1.2 patch.'
  },
  {
    repo: 'Sym2FA',
    name: 'Sym2FA',
    category: 'Utilities',
    description: 'HOTP/TOTP 2FA authenticator with QR scanner and bulk .txt import.',
    notes: 'Install the .jar.'
  },
  {
    repo: 'Snake',
    name: 'Snake',
    category: 'Games',
    description: 'Classic Snake game for keypad phones.',
    notes: 'Install the .jar.'
  },
  {
    repo: 'TaskAdmin',
    name: 'TaskAdmin',
    category: 'System',
    description: 'Native S60 task manager and "mark all Inbox read" utility.',
    notes: 'Requires hacked Symbian (installserver / Open4All).'
  },
  {
    repo: 'sydb',
    name: 'sydb',
    category: 'System',
    description: 'adb-like bridge for Symbian over Bluetooth RFCOMM or Wi-Fi.',
    notes: 'Install .sisx on phone (hacked Symbian) + CLI package on Linux.'
  }
];

const headers = {
  Accept: 'application/vnd.github+json',
  'User-Agent': 'resymbian-site-builder'
};
if (process.env.GITHUB_TOKEN) {
  headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
}

function keepAsset(name) {
  return /\.(jar|jad|sisx|sis|deb|rpm|pkg\.tar\.zst)$/i.test(name);
}

async function fetchProject(project) {
  const url = `https://api.github.com/repos/resymbian/${project.repo}/releases?per_page=1`;
  try {
    const res = await fetch(url, { headers });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    const list = await res.json();
    const rel = Array.isArray(list) ? list[0] : null;
    if (!rel) {
      return { ...project, tag: null, publishedAt: null, assets: [] };
    }
    const assets = (rel.assets || [])
      .filter((a) => keepAsset(a.name))
      .map((a) => ({
        name: a.name,
        size: a.size,
        url: a.browser_download_url
      }));
    return {
      ...project,
      tag: rel.tag_name,
      publishedAt: rel.published_at ? rel.published_at.slice(0, 10) : null,
      assets
    };
  } catch (err) {
    console.warn(`Warning: failed to fetch ${project.repo}: ${err.message}`);
    return { ...project, tag: null, publishedAt: null, assets: [] };
  }
}

const results = [];
for (const p of PROJECTS) {
  results.push(await fetchProject(p));
}

const outPath = path.resolve('src/data/releases.json');
await fs.mkdir(path.dirname(outPath), { recursive: true });
await fs.writeFile(
  outPath,
  JSON.stringify({ generatedAt: new Date().toISOString().slice(0, 10), projects: results }, null, 2) + '\n'
);
console.log(`Wrote ${results.length} projects to ${outPath}`);
