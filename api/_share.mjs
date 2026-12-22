export const CODE_RE = /^[au][2-9a-hjkmnp-z]{9}$/;
export const SITE = 'https://aurely.my.id';

export function isValidCode(code) {
  return typeof code === 'string' && CODE_RE.test(code);
}

export function normalizeCode(raw) {
  const s = String(Array.isArray(raw) ? raw[0] : raw || '').toLowerCase();
  return isValidCode(s) ? s : '';
}

export async function loadShared(code, env) {
  if (!isValidCode(code)) return { status: 'not_found' };
  try {
    return code[0] === 'u' ? await fromFirestore(code, env) : await fromAurely(code, env);
  } catch {
    return { status: 'error' };
  }
}

async function fromAurely(code, env) {
  const base = String(env.SHARE_API_URL || 'https://api.aurely.my.id').trim().replace(/\/+$/, '');
  if (!base.startsWith('https://')) return { status: 'unconfigured' };
  const r = await fetch(`${base}/v1/together/share/get?code=${encodeURIComponent(code)}`, {
    headers: { accept: 'application/json' },
    signal: AbortSignal.timeout(8000),
  });
  const j = await r.json().catch(() => null);
  if (j && j.ok === true && typeof j.title === 'string') {
    const tracks = parseTracks(j.tracks);
    return tracks ? { status: 'ok', title: j.title.trim(), tracks } : { status: 'error' };
  }
  if (j && (j.error === 'not_found' || j.error === 'invalid_code')) return { status: 'not_found' };
  if (j && j.error === 'rate_limited') return { status: 'busy' };
  return { status: 'error' };
}

async function fromFirestore(code, env) {
  const project = String(env.FIREBASE_PROJECT_ID || 'aurely-id').trim();
  const apiKey = String(env.FIREBASE_API_KEY || '').trim();
  if (!apiKey) return { status: 'unconfigured' };
  const url =
    `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(project)}` +
    `/databases/(default)/documents/sharedPlaylists/${code}?key=${encodeURIComponent(apiKey)}`;
  const r = await fetch(url, { headers: { accept: 'application/json' }, signal: AbortSignal.timeout(8000) });
  if (r.status === 404) return { status: 'not_found' };
  if (r.status === 429) return { status: 'busy' };
  if (!r.ok) return { status: 'error' };
  const j = await r.json();
  const title = j?.fields?.title?.stringValue;
  const raw = j?.fields?.tracks?.stringValue;
  if (typeof title !== 'string' || typeof raw !== 'string') return { status: 'error' };
  const tracks = parseTracks(JSON.parse(raw));
  return tracks ? { status: 'ok', title: title.trim(), tracks } : { status: 'error' };
}

export function parseTracks(raw) {
  if (!Array.isArray(raw)) return null;
  const out = [];
  for (const t of raw) {
    if (!t || typeof t.t !== 'string' || !t.t.trim()) continue;
    out.push({
      title: t.t.trim(),
      artist: typeof t.a === 'string' ? t.a.trim() : '',
      cover: typeof t.c === 'string' && t.c.startsWith('https://') ? t.c : null,
    });
  }
  return out.length ? out : null;
}

export function summarize({ title, tracks }) {
  const count = tracks.length;
  const cover = (tracks.find((t) => t.cover) || {}).cover || null;
  const candidates = uniqueCovers(tracks, 12);
  const covers = padFan(candidates.slice(0, 3));
  if (count === 1) {
    return { kind: 'song', label: 'NOW PLAYING', title: tracks[0].title, subtitle: tracks[0].artist, count, cover, covers, candidates };
  }
  return { kind: 'playlist', label: 'PLAYLIST', title, subtitle: `${count} lagu`, count, cover, covers, candidates };
}

export function uniqueCovers(tracks, limit) {
  const out = [];
  for (const t of tracks) {
    const u = t.cover ? t.cover.replace(/\/vi_webp\/([^/?]+)\/([a-z0-9_]+)\.webp/i, '/vi/$1/$2.jpg') : null;
    if (u && !out.includes(u)) out.push(u);
    if (out.length === limit) break;
  }
  return out;
}

export function padFan(list) {
  if (!list.length) return [];
  return Array.from({ length: 3 }, (_, i) => list[i % list.length]);
}

export const esc = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);
