# Galeri Media — Google Drive

Aplikasi web galeri foto & video dari folder Google Drive publik, satu file `index.html`, tanpa build step, siap hosting statis (GitHub Pages, Vercel, dll).

## Fitur

- Input link folder Google Drive publik + ekstraksi Folder ID otomatis (regex)
- Grid responsif 2 (mobile) → 5 (desktop) kolom, `loading="lazy"`, thumbnail tajam (`=s600`)
- Badge video + ukuran file
- Lightbox preview: gambar resolusi tinggi, video via iframe Google Drive
- Multi-select, highlight border, action bar sticky (jumlah terpilih, Pilih Semua/Batal)
- Unduh terpilih sebagai `.ZIP` (JSZip + FileSaver.js) dengan progres unduhan
- Unduh satuan per item
- Tema gelap (dark mode) via Tailwind CDN
- Handling error: key kosong, link salah, folder private/kosong, kuota terlampaui

## Cara jalankan di local

1. Clone atau unduh repo ini:
   ```powershell
   git clone <URL_REPO_ANDA>
   cd tes
   ```
2. Buka `index.html` langsung di browser, atau pakai live server (VS Code "Go Live", Python `http.server`, dll).
3. **Konfigurasi API key** (wajib):
   Buka `index.html`, cari baris di bagian atas skrip:
   ```js
   const API_KEY = '...';
   ```
   Ganti `'...'` dengan **API key Google Drive API v3** milikmu.
   - Buat project di [Google Cloud Console](https://console.cloud.google.com)
   - Aktifkan **Google Drive API**
   - Buat kredensial → **API key**
4. **Bagikan folder Google Drive** yang ingin ditampilkan:
   - Bagikan → **Siapa pun yang memiliki tautan → Pelihat**
5. Tempel link folder di input, klik **Muat Galeri**.

## Struktur

- `index.html` — semua kode (HTML, CSS/Tailwind via CDN, Vanilla JS)
- `README.md` — panduan ini

## Lisensi

Bebas digunakan dan dimodifikasi.
