# Aurely Web

Situs resmi [Aurely](https://aurely.my.id): halaman unduh aplikasi, Kebijakan Privasi, Ketentuan Layanan, dan halaman tautan bagikan.

Dibuat dengan React, Vite, TypeScript, dan Tailwind CSS. Di-deploy ke Vercel.

## Menjalankan

```bash
npm install
npm run dev
npm run build
npm test
```

## Struktur

| Folder | Isi |
| --- | --- |
| `src/site/` | Landing page dan layout |
| `src/legal/` | Kebijakan Privasi dan Ketentuan Layanan |
| `src/config/` | Konfigurasi situs dan tombol unduh |
| `api/` | Fungsi server untuk tautan bagikan dan gambar pratinjau |
| `public/` | Ikon dan `assetlinks.json` |

## Konfigurasi

Daftar variabel ada di `.env.example`. Variabel berawalan `VITE_` ikut masuk ke kode browser, jadi jangan isi dengan rahasia.

Kalau kamu membuat versi sendiri, ganti juga domain, `public/.well-known/assetlinks.json`, dan file verifikasi Google di `public/`.
