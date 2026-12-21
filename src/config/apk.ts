/**
 * Pengaturan APK. Isi VITE_GITHUB_REPO dengan "USER/REPO" (repo tempat APK dirilis lewat GitHub Releases).
 * - Tombol unduh di halaman web mengarah ke halaman rilis terbaru (https://github.com/USER/REPO/releases/latest), bukan ke
 *   berkas .apk langsung, jadi link tidak perlu diganti tiap ada versi baru.
 * Kosong = memakai repo rilis bawaan yang sama dengan .github/workflows/apk.yml.
 */
const DEFAULT_REPO = 'zaxeonking/musicverse'

const rawRepo = (import.meta.env.VITE_GITHUB_REPO ?? '').trim().replace(/^https?:\/\/github\.com\//i, '').replace(/\/+$/, '')
export const GITHUB_REPO: string = /^[\w.-]+\/[\w.-]+$/.test(rawRepo) ? rawRepo : DEFAULT_REPO
export const APK_RELEASE_URL: string = `https://github.com/${GITHUB_REPO}/releases/latest`
/**
 * Unduh LANGSUNG APK versi terbaru (tanpa membuka halaman GitHub). GitHub mengalihkan `releases/latest/download/<nama berkas>`
 * ke aset rilis terbaru; namanya HARUS sama dengan yang diunggah workflow (`aurely.apk`). Repo rilis harus public.
 */
export const APK_DOWNLOAD_URL: string = `https://github.com/${GITHUB_REPO}/releases/latest/download/aurely.apk`
export const REPO_URL: string = `https://github.com/${GITHUB_REPO}`

/** Unduhan ditutup selama tahap pengembangan. Buka lagi dengan env VITE_DISTRIBUTION_PAUSED=false, lalu redeploy. */
export const DISTRIBUTION_PAUSED: boolean = (import.meta.env.VITE_DISTRIBUTION_PAUSED ?? 'true').trim().toLowerCase() === 'true'
