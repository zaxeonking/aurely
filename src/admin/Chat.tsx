import type { User } from 'firebase/auth'
import { useCallback, useEffect, useState } from 'react'

type Message = { id: string; at: number; from: 'admin' | 'user'; text: string }
type Thread = { uid: string; last: Message }
type Api = (user: User, path: string, body?: unknown) => Promise<{ ok: boolean; status: number; data: any }>

const box = 'w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-white outline-none focus:border-white/50'
const button = 'rounded-full bg-white px-5 py-2 font-semibold text-black disabled:opacity-40'
const time = (at: number) => new Date(at).toLocaleString('id-ID')

export default function Chat({ user, api, initial }: { user: User; api: Api; initial: string }) {
  const [open, setOpen] = useState(initial)
  const [threads, setThreads] = useState<Thread[] | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [target, setTarget] = useState('')
  const [text, setText] = useState('')
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)

  const load = useCallback(async () => {
    try {
      const r = await api(user, open ? `chats/messages?uid=${encodeURIComponent(open)}` : 'chats')
      if (!r.ok) setNote(`Gagal memuat (${r.status}).`)
      else if (open) setMessages(r.data.items)
      else setThreads(r.data.items)
    } catch {
      setNote('Server tidak bisa dihubungi.')
    }
  }, [user, api, open])

  useEffect(() => {
    load()
    const timer = setInterval(load, 10_000)
    return () => clearInterval(timer)
  }, [load])

  function show(uid: string) {
    setMessages([])
    setText('')
    setNote('')
    setOpen(uid)
  }

  async function send() {
    setBusy(true)
    setNote('')
    try {
      const r = await api(user, 'chats/send', { uid: open, text })
      if (!r.ok) setNote(`Gagal: ${r.data.error ?? r.status}`)
      else {
        setText('')
        if (!r.data.notified) setNote('Pesan disimpan, tanpa notif.')
        await load()
      }
    } catch {
      setNote('Server tidak bisa dihubungi.')
    }
    setBusy(false)
  }

  return (
    <div className="flex flex-col gap-3">
      {!open && (
        <>
          <div className="flex gap-2">
            <input className={box} aria-label="UID user" placeholder="UID user" value={target} onChange={(e) => setTarget(e.target.value)} />
            <button className={button} disabled={!target.trim()} onClick={() => show(target.trim())}>Mulai</button>
          </div>
          {threads?.length === 0 && <p className="text-white/70">Belum ada chat.</p>}
          {threads?.map((t) => (
            <button key={t.uid} className="border-t border-white/15 pt-3 text-left" onClick={() => show(t.uid)}>
              <span className="block break-all text-sm text-white/60">{t.uid}, {time(t.last.at)}</span>
              <span className="block truncate">{t.last.from === 'admin' && 'Kamu: '}{t.last.text}</span>
            </button>
          ))}
        </>
      )}
      {open && (
        <>
          <button className="self-start text-sm underline" onClick={() => show('')}>Kembali</button>
          <p className="break-all text-sm text-white/60">{open}</p>
          {messages.map((m) => (
            <div key={m.id} className={`max-w-[85%] rounded-2xl px-4 py-2 ${m.from === 'admin' ? 'self-end bg-white text-black' : 'self-start bg-white/10'}`}>
              <p className="whitespace-pre-wrap break-words">{m.text}</p>
              <p className="text-xs opacity-60">{time(m.at)}</p>
            </div>
          ))}
          <textarea className={box} rows={2} maxLength={2000} aria-label="Pesan" placeholder="Tulis pesan" value={text} onChange={(e) => setText(e.target.value)} />
          <button className={`${button} self-end`} disabled={busy || !text.trim()} onClick={send}>Kirim</button>
        </>
      )}
      {note && <p role="status" className="text-sm text-white/70">{note}</p>}
    </div>
  )
}
