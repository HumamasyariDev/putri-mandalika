# SEGARA — Putri Mandalika & Bau Nyale

Digital storytelling 3D interaktif tentang legenda Putri Mandalika dan tradisi Bau Nyale, Lombok.
Dibuat untuk tugas mahasiswa Universitas 17 Agustus 1945 Surabaya, 2026.

- `index.html` — **Visual story**: 31 adegan 3D sinematik yang berjalan sendiri, dengan narasi suara,
  musik yang berubah tiap suasana, dan panduan pengunjung dengan enam janji.
- `game.html` — versi permainan bebas jelajah dari dunia yang sama.

Dibangun dengan [three.js](https://threejs.org/), tanpa pustaka 3D lain. Semua model, musik, dan
sebagian efek suara dibuat lewat kode (prosedural). Suara alam di `sound/` (guntur, hujan, ombak,
angin, burung, jangkrik, dan lainnya) adalah rekaman dari koleksi terbuka
[Moodist](https://github.com/remvze/moodist), berlisensi CC0 dan Pixabay Content License.

## Menjalankan secara lokal

Karena halamannya mengambil berkas suara (`voice/*.mp3`) lewat `fetch`, buka lewat server lokal,
bukan langsung dari berkas (`file://`):

```bash
python3 -m http.server 8000
# lalu buka http://localhost:8000/
```

## Membangun ulang

Kode sumber ada di `src/` (dipakai bersama oleh kedua halaman) dan `templates/` (kerangka HTML).
Setelah mengubah salah satunya, atau menambah berkas suara baru di `voice/<id|en>/sNN.mp3`,
jalankan:

```bash
python3 tools/build.py
```

Ini menulis ulang `index.html` dan `game.html`.

## Narasi

Naskah lengkap (Indonesia & Inggris, dengan arahan nada baca) ada di
`dialogue/naskah_narasi_segara.csv`. Berkas suara yang sudah ada di `voice/id/` dibuat dengan
Gemini TTS (suara "Kore") — lihat `dialogue/cast.json`. Nomor berkas (`sNN.mp3`) harus sama
dengan nomor baris di naskah. Bagian yang belum ada suaranya tetap tampil dengan teks saja.

## Deploy ke Vercel

Proyek ini situs statis murni (tidak ada build step di server), jadi di Vercel cukup:

1. Import repo ini sebagai proyek baru.
2. Framework preset: **Other** (tidak perlu *Build Command* atau *Output Directory* khusus —
   biarkan kosong/default, karena semua berkas sudah jadi di root).
3. Deploy. `index.html` akan jadi halaman utama; `game.html` bisa diakses di `/game`
   (berkat `cleanUrls` di `vercel.json`).

## Kredit & sumber

Konsep dan naskah oleh tim mahasiswa Universitas 17 Agustus 1945 Surabaya, 2026. Legenda
diceritakan ulang dari tradisi lisan Sasak; versi bisa berbeda antarnarasumber. Nama kostum,
rumah dan detail budaya sebaiknya diperiksa ulang oleh warga Sasak sebelum dipakai secara publik.
