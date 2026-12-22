import type { User } from 'firebase/auth'
import { useCallback, useEffect, useState } from 'react'

type Item = { id: string; at: number; uid: string | null; source: string; version: string; contact: string; message: string; reply: string | null }
type Api = (user: User, path: string, body?: unknown) => Promise<{ ok: boolean; status: number; data: any }>

const box = 'w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-white outline-none focus:border-white/50'

export default function Inbox({ user, api, onChat }: { user: User; api: Api; onChat: (uid: string) => void }) {
  const [items, setItems] = useState<Item[] | null>(null)
  const [drafts, setDrafts] = useState<Record<string, string>>({})
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)

  const load = useCallback(async () => {
    try {
      const r = await api(user, 'feedback')
      if (r.ok) setItems(r.data.items)
      else setNote(`Gagal memuat (${r.status}).`)
    } catch {
      setNote('Server tidak bisa dihubungi.')
    }
  }, [user, api])

  useEffect(() => { load() }, [load])

  async function act(path: 'reply' | 'delete', id: string) {
    if (path === 'delete' && !window.confirm('Hapus masukan ini?')) return
    setBusy(true)
    setNote('')
    try {
      const r = await api(user, `feedback/${path}`, { id, reply: drafts[id] })
      if (!r.ok) setNote(`Gagal: ${r.data.error ?? r.status}`)
      else {
        if (path === 'reply') setNote(r.data.notified ? 'Balasan terkirim, notif masuk ke HP pengirim.' : 'Balasan disimpan, tanpa notif.')
        setDrafts(({ [id]: _, ...rest }) => rest)
        await load()
      }
    } catch {
      setNote('Server tidak bisa dihubungi.')
    }
    setBusy(false)
  }

  return (
    <div className="flex flex-col gap-3">
      <button className="self-start text-sm underline" onClick={() => { setNote(''); load() }}>Muat ulang</button>
      {note && <p role="status" className="break-all text-sm text-white/70">{note}</p>}
      {items?.length === 0 && <p className="text-white/70">Belum ada masukan.</p>}
      {items?.map((i) => (
        <article key={i.id} className="flex flex-col gap-2 border-t border-white/15 pt-4">
          <p className="text-sm text-white/60">
            {new Date(i.at).toLocaleString('id-ID')}, dari {i.source === 'app' ? 'app' : 'web'}{i.version && ` ${i.version}`}
          </p>
          <p className="whitespace-pre-wrap break-words">{i.message}</p>
          <p className="break-all text-sm text-white/60">
            {i.contact ? `Kontak: ${i.contact}` : i.uid ? `UID: ${i.uid}` : 'Tanpa login dan tanpa kontak, tidak bisa dibalas.'}
          </p>
          {i.reply && <p className="whitespace-pre-wrap break-words rounded-xl bg-white/10 px-4 py-3">{i.reply}</p>}
          {i.uid && (
            <textarea className={box} rows={2} maxLength={2000} aria-label="Balasan" placeholder={i.reply ? 'Ganti balasan' : 'Tulis balasan'}
              value={drafts[i.id] ?? ''} onChange={(e) => setDrafts({ ...drafts, [i.id]: e.target.value })} />
          )}
          <div className="flex items-center justify-between gap-3">
            {i.uid ? (
              <button className="rounded-full bg-white px-5 py-2 font-semibold text-black disabled:opacity-40" disabled={busy || !drafts[i.id]?.trim()} onClick={() => act('reply', i.id)}>Balas</button>
            ) : <span />}
            {i.uid && <button className="text-sm underline" onClick={() => onChat(i.uid!)}>Chat</button>}
            <button className="text-sm underline disabled:opacity-40" disabled={busy} onClick={() => act('delete', i.id)}>Hapus</button>
          </div>
        </article>
      ))}
    </div>
  )
}
