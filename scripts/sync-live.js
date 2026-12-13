// scripts/sync-live.js
// Pull live creator stats from Bilibili (member center) and refresh video stats.
// Cookie comes from env BILI_COOKIE (JSON) or ~/.dsh/bili-duty/bili_credential.json.
// Usage: node scripts/sync-live.js [--no-videos]
const fs = require('fs');
const path = require('path');

const UID = '2022315207';
const ROOT = path.join(__dirname, '..');
const DATA_JSON = path.join(ROOT, 'data.json');
const DATA_JS = path.join(ROOT, 'data.js');
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36';
const NO_VIDEOS = process.argv.includes('--no-videos');

function credential() {
  if (process.env.BILI_COOKIE) {
    try { return JSON.parse(process.env.BILI_COOKIE); } catch (e) {}
    return { cookie: process.env.BILI_COOKIE };
  }
  try {
    const p = path.join(process.env.USERPROFILE || process.env.HOME || '', '.dsh', 'bili-duty', 'bili_credential.json');
    return JSON.parse(fs.readFileSync(p, 'utf8').replace(/^\uFEFF/, ''));
  } catch (e) { return null; }
}

const cred = credential();
const COOKIE = cred
  ? (cred.cookie || ('SESSDATA=' + cred.sessdata + '; bili_jct=' + cred.bili_jct + '; buvid3=' + cred.buvid3 + '; DedeUserID=' + cred.dedeuserid))
  : '';

async function getJSON(url, referer) {
  const headers = { 'User-Agent': UA, 'Referer': referer || ('https://space.bilibili.com/' + UID) };
  if (COOKIE) headers.Cookie = COOKIE;
  for (let i = 0; i < 3; i++) {
    try {
      const r = await fetch(url, { headers });
      const t = await r.text();
      try { return JSON.parse(t); } catch (e) { return null; }
    } catch (e) { await new Promise(r => setTimeout(r, 500)); }
  }
  return null;
}

(async () => {
  const data = JSON.parse(fs.readFileSync(DATA_JSON, 'utf8'));
  const p = data.profile;

  // 1) creator-center totals (needs login cookie)
  const st = await getJSON('https://member.bilibili.com/x/web/index/stat', 'https://member.bilibili.com/');
  const d = st && st.code === 0 ? st.data : null;
  if (d) {
    p.fans = d.total_fans;
    p.likes = d.total_like;
    p.plays = d.total_click;
    p.coins = d.total_coin;
    p.danmaku = d.total_dm;
    p.replies = d.total_reply;
    p.favs = d.total_fav;
    p.shares = d.total_share;
    p.deltas = {
      plays: d.incr_click, replies: d.incr_reply, danmaku: d.incr_dm, coins: d.inc_coin,
      likes: d.inc_like, shares: d.inc_share, favs: d.inc_fav, fans: d.incr_fans
    };
  } else {
    console.log('WARN: creator stat failed, falling back to public endpoints');
    const rel = await getJSON('https://api.bilibili.com/x/relation/stat?vmid=' + UID);
    if (rel && rel.code === 0 && rel.data) { p.fans = rel.data.follower; p.following = rel.data.following; }
  }

  // 1b) submission counts from creator center
  const ar = await getJSON('https://member.bilibili.com/x/web/archives?status=is_pubing,pubed,not_pubed&pn=1&ps=1', 'https://member.bilibili.com/');
  if (ar && ar.code === 0 && ar.data && ar.data.class) {
    const c = ar.data.class;
    p.archiveCount = (c.pubed || 0) + (c.not_pubed || 0) + (c.is_pubing || 0);
    p.pubedCount = c.pubed || 0;
  }

  // 2) following (public)
  const rel2 = await getJSON('https://api.bilibili.com/x/relation/stat?vmid=' + UID);
  if (rel2 && rel2.code === 0 && rel2.data) p.following = rel2.data.following;

  // 3) video stats
  if (!NO_VIDEOS) {
    for (const v of data.videos) {
      const j = await getJSON('https://api.bilibili.com/x/web-interface/view?bvid=' + v.bvid, 'https://www.bilibili.com/');
      if (j && j.code === 0 && j.data) {
        const s = j.data.stat || {};
        v.play = s.view || v.play;
        v.danmaku = s.danmaku || v.danmaku;
        v.review = s.reply || v.review;
        v.like = s.like || v.like;
        v.fav = s.favorite || v.fav;
        v.coin = s.coin || v.coin;
        v.title = j.data.title || v.title;
      }
      await new Promise(r => setTimeout(r, 120));
    }
  }

  p.syncedAt = new Date().toISOString();
  p.source = 'bilibili-creator-api';
  fs.writeFileSync(DATA_JSON, JSON.stringify(data, null, 2));
  fs.writeFileSync(DATA_JS, 'window.SITE_DATA = ' + JSON.stringify(data) + ';');
  console.log('SYNCED fans=' + p.fans + ' likes=' + p.likes + ' plays=' + p.plays + ' videos=' + data.videos.length + ' at ' + p.syncedAt);
})();
