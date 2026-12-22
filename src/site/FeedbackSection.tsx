import { Send, Star } from 'lucide-react'
import { useState, type FormEvent } from 'react'

const API = import.meta.env.VITE_API_URL || 'https://api.aurely.my.id'

type Kind = 'saran' | 'ulasan' | 'bug'

const KINDS: ReadonlyArray<{ id: Kind; label: string }> = [
  { id: 'saran', label: 'Saran' },
  { id: 'ulasan', label: 'Ulasan' },
  { id: 'bug', label: 'Laporan bug' },
]

const MAX_MESSAGE = 1000
const focusRing = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-site-green focus-visible:ring-offset-2 focus-visible:ring-offset-site-fog'

function compose(kind: Kind, rating: number, message: string, name: string, device: string) {
  const label = KINDS.find((k) => k.id === kind)?.label ?? 'Masukan'
  const lines = [`[${label}] ${message.trim()}`]
  if (kind === 'ulasan' && rating > 0) lines.push(`Nilai: ${rating}/5`)
  if (device.trim()) lines.push(`Versi/perangkat: ${device.trim()}`)
  if (name.trim()) lines.push(`Dari: ${name.trim()}`)
  return lines.join('\n')
}

export default function FeedbackSection() {
  const [kind, setKind] = useState<Kind>('saran')
  const [rating, setRating] = useState(0)
  const [message, setMessage] = useState('')
  const [name, setName] = useState('')
  const [device, setDevice] = useState('')
  const [error, setError] = useState('')
  const [contact, setContact] = useState('')
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState(false)

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setSent(false)
    if (message.trim().length < 5) {
      setError('Tulis pesanmu dulu, minimal beberapa kata.')
      return
    }
    if (kind === 'ulasan' && rating === 0) {
      setError('Pilih nilai bintang untuk ulasan.')
      return
    }
    setError('')
    setSending(true)
    try {
      const res = await fetch(`${API}/v1/together/feedback`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ source: 'web', message: compose(kind, rating, message, name, device), contact }),
      })
      if (res.ok) {
        setSent(true)
        setMessage('')
        setRating(0)
      } else {
        setError(res.status === 429 ? 'Terlalu banyak kiriman. Coba lagi satu jam lagi.' : 'Pesan belum terkirim. Coba lagi nanti.')
      }
    } catch {
      setError('Pesan belum terkirim. Periksa koneksimu, lalu coba lagi.')
    }
    setSending(false)
  }

  const field = 'mt-1 w-full rounded-lg border border-site-line bg-site-fog px-3 py-2.5 text-base text-site-ink placeholder:text-site-slate/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-site-green'

  return (
    <section id="masukan" aria-labelledby="judul-masukan" className="mx-auto mt-24 grid w-full max-w-6xl scroll-mt-16 gap-10 px-5 lg:mt-32 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16 lg:px-8">
      <div>
        <h2 id="judul-masukan" className="font-display text-3xl font-extrabold leading-[1.05] tracking-[-0.03em] sm:text-5xl">
          Saran dan ulasan
        </h2>
        <p className="mt-4 max-w-[28rem] text-[1.0625rem] leading-[1.65] text-site-slate">
          Ada fitur yang kamu mau, atau sesuatu yang belum pas? Tulis di sini. Pesanmu langsung dikirim ke pengelola Aurely.
        </p>
      </div>

      <form onSubmit={submit} noValidate className="space-y-5 rounded-lg bg-site-paper p-5 sm:p-6">
        <fieldset>
          <legend className="font-display text-sm font-bold">Jenis</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {KINDS.map((k) => (
              <button
                key={k.id}
                type="button"
                aria-pressed={kind === k.id}
                onClick={() => setKind(k.id)}
                className={`h-10 rounded-full px-4 font-display text-sm font-semibold transition-colors ${focusRing} ${
                  kind === k.id ? 'bg-accent text-accent-on' : 'bg-site-raise text-site-slate hover:text-site-ink'
                }`}
              >
                {k.label}
              </button>
            ))}
          </div>
        </fieldset>

        {kind === 'ulasan' && (
          <fieldset>
            <legend className="font-display text-sm font-bold">Nilai</legend>
            <div className="mt-2 flex gap-1" role="radiogroup" aria-label="Nilai bintang">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  role="radio"
                  aria-checked={rating === n}
                  aria-label={`${n} dari 5 bintang`}
                  onClick={() => setRating(n)}
                  className={`flex h-11 w-11 items-center justify-center rounded-full ${focusRing}`}
                >
                  <Star className={`h-7 w-7 ${n <= rating ? 'fill-site-green text-site-green' : 'text-site-slate'}`} aria-hidden="true" />
                </button>
              ))}
            </div>
          </fieldset>
        )}

        <div>
          <label htmlFor="fb-pesan" className="font-display text-sm font-bold">
            Pesan
          </label>
          <textarea
            id="fb-pesan"
            value={message}
            onChange={(e) => setMessage(e.target.value.slice(0, MAX_MESSAGE))}
            rows={5}
            placeholder={kind === 'bug' ? 'Apa yang terjadi, dan langkah untuk mengulanginya?' : kind === 'ulasan' ? 'Apa yang kamu suka atau kurang dari Aurely?' : 'Fitur atau perbaikan apa yang kamu inginkan?'}
            aria-describedby="fb-hitung"
            className={`${field} resize-y`}
          />
          <p id="fb-hitung" className="mt-1 text-right text-xs text-site-slate">
            {message.length}/{MAX_MESSAGE}
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="fb-nama" className="font-display text-sm font-bold">
              Nama <span className="font-normal text-site-slate">(opsional)</span>
            </label>
            <input id="fb-nama" value={name} onChange={(e) => setName(e.target.value.slice(0, 60))} autoComplete="nickname" className={field} />
          </div>
          <div>
            <label htmlFor="fb-perangkat" className="font-display text-sm font-bold">
              Versi / perangkat <span className="font-normal text-site-slate">(opsional)</span>
            </label>
            <input id="fb-perangkat" value={device} onChange={(e) => setDevice(e.target.value.slice(0, 80))} placeholder="mis. 0.5.15, Android 14" className={field} />
          </div>
        </div>

        <div>
          <label htmlFor="fb-kontak" className="font-display text-sm font-bold">
            Email atau kontak <span className="font-normal text-site-slate">(isi kalau mau dibalas)</span>
          </label>
          <input id="fb-kontak" value={contact} onChange={(e) => setContact(e.target.value.slice(0, 120))} autoComplete="email" className={field} />
        </div>

        {error && (
          <p role="alert" className="text-sm font-semibold text-danger">
            {error}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-4">
          <button
            type="submit"
            disabled={sending}
            className={`inline-flex h-12 items-center gap-2 rounded-full bg-accent px-6 font-display text-base font-bold text-accent-on transition-[transform,background-color] hover:bg-accent-soft active:scale-[0.97] disabled:opacity-50 ${focusRing}`}
          >
            <Send className="h-5 w-5" aria-hidden="true" />
            {sending ? 'Mengirim…' : 'Kirim pesan'}
          </button>
          {sent && (
            <p role="status" className="max-w-[22rem] text-sm text-site-slate">
              Pesan terkirim. Terima kasih.
            </p>
          )}
        </div>
      </form>
    </section>
  )
}
