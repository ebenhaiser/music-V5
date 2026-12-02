# PRD: Personal Music Player (Static Website)

**Versi:** 1.0\
**Tipe:** Website statis, di-host di GitHub Pages\
**Pemilik:** Pribadi (single user)\
**Status:** Draft

---

## 1. Ringkasan

Website music player pribadi untuk menampilkan dan memutar koleksi lagu milik sendiri. Tampilan dan pengalaman mengikuti Spotify / Apple Music: sidebar atau navigasi, daftar lagu yang bisa di-scroll, pencarian, filter genre, dan player yang menempel di bagian bawah layar.

Semua konten (lagu, genre, deskripsi, lirik) dikelola lewat **satu file JavaScript** yang di-hardcode. Tidak ada database, tidak ada backend, tidak ada build step wajib. Cukup edit file JS, commit, push, dan situs ter-update.

## 2. Latar Belakang & Tujuan

**Masalah:** Pemilik punya kumpulan lagu (karya sendiri, koleksi, atau playlist favorit) dan ingin menampilkannya dalam satu tempat yang rapi dan enak dipakai, tanpa bergantung pada platform streaming.

**Tujuan:**

1. Punya "Spotify versi pribadi" yang tampil modern, simpel, dan responsif.
2. Mengelola seluruh konten cukup dengan mengedit file JS (tanpa DB, tanpa CMS).
3. Bisa di-deploy gratis di GitHub Pages.
4. Fitur player lengkap seperti layanan streaming: shuffle, repeat, next/prev, seek, volume, queue.

**Bukan tujuan (Non-goals):**

- Login, akun user, atau multi-user.
- Upload lagu lewat UI atau panel admin.
- Backend, database, atau API eksternal.
- Fitur sosial (like publik, komentar, share count).
- Streaming DRM atau proteksi konten.

## 3. Target Pengguna

- **Primary:** Pemilik situs (satu orang) yang menambah/mengubah lagu lewat edit kode.
- **Secondary:** Pengunjung yang diberi link (teman, keluarga, audiens) yang hanya mendengarkan, di HP maupun desktop.

## 4. User Stories

| # | Sebagai... | Saya ingin... | Supaya... |
| --- | --- | --- | --- |
| 1 | Pengunjung | melihat daftar semua lagu dan memutarnya dengan satu klik | langsung bisa mendengarkan |
| 2 | Pengunjung | mencari lagu berdasarkan judul, artis, album, atau genre | cepat menemukan lagu tertentu |
| 3 | Pengunjung | memfilter berdasarkan genre | menjelajah lagu sesuai mood |
| 4 | Pengunjung | mengontrol player (play, pause, next, prev, seek, volume) | pengalaman seperti Spotify |
| 5 | Pengunjung | mengaktifkan shuffle dan repeat | memutar lagu dengan gaya favorit |
| 6 | Pengunjung | membaca deskripsi dan lirik lagu | tahu cerita di balik lagu |
| 7 | Pengunjung | memakai situs di HP dengan nyaman | sering dibuka lewat mobile |
| 8 | Pemilik | menambah/edit lagu hanya lewat file JS | tidak perlu DB atau tools rumit |

## 5. Lingkup Fitur

Prioritas: **P0** = wajib (MVP), **P1** = penting, **P2** = nice to have.

### 5.1 Library & Navigasi

| Fitur | Deskripsi | Prioritas |
| --- | --- | --- |
| Daftar lagu | Tampilan list (tabel di desktop, list kartu di mobile) dengan cover, judul, artis, album, durasi | P0 |
| Scroll | Area konten bisa di-scroll, player tetap menempel di bawah | P0 |
| Search | Kolom pencarian real-time (judul, artis, album, genre, tag). Case-insensitive | P0 |
| Filter genre | Chip/tab genre; klik untuk memfilter, bisa pilih "Semua" | P0 |
| Halaman Home | Bagian "Baru ditambahkan", "Berdasarkan genre", "Semua lagu" | P1 |
| Playlist / koleksi | Pengelompokan lagu (mis. "Santai", "Workout") didefinisikan di JS | P1 |
| Sorting | Urutkan berdasarkan judul, artis, tanggal rilis, durasi | P2 |
| Halaman album/artis | Daftar lagu per album atau artis | P2 |

### 5.2 Player (Bar Bawah)

| Fitur | Deskripsi | Prioritas |
| --- | --- | --- |
| Play / Pause | Toggle putar dan jeda | P0 |
| Next / Previous | Lagu berikutnya / sebelumnya. Previous: jika sudah >3 detik, restart lagu dulu | P0 |
| Progress bar | Seek dengan klik/drag, tampilkan waktu berjalan dan durasi | P0 |
| Volume | Slider volume dan tombol mute (desktop) | P0 |
| Shuffle | Acak urutan antrean; toggle dengan indikator aktif | P0 |
| Repeat | 3 mode: off, repeat semua, repeat satu lagu | P0 |
| Info lagu aktif | Cover, judul, artis di bar player | P0 |
| Auto-next | Otomatis lanjut ke lagu berikutnya saat selesai | P0 |
| Queue | Panel antrean: lihat urutan berikutnya, "Putar berikutnya", "Tambah ke antrean" | P1 |
| Media Session API | Kontrol lewat lock screen / notifikasi HP / tombol media keyboard | P1 |
| Keyboard shortcut | Space = play/pause, ←/→ = seek, Shift+←/→ = prev/next, M = mute | P1 |
| Ingat state | Simpan volume, mode shuffle/repeat, dan lagu terakhir di localStorage | P1 |
| Playback speed | 0.75x, 1x, 1.25x, 1.5x | P2 |

### 5.3 Detail Lagu

| Fitur | Deskripsi | Prioritas |
| --- | --- | --- |
| Deskripsi | Teks cerita/keterangan lagu | P0 |
| Lirik | Lirik teks biasa, ditampilkan di panel/halaman detail | P0 |
| Lirik tersinkron | Lirik berformat waktu (gaya LRC) yang ter-highlight mengikuti lagu, bisa klik baris untuk lompat | P2 |
| Metadata | Artis, album, genre, tahun, tag, durasi | P0 |
| Tombol bagikan | Salin link langsung ke lagu (lewat URL hash, mis. `#/song/lagu-id`) | P1 |

### 5.4 Tampilan & UX

- Tema **dark** sebagai default (gaya Spotify); opsi toggle light theme (P2).
- Desain modern dan minimalis: tipografi bersih, sudut membulat, ruang kosong lega, transisi halus.
- Warna aksen satu warna utama yang mudah diganti lewat CSS variable.
- Skeleton/placeholder saat gambar cover belum termuat; fallback cover default jika gambar hilang.
- Aksesibilitas dasar: tombol punya label (`aria-label`), fokus terlihat, kontras teks memadai.

## 6. Layout & Responsivitas

### Desktop (≥ 1024px)

```
+-----------+-------------------------------------+
| Sidebar   |  Search bar                         |
| - Home    |  Chip genre: Semua | Pop | Rock ... |
| - Search  |-------------------------------------|
| - Koleksi |  Daftar lagu (scrollable)           |
| - Genre   |                                     |
|           |                          [Panel     |
|           |                           Lirik]    |
+-----------+-------------------------------------+
| [Cover] Judul   |  ⇄ ⏮ ▶ ⏭ ⟲  | 0:42 ━━━ 3:20 | 🔊 |
+---------------------------------------------------+
```

### Tablet (640–1023px)

- Sidebar menjadi ikon ringkas atau drawer yang bisa dibuka.
- Daftar lagu satu kolom lebar penuh.

### Mobile (< 640px)

- Navigasi bawah (bottom tab): Home, Cari, Koleksi.
- **Mini player** menempel di atas bottom tab (cover, judul, play/pause).
- Tap mini player membuka **Full Player** (layar penuh): cover besar, progress, kontrol lengkap, shuffle/repeat, tombol lirik, tombol antrean.
- Tap target minimal 44x44px.
- Hindari hover-only interaction.

## 7. Arsitektur & Teknis

### 7.1 Tech Stack

- **HTML5 + CSS3 + Vanilla JavaScript (ES Modules)**. Tanpa framework wajib, tanpa build step, supaya bisa langsung di-push ke GitHub Pages.
- Audio memakai elemen **`<audio>` / HTML5 Audio API**.
- Opsional: Tailwind via CDN atau CSS murni dengan CSS variables. Disarankan CSS murni agar tidak bergantung pihak ketiga.
- Hosting: **GitHub Pages**.

### 7.2 Struktur Folder

```
/
├─ index.html
├─ css/
│  └─ style.css
├─ js/
│  ├─ songs.js        <-- DATA: satu-satunya file yang rutin diedit
│  ├─ app.js          <-- inisialisasi & routing
│  ├─ player.js       <-- logika audio, queue, shuffle, repeat
│  ├─ ui.js           <-- render list, search, filter, lirik
│  └─ utils.js        <-- helper (format waktu, shuffle, dll.)
├─ assets/
│  ├─ audio/          <-- file mp3 / m4a / ogg
│  └─ covers/         <-- gambar cover
└─ README.md
```

### 7.3 Skema Data (`songs.js`)

Semua konten ada di sini. Contoh struktur:

```js
export const siteConfig = {
  title: "Koleksi Lagu Gue",
  owner: "Nama Kamu",
  defaultCover: "assets/covers/default.jpg",
  accentColor: "#1db954"
};

export const songs = [
  {
    id: "lagu-pertama",              // unik, tanpa spasi (dipakai di URL)
    title: "Judul Lagu",
    artist: "Nama Artis",
    album: "Nama Album",
    genre: ["Pop", "Indie"],          // boleh lebih dari satu
    year: 2024,
    duration: 200,                   // detik (opsional, bisa dibaca otomatis)
    src: "assets/audio/lagu-pertama.mp3",
    cover: "assets/covers/lagu-pertama.jpg",
    description: "Cerita singkat tentang lagu ini.",
    lyrics: `Baris 1\nBaris 2\nBaris 3`,
    syncedLyrics: [                  // opsional (P2)
      { time: 12.5, text: "Baris 1" },
      { time: 18.0, text: "Baris 2" }
    ],
    tags: ["santai", "malam"],
    addedAt: "2026-01-15"
  }
];

export const playlists = [
  { id: "santai", name: "Santai", description: "Buat rebahan", songIds: ["lagu-pertama"] }
];
```

**Aturan data:**

- Field wajib: `id`, `title`, `artist`, `src`.
- Field lain opsional; UI harus tetap tampil rapi bila field kosong (mis. tanpa lirik, tombol lirik disembunyikan).
- Daftar genre dihasilkan otomatis dari seluruh `songs` (tidak perlu ditulis manual).
- Validasi ringan di console: peringatan jika `id` duplikat atau field wajib kosong.

### 7.4 Logika Player

- **Queue** dibangun dari konteks aktif (hasil filter/search/playlist saat lagu diputar).
- **Shuffle:** acak dengan algoritma Fisher-Yates; lagu yang sedang diputar tetap di posisi pertama. Mematikan shuffle mengembalikan urutan asli tanpa menghentikan lagu.
- **Repeat:** `off` (berhenti di akhir queue), `all` (kembali ke awal), `one` (ulang lagu yang sama).
- **Prev:** jika posisi > 3 detik, restart lagu; selain itu pindah ke lagu sebelumnya.
- Error handling: jika file audio gagal dimuat, tampilkan toast dan otomatis lewati ke lagu berikutnya.

### 7.5 Routing

Hash-based routing (cocok untuk GitHub Pages, tanpa konfigurasi server):

- `#/` : Home
- `#/search?q=...` : hasil pencarian
- `#/genre/pop` : filter genre
- `#/playlist/santai` : playlist
- `#/song/lagu-pertama` : detail lagu (bisa dibagikan)

## 8. Persyaratan Non-Fungsional

| Aspek | Target |
| --- | --- |
| Performa | First load < 2 dtk di jaringan 4G; Lighthouse Performance ≥ 90 |
| Responsif | Berfungsi baik mulai lebar 320px hingga desktop lebar |
| Browser | Chrome, Safari (iOS & macOS), Firefox, Edge versi terbaru |
| Aksesibilitas | Lighthouse Accessibility ≥ 90; bisa dikontrol keyboard |
| Ukuran | Audio di-load dengan `preload="metadata"`; gambar cover dioptimasi (≤ 300KB, disarankan 600x600px) |
| Pemeliharaan | Menambah lagu = edit `songs.js` + taruh file di `assets/`, tanpa mengubah file lain |
| Offline (opsional) | Service worker untuk cache aset UI (P2) |

## 9. Deployment (GitHub Pages)

1. Buat repository di GitHub (mis. `music-player`).
2. Push seluruh file ke branch `main`.
3. Buka **Settings → Pages → Source: Deploy from branch → `main` / root**.
4. Situs aktif di `https://username.github.io/music-player/`.
5. Gunakan **path relatif** (tanpa `/` di awal) untuk semua aset agar tidak rusak di subpath repo.

**Catatan penting GitHub:**

- Batas ukuran file 100MB per file, dan disarankan total repo di bawah 1GB. Kompres audio (MP3 128–192 kbps atau AAC) agar tetap ringan.
- Batas bandwidth Pages sekitar 100GB/bulan (soft limit), aman untuk penggunaan pribadi.
- Jika koleksi sangat besar, pertimbangkan hosting audio di tempat lain (mis. Cloudflare R2, Internet Archive) dan isi `src` dengan URL eksternal; skema data sudah mendukung hal ini.

## 10. Kriteria Penerimaan (Acceptance Criteria)

**MVP dianggap selesai jika:**

- [ ] Semua lagu di `songs.js` muncul di daftar tanpa mengubah file lain.
- [ ] Klik lagu langsung memutar; bar player menempel di bawah dan tidak ikut ter-scroll.
- [ ] Search menyaring daftar secara real-time dan menangani hasil kosong dengan pesan yang jelas.
- [ ] Chip genre memfilter daftar dengan benar; genre dibuat otomatis dari data.
- [ ] Tombol play/pause, next, prev, seek, volume, shuffle, dan repeat (off/all/one) berfungsi sesuai spesifikasi.
- [ ] Lagu otomatis lanjut ke berikutnya saat selesai, sesuai mode repeat.
- [ ] Deskripsi dan lirik tampil di detail lagu; bila kosong, bagian tersebut disembunyikan.
- [ ] Tampilan nyaman di layar 360px (mobile) dan desktop; tidak ada scroll horizontal.
- [ ] Situs berhasil berjalan di GitHub Pages dengan path relatif.
- [ ] Volume, shuffle, repeat, dan lagu terakhir tersimpan setelah refresh.

## 11. Rencana Pengerjaan (Milestone)

| Fase | Cakupan | Estimasi |
| --- | --- | --- |
| **M1: Fondasi** | Struktur proyek, `songs.js`, render daftar lagu, tema dark, layout dasar | 1 hari |
| **M2: Player inti** | Play/pause, next/prev, seek, volume, auto-next, bar player | 1 hari |
| **M3: Fitur Spotify-like** | Shuffle, repeat 3 mode, queue, state tersimpan | 1 hari |
| **M4: Discovery** | Search, filter genre, playlist, routing hash | 1 hari |
| **M5: Detail & lirik** | Halaman/panel detail, deskripsi, lirik, share link | 0,5 hari |
| **M6: Responsif & polish** | Mobile layout, mini + full player, Media Session, keyboard shortcut, aksesibilitas | 1–2 hari |
| **M7: Deploy** | README, optimasi aset, deploy ke GitHub Pages, QA | 0,5 hari |

## 12. Risiko & Mitigasi

| Risiko | Dampak | Mitigasi |
| --- | --- | --- |
| **Hak cipta:** menaruh lagu berhak cipta orang lain di repo publik | Takedown/DMCA dari GitHub | Pakai karya sendiri atau lagu berlisensi bebas; atau jadikan repo private (GitHub Pages private butuh plan berbayar) |
| Autoplay diblokir browser mobile | Lagu tidak mulai otomatis | Playback hanya dimulai dari interaksi user (tap) |
| File audio besar membuat repo membengkak | Clone/deploy lambat | Kompres audio; hosting audio eksternal bila perlu |
| Format audio tidak didukung semua browser | Lagu tidak bisa diputar di Safari/Firefox | Gunakan MP3 atau M4A (AAC) sebagai format utama |
| Path rusak di subpath GitHub Pages | Aset 404 | Gunakan path relatif dan hash routing |
| Lirik berhak cipta | Masalah legal bila lagu bukan milik sendiri | Hanya tampilkan lirik karya sendiri atau yang berizin |

## 13. Pertanyaan Terbuka

1. Lagu yang dimasukkan karya sendiri, atau lagu artis lain? (menentukan strategi hosting dan sisi legal)
2. Perkiraan jumlah lagu dan total ukuran audio?
3. Perlu lirik tersinkron (karaoke style) atau cukup lirik biasa?
4. Mau tema warna spesifik, atau ikut gaya hijau Spotify / merah muda Apple Music?
5. Repo akan public atau private?
6. Perlu dukungan offline (PWA) agar bisa di-install di HP?

## 14. Hasil Akhir yang Diharapkan

Sebuah repository GitHub berisi situs statis yang, setelah di-deploy, berfungsi sebagai "Spotify pribadi": cukup edit `js/songs.js`, taruh file audio dan cover ke folder `assets/`, commit, push, dan koleksi lagu langsung ter-update di situs.
