export const SITE_NAME = 'Aurely'

export const LEGAL_UPDATED = '23 Desember 2026'

export const CONTACT_EMAIL: string = (import.meta.env.VITE_CONTACT_EMAIL ?? '').trim()

export const MAKER_NAME = 'ZIKZZZ.DEV'

/** Tempel link Saweria/Trakteer di sini. Selama kosong, tautan dukungan tidak tampil. */
export const DONATE_URL: string = ''

export const MAKER_LINKS: ReadonlyArray<readonly [string, string]> = [
  ['Instagram', 'https://www.instagram.com/azrix.dev'],
  ['TikTok', 'https://www.tiktok.com/@azrix_xxx'],
  ['Telegram', 'https://t.me/azrix_dev'],
]

export const SOURCE_LINKS: ReadonlyArray<readonly [string, string]> = [
  ['Kode sumber app', 'https://github.com/zaxeonking/aurelyid'],
  ['Kode sumber web', 'https://github.com/zaxeonking/aurely'],
]
