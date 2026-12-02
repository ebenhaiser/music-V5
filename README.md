# Personal Music Player

Website music player statis pribadi berbasis HTML5, CSS3, dan Vanilla JavaScript (ES Modules) tanpa framework dan tanpa build step. Siap di-host langsung di GitHub Pages.

## Fitur Utama

- **Pemutar Audio:** Play/pause, next/prev (`prev` mengulang dari `0:00` jika posisi `> 3` detik), seek bar, volume + mute, auto-next, dan skip otomatis jika file audio gagal dimuat.
- **Mode Spotify-like:** Shuffle (Fisher-Yates dengan lagu aktif tetap di posisi pertama), Repeat 3 mode (`off`, `all`, `one`), panel Antrean ("Putar berikutnya", "Tambah ke antrean"), serta penyimpanan state (`volume`, `isMuted`, `shuffle`, `repeat`, `lastSongId`) di `localStorage`.
- **Discovery:** Pencarian real-time (judul, artis, album, genre, tag), filter genre otomatis dari `songs.js`, halaman Koleksi/Playlist, dan hash routing (`#/`, `#/search?q=...`, `#/genres`, `#/genre/<slug>`, `#/playlists`, `#/playlist/<id>`, `#/song/<id>`).
- **Detail & Lirik:** Cover artwork, metadata lengkap, deskripsi, lirik, dan tombol salin link lagu.
- **Responsif & Aksesibilitas:** Sidebar penuh di desktop (`>= 1024px`), icon rail di tablet (`640–1023px`), bottom navigation + mini player + Full Player layar penuh di mobile (`< 640px`), Media Session API, serta keyboard shortcuts.

## Keyboard Shortcuts

- `Space`: Play / Pause
- `←` / `→`: Seek mundur / maju 5 detik
- `Shift + ←` / `Shift + →`: Lagu sebelumnya / berikutnya
- `M`: Mute / Unmute
- `Esc`: Tutup Full Player atau panel Antrean

## Struktur Proyek

```
/
├─ index.html
├─ css/
│  └─ style.css
├─ js/
│  ├─ songs.js        # DATA: satu-satunya file yang rutin diedit
│  ├─ app.js          # Inisialisasi, routing hash, shortcut, Media Session
│  ├─ player.js       # Engine audio, queue, shuffle, repeat, localStorage
│  ├─ ui.js           # Render daftar lagu, discovery, antrean, detail, full player
│  └─ utils.js        # Helper durasi, slug, filter, shuffle, validasi data
├─ assets/
│  ├─ audio/          # File audio (.mp3) dan lirik (.txt)
│  └─ covers/         # Cover lagu & default.svg
└─ README.md
```

## Cara Menambah Lagu

1. Taruh file audio (`.mp3`) ke `assets/audio/` dan gambar cover ke `assets/covers/`.
2. Tambahkan entri baru pada array `songs` di `js/songs.js` (field wajib: `id`, `title`, `artist`, `src`).
3. Commit dan push ke repository GitHub.

## Deploy ke GitHub Pages

1. Push seluruh file proyek ke branch `main` di repository GitHub.
2. Buka **Settings → Pages → Source: Deploy from branch → `main` / `/ (root)`**.
3. Situs aktif di `https://<username>.github.io/<nama-repo>/`.
4. Seluruh aset memakai path relatif (tanpa `/` di awal) dan hash routing (`#/...`) agar berjalan normal di subpath GitHub Pages.

## Asumsi yang Dicatat

1. **Data lagu awal (`js/songs.js`):** Diisi dari 40 file `.mp3` di `assets/audio/`. Cover artwork diekstrak dari tag ID3v2 (`APIC`) ke `assets/covers/<id>.jpg`, sedangkan genre & tag awal diambil dari baris `Style/Genre` pada file `.txt` yang tersedia (dengan fallback `["Pop"]` / `["A Cappella"]`). Field `artist` diisi default `"Koleksi Pribadi"` dan `album` diisi `"Single"`.
2. **Perilaku `repeat: "one"` saat tombol Next ditekan:** Saat mode `repeat: "one"` aktif, menekan tombol Next secara manual juga mengulang lagu yang sedang diputar dari `0:00` (konsisten dengan auto-next).
3. **Font & Cover Fallback:** Menggunakan stack font sistem (`system-ui, -apple-system, ...`) tanpa CDN eksternal dan `assets/covers/default.svg` sebagai cover fallback lokal.
