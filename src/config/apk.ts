const DEFAULT_REPO = 'zaxeonking/aurelyid'

const rawRepo = (import.meta.env.VITE_GITHUB_REPO ?? '').trim().replace(/^https?:\/\/github\.com\//i, '').replace(/\/+$/, '')
export const GITHUB_REPO: string = /^[\w.-]+\/[\w.-]+$/.test(rawRepo) ? rawRepo : DEFAULT_REPO
export const APK_RELEASE_URL: string = `https://github.com/${GITHUB_REPO}/releases/latest`
export const APK_DOWNLOAD_URL: string = `https://github.com/${GITHUB_REPO}/releases/latest/download/aurely.apk`
export const REPO_URL: string = `https://github.com/${GITHUB_REPO}`

export const DISTRIBUTION_PAUSED: boolean = (import.meta.env.VITE_DISTRIBUTION_PAUSED ?? 'true').trim().toLowerCase() === 'true'
