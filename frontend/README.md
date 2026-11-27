# Campus Bid — Frontend

Campus Bid adalah antarmuka lelang barang bekas mahasiswa, dibuat dengan **HTML, CSS, dan JavaScript**. Folder `frontend/` berisi kode antarmuka saja. Backend **Express.js** dan database **Oracle** dikelola anggota tim lainnya.

## Status saat diserahkan

| Bagian | Status |
| --- | --- |
| Beranda, pencarian, kategori, favorit, lelang pilihan | Ada dan dapat diuji dalam mode demo |
| Detail lelang, countdown, bid dan riwayat | Ada; mode API memanggil endpoint backend |
| Login, Register, tombol Keluar | Antarmuka dan adapter API terhubung ke Express; Register dan Login telah berhasil dalam pengujian tim |
| Dashboard penjual, tambah/tutup/batalkan | Dashboard terhubung ke API; buat lelang dan tutup lelang berhasil dalam pengujian tim |
| Database Oracle, View, transaksi bid dan pemenang | **Bukan** bagian paket frontend; dikerjakan tim database/backend |
| Pengujian end-to-end dengan server sungguhan | **Sudah dilakukan oleh tim**: Register → Login → Buat Lelang → Bid → Tutup Lelang berhasil memakai backend Express.js + Oracle |

**Mode saat ini:** `"api"`, sesuai konfigurasi yang diminta untuk integrasi. Jika backend di komputermu belum berjalan, katalog akan menampilkan pesan koneksi—**bukan** barang demo secara diam-diam.

## Screenshot tampilan utama

![Tampilan utama Campus Bid — hero dan pencarian barang](assets/screenshots/beranda-campus-bid.png)

*Pratinjau antarmuka beranda frontend. Data yang terlihat pada screenshot berasal dari mode demo untuk keperluan dokumentasi; pengujian end-to-end Express.js + Oracle dilakukan terpisah oleh tim.*

## Cara membuka di Mac / VS Code

1. Buka folder proyek tim di VS Code. Kode frontend berada di folder `frontend/`.
2. Jalankan frontend melalui Live Server di `http://127.0.0.1:5501` (port bisa berbeda sesuai pengaturan Live Server), atau lewat terminal:

   ```bash
   cd frontend
   npx http-server -p 5501 -a 127.0.0.1 -c-1
   ```

3. Buka `http://127.0.0.1:5501/index.html`.
4. Mode `"api"` digunakan untuk integrasi dengan backend tim. Jika ingin mengambil screenshot atau menguji tampilan secara terpisah tanpa backend, ubah sementara ke `"demo"` di `js/config.js`. Kembalikan ke `"api"` sebelum integrasi.
5. Untuk integrasi backend, pastikan Express aktif di `http://127.0.0.1:3000/api` serta CORS dan cookie autentikasi sesuai konfigurasi tim.

## File penting

- `index.html`, `detail.html`, `login.html`, `register.html`, `dashboard.html` — lima halaman aplikasi.
- `css/style.css` — stylesheet desain utama (memuat kompatibilitas dari `atelier.css` dan `premium.css`).
- `js/config.js` — `mode`, `apiBaseUrl`, `pollingMs`.
- `js/api.js` — adapter REST API, pesan error, normalisasi angka/waktu dan autentikasi.
- `js/nav-auth.js` — tombol Masuk/Keluar, termasuk menu HP; membutuhkan endpoint `/auth/me` dan `/auth/logout`.
- `js/data.js` — data **khusus demo**; tidak dipakai sebagai fallback dalam mode API.
- `../docs/API-CONTRACT.md` — kontrak JSON yang perlu disepakati dengan backend.
- `../docs/HANDOFF-BACKEND.md` — panduan serah-terima proyek.
- `../docs/CHECKLIST-PENGUJIAN.md` — tes manual.

## Tes otomatis yang dapat dilakukan tanpa server

Dari **akar repositori kelompok** (`campus-bid/`):

```bash
node tests/smoke.test.cjs
node tests/design.test.cjs
node tests/frontend-api.test.cjs
```

Pada versi ini, pemeriksaan otomatis berjumlah **30 skenario (13 + 6 + 11)** apabila seluruh tes berjalan berhasil.

Tes otomatis memakai data demo dan mock `fetch`. **Selain itu, anggota tim melaporkan pengujian end-to-end berhasil** dengan alur Register → Login → Buat Lelang → Bid → Tutup Lelang pada Express.js + Oracle. Pengujian error HTTP 401/403/409, dua bid bersamaan, serta Logout perlu dicatat tersendiri jika dilakukan; hasilnya tidak disimpulkan dari tes otomatis.

## Hal yang harus disepakati tim

Backend Express menggunakan endpoint yang disepakati tim; acuan frontend ada di `../docs/API-CONTRACT.md`. Hasil `GET /api/lelang` harus memiliki field sesuai `v_lelang_aktif` Oracle, termasuk `waktu_selesai` dalam ISO 8601 dengan zona waktu. HTTP status dan JSON harus konsisten. Identitas penawar/penjual tidak boleh dipercaya dari frontend; server yang memastikan otorisasi dan transaksi atomik. Gunakan hash untuk password di database, jangan menyimpan password di browser atau git.

### Keterbatasan versi ini

- Polling setiap 10 detik, bukan WebSocket real-time.
- Pilihan foto barang masih berupa gambar contoh/ilustrasi, bukan upload berkas sungguhan.
- Favorit tersimpan di `sessionStorage`, hanya untuk browser/tab saat itu.
- Logout dan sesi terautentikasi membutuhkan endpoint `/auth/me`, `/auth/login`, `/auth/logout` serta cookie sesi yang sesuai kontrak backend.
- Jangan menganggap data katalog kosong sebagai bukti tidak ada lelang jika server belum aktif.
