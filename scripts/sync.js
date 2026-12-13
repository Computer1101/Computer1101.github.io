// scripts/sync.js
// Sync video data from Bilibili into data.json / data.js.
// Usage: node scripts/sync.js
// 1. Tries the space arc/search API with cookies from bili_credential.json (if present).
// 2. Falls back to reading the existing data.json and refreshing stats via /x/web-interface/view.
// 3. Downloads any missing covers and writes data.json + data.js.
const fs = require('fs');
const path = require('path');

const UID = '2022315207';
const ROOT = path.join(__dirname, '..');
const DATA_JSON = path.join(ROOT, 'data.json');
const DATA_JS = path.join(ROOT, 'data.js');
const ASSETS = path.join(ROOT, 'assets');
const CRED_PATH = path.join(process.env.USERPROFILE || process.env.HOME || '', '.dsh', 'bili-duty', 'bili_credential.json');
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120 Safari/537.36';

function cookies() {
  try {
    const c = JSON.parse(fs.readFileSync(CRED_PATH, 'utf8').replace(/^\uFEFF/, ''));
    return 'SESSDATA=' + c.sessdata + '; bili_jct=' + c.bili_jct + '; buvid3=' + c.buvid3 + '; DedeUserID=' + c.dedeuserid;
  } catch (e) { return ''; }
}

async function getJSON(url, headers = {}) {
  const r = await fetch(url, { headers: { 'User-Agent': UA, 'Referer': 'https://space.bilibili.com/' + UID, ...headers } });
  const t = await r.text();
  try { return JSON.parse(t); } catch (e) { return null; }
}

function fmtDur(sec) {
  if (typeof sec === 'number') return Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0');
  return sec;
}

async function discoverBVIDs() {
  const ids = new Set();
  // Bilibili's space arc/search API is usually captcha/rate-limited; use the public
  // search API, which returns mixed authors, and keep only videos owned by UID.
  const keywords = ['计算机1101'];
  for (const kw of keywords) {
    for (const order of ['pubdate', 'click', 'totalrank']) {
      for (let pn = 1; pn <= 5; pn++) {
        const u = 'https://api.bilibili.com/x/web-interface/search/type?search_type=video&keyword=' + encodeURIComponent(kw) + '&order=' + order + '&page=' + pn;
        const j = await getJSON(u, { Referer: 'https://www.bilibili.com/' });
        if (!j || j.code !== 0 || !j.data || !Array.isArray(j.data.result)) break;
        for (const v of j.data.result) {
          if (v.mid == UID && v.bvid) ids.add(v.bvid);
        }
        if (j.data.result.length < 20) break;
        await new Promise(r => setTimeout(r, 300));
      }
    }
  }
  return ids;
}

async function refreshVideo(bvid, existing) {
  const j = await getJSON('https://api.bilibili.com/x/web-interface/view?bvid=' + bvid, { Referer: 'https://www.bilibili.com/' });
  if (!j || j.code !== 0 || !j.data || j.data.owner && j.data.owner.mid != UID) return existing;
  const v = j.data;
  const cover = 'assets/cover-' + bvid + '.webp';
  if (v.pic && !fs.existsSync(path.join(ASSETS, 'cover-' + bvid + '.webp'))) {
    try {
      const r = await fetch(v.pic.replace(/^http:/, 'https:') + '@480w_300h_1c.webp', { headers: { 'User-Agent': UA, Referer: 'https://space.bilibili.com/' + UID } });
      const buf = Buffer.from(await r.arrayBuffer());
      if (r.ok && buf.length > 1000) fs.writeFileSync(path.join(ASSETS, 'cover-' + bvid + '.webp'), buf);
    } catch (e) {}
  }
  return {
    bvid, title: v.title, play: v.stat ? v.stat.view : 0,
    danmaku: v.stat ? v.stat.danmaku : 0, review: v.stat ? v.stat.reply : 0,
    duration: fmtDur(v.duration), pubdate: v.pubdate, cover,
    url: 'https://www.bilibili.com/video/' + bvid + '/', desc: v.desc || ''
  };
}

(async () => {
  if (!fs.existsSync(DATA_JSON)) { console.error('data.json not found'); process.exit(1); }
  const data = JSON.parse(fs.readFileSync(DATA_JSON, 'utf8'));
  const byBvid = new Map(data.videos.map(v => [v.bvid, v]));

  const discovered = await discoverBVIDs();
  console.log('Discovered ' + discovered.size + ' video IDs from space API');
  // Refresh every known video (play counts etc.).
  for (const bvid of byBvid.keys()) {
    const fresh = await refreshVideo(bvid, byBvid.get(bvid));
    byBvid.set(bvid, fresh);
    await new Promise(r => setTimeout(r, 250));
  }
  // Add newly discovered ones.
  for (const bvid of discovered) {
    if (!byBvid.has(bvid)) byBvid.set(bvid, await refreshVideo(bvid, null));
    await new Promise(r => setTimeout(r, 250));
  }
  data.videos = [...byBvid.values()].sort((a, b) => b.pubdate - a.pubdate);
  data.profile.syncedAt = new Date().toISOString();
  fs.writeFileSync(DATA_JSON, JSON.stringify(data, null, 2));
  fs.writeFileSync(DATA_JS, 'window.SITE_DATA = ' + JSON.stringify(data) + ';');
  console.log('Synced ' + data.videos.length + ' videos at ' + new Date().toISOString());
})();
