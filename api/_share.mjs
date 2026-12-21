// Pustaka bersama untuk halaman tautan bagikan /p/<kode> (api/p.mjs, runtime Node) dan poster pratinjau /api/og (api/og.mjs, edge).
// Awalan "_" supaya Vercel tidak menjadikannya fungsi sendiri. Murni fetch + string, jalan di Node maupun edge.
//
// Env Vercel (server saja, JANGAN diawali VITE_):
//   SHARE_API_URL       = https://api.aurely.my.id        tautan tanpa akun (awalan "a"), server Aurely; bawaan alamat ini
//   FIREBASE_API_KEY    = AIza...                         tautan akun (awalan "u"), dokumen Firestore sharedPlaylists/<kode>
//   FIREBASE_PROJECT_ID = aurely-id                  bawaan aurely-id

export const CODE_RE = /^[au][2-9a-hjkmnp-z]{9}$/; // sama dengan ShareCode.kt
export const SITE = 'https://aurely.my.id';

export function isValidCode(code) {
  return typeof code === 'string' && CODE_RE.test(code);
}

/** Ambil kode dari query (?code=...), huruf kecil; '' bila tidak sah. */
export function normalizeCode(raw) {
  const s = String(Array.isArray(raw) ? raw[0] : raw || '').toLowerCase();
  return isValidCode(s) ? s : '';
}

/**
 * Ambil playlist bagikan.
 * Hasil: { status: 'ok', title, tracks } | { status: 'not_found' | 'busy' | 'unconfigured' | 'error' }.
 * tracks = [{ title, artist, cover }] (cover hanya https://, selain itu null).
 */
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

/** Kunci pendek dari aplikasi: t judul, a artis, c sampul. Lagu tanpa judul dilewati; null bila tidak ada satu pun. */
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

/** Ringkasan untuk poster. Satu lagu = kartu lagu (judul + artis); lebih dari satu = kartu playlist. */
export function summarize({ title, tracks }) {
  const count = tracks.length;
  const cover = (tracks.find((t) => t.cover) || {}).cover || null;
  // Sampul berbeda untuk kipas di poster playlist: `candidates` (maks. 12, cadangan bila ada yang rusak) dan `covers` (3 pertama,
  // kurang dari 3 diulang berurutan supaya sampul samping tidak kosong; samakan dengan fanCovers() di aplikasi).
  const candidates = uniqueCovers(tracks, 12);
  const covers = padFan(candidates.slice(0, 3));
  if (count === 1) {
    return { kind: 'song', label: 'NOW PLAYING', title: tracks[0].title, subtitle: tracks[0].artist, count, cover, covers, candidates };
  }
  return { kind: 'playlist', label: 'PLAYLIST', title, subtitle: `${count} lagu`, count, cover, covers, candidates };
}

/** Alamat sampul berbeda urut dari lagu pertama (maks. [limit]). YouTube `vi_webp/...webp` diganti `vi/...jpg` (webp tidak didukung pembuat poster). */
export function uniqueCovers(tracks, limit) {
  const out = [];
  for (const t of tracks) {
    const u = t.cover ? t.cover.replace(/\/vi_webp\/([^/?]+)\/([a-z0-9_]+)\.webp/i, '/vi/$1/$2.jpg') : null;
    if (u && !out.includes(u)) out.push(u);
    if (out.length === limit) break;
  }
  return out;
}

/** Isi sampai 3 sampul: [A] -> [A,A,A], [A,B] -> [A,B,A]; kosong tetap kosong. */
export function padFan(list) {
  if (!list.length) return [];
  return Array.from({ length: 3 }, (_, i) => list[i % list.length]);
}

export const esc = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);
