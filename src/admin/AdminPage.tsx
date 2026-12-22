import { initializeApp } from 'firebase/app'
import { getAuth, GoogleAuthProvider, onAuthStateChanged, signInWithPopup, signOut, type Auth, type User } from 'firebase/auth'
import { useEffect, useState } from 'react'
import Chat from './Chat'
import Inbox from './Inbox'

const API = import.meta.env.VITE_API_URL || 'https://api.aurely.my.id'
const KEY: string = import.meta.env.VITE_FIREBASE_API_KEY || ''
const auth: Auth | null = KEY
  ? getAuth(initializeApp({ apiKey: KEY, authDomain: 'aurely-id.firebaseapp.com', projectId: 'aurely-id' }))
  : null

const TYPES = ['announcement', 'artist_release', 'share_updated', 'together_invite', 'together_chat', 'friend_request', 'friend_accept', 'friend_reject', 'friend_message']
const box = 'w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-white outline-none'
const button = 'rounded-full bg-white px-5 py-3 font-semibold text-black disabled:opacity-40'

async function api(user: User, path: string, body?: unknown) {
  const res = await fetch(`${API}/v1/together/admin/${path}`, {
    method: body ? 'POST' : 'GET',
    headers: { authorization: `Bearer ${await user.getIdToken()}`, 'content-type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  })
  return { ok: res.ok, status: res.status, data: await res.json().catch(() => ({})) }
}

export default function AdminPage() {
  const [user, setUser] = useState<User | null>(null)
  const [allowed, setAllowed] = useState(false)
  const [tab, setTab] = useState<'push' | 'inbox' | 'chat'>('push')
  const [chatUid, setChatUid] = useState('')
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)
  const [type, setType] = useState(TYPES[0])
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [route, setRoute] = useState('')
  const [target, setTarget] = useState<'me' | 'uids' | 'all'>('me')
  const [uids, setUids] = useState('')

  useEffect(() => {
    if (!auth) return
    return onAuthStateChanged(auth, async (next) => {
      setUser(next)
      setAllowed(false)
      setNote('')
      if (!next) return
      try {
        const r = await api(next, 'me')
        setAllowed(r.ok)
        if (r.status === 403) setNote(`Akun ini bukan admin. UID: ${next.uid}`)
        else if (!r.ok) setNote(`Server menolak (${r.status}).`)
      } catch {
        setNote('Server tidak bisa dihubungi.')
      }
    })
  }, [])

  async function send() {
    if (!user) return
    if (target === 'all' && !window.confirm('Kirim ke SEMUA pengguna?')) return
    const list = target === 'me' ? [user.uid] : target === 'uids' ? uids.split(/[\s,]+/).filter(Boolean) : undefined
    setBusy(true)
    setNote('')
    try {
      const r = await api(user, 'push', { type, title, body, route, uids: list })
      if (!r.ok) setNote(`Gagal: ${r.data.error ?? r.status}`)
      else if (r.data.mode === 'topic') setNote('Terkirim ke semua.')
      else setNote(`Terkirim ${r.data.sent} dari ${r.data.targets} perangkat.`)
    } catch {
      setNote('Server tidak bisa dihubungi.')
    }
    setBusy(false)
  }

  return (
    <main className="min-h-screen bg-black px-4 py-10 text-white">
      <div className="mx-auto flex max-w-md flex-col gap-3">
        <h1 className="text-2xl font-bold">Aurely Admin</h1>
        {!auth && <p>VITE_FIREBASE_API_KEY belum diisi.</p>}
        {auth && !user && (
          <button className={button} onClick={() => signInWithPopup(auth, new GoogleAuthProvider()).catch((e) => setNote(e.message))}>
            Masuk dengan Google
          </button>
        )}
        {allowed && (
          <div className="flex gap-2">
            {([['push', 'Kirim notifikasi'], ['inbox', 'Masukan'], ['chat', 'Chat']] as const).map(([id, label]) => (
              <button key={id} aria-pressed={tab === id} onClick={() => { setTab(id); setChatUid(''); setNote('') }}
                className={`rounded-full px-4 py-2 text-sm font-semibold ${tab === id ? 'bg-white text-black' : 'bg-white/10'}`}>
                {label}
              </button>
            ))}
          </div>
        )}
        {allowed && user && tab === 'inbox' && <Inbox user={user} api={api} onChat={(uid) => { setChatUid(uid); setTab('chat') }} />}
        {allowed && user && tab === 'chat' && <Chat user={user} api={api} initial={chatUid} />}
        {allowed && tab === 'push' && (
          <>
            <select className={box} value={type} onChange={(e) => setType(e.target.value)}>
              {TYPES.map((t) => <option key={t} value={t} className="text-black">{t}</option>)}
            </select>
            <input className={box} placeholder="Judul" maxLength={80} value={title} onChange={(e) => setTitle(e.target.value)} />
            <textarea className={box} placeholder="Isi pesan" maxLength={240} rows={3} value={body} onChange={(e) => setBody(e.target.value)} />
            <input className={box} placeholder="Link aurely:// (opsional)" value={route} onChange={(e) => setRoute(e.target.value)} />
            <select className={box} value={target} onChange={(e) => setTarget(e.target.value as 'me' | 'uids' | 'all')}>
              <option value="me" className="text-black">Tes ke HP saya</option>
              <option value="uids" className="text-black">User tertentu (UID)</option>
              <option value="all" className="text-black">Semua pengguna</option>
            </select>
            {target === 'uids' && <textarea className={box} placeholder="UID, pisahkan dengan koma" value={uids} onChange={(e) => setUids(e.target.value)} />}
            <button className={button} disabled={busy || !title.trim()} onClick={send}>{busy ? 'Mengirim…' : 'Kirim'}</button>
          </>
        )}
        {note && <p className="break-all text-sm text-white/70">{note}</p>}
        {user && auth && <button className="text-sm underline" onClick={() => signOut(auth)}>Keluar ({user.email})</button>}
      </div>
    </main>
  )
}
