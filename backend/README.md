# Campus Bid — Backend

REST API untuk **Campus Bid**, platform lelang barang bekas khusus mahasiswa. Backend ini menjadi
jembatan antara antarmuka web (folder `frontend/`) dan database Oracle: mengatur akun, katalog lelang,
penawaran (bid), penutupan lelang, dan pencatatan pemenang.

- **Bahasa dan framework:** Node.js + Express
- **Database:** Oracle Database XE 21c (driver `oracledb`, mode Thin, tanpa Oracle Client tambahan)
- **Port bawaan:** `3000`

---

## Tangkapan layar bukti pengujian

**1. Bid berhasil lewat web.** Riwayat bid bertambah dan harga tertinggi berubah.

![Bid berhasil](../docs/screenshots/bid-berhasil.png)

**2. Harga tertinggi naik otomatis oleh trigger.** Backend tidak meng-UPDATE harga; trigger yang melakukannya setelah bid tersimpan.

![Trigger harga](../docs/screenshots/trigger-harga.png)

**3. Tabel riwayat_bid.** Hanya bid yang valid yang tersimpan; bid yang ditolak di-ROLLBACK.

![Riwayat bid](../docs/screenshots/riwayat-bid.png)

**4. Tutup lelang memanggil stored procedure.** Pemenang dan total bayar tercatat di transaksi_pemenang.

![Transaksi pemenang](../docs/screenshots/transaksi-pemenang.png)

**5. Password tersimpan sebagai hash bcrypt.**

![Hash password](../docs/screenshots/hash-password.png)

## Peran backend dalam aplikasi

```
Browser (frontend, port 5501)
        │  HTTP + cookie sesi
        ▼
Express API (backend, port 3000)
        │  query dengan bind variable (oracledb)
        ▼
Oracle Database XE (port 1521)
   tabel · view · trigger · stored procedure
```

Backend memastikan semua aturan lelang diperiksa di server, bukan hanya di browser: bid minimal
harus lebih tinggi dari harga tertinggi, harus sesuai kelipatan, penjual tidak boleh menawar
barangnya sendiri, dan hanya penjual yang boleh menutup atau membatalkan lelangnya.

## Fitur utama

- Daftar akun dan masuk (password di-hash dengan bcrypt, sesi login lewat cookie)
- Katalog lelang aktif dan halaman detail barang
- Pasang bid dengan **transaction** (COMMIT atau ROLLBACK) dan penguncian baris lelang
- Buat lelang (barang dan sesi lelang disimpan dalam satu transaction)
- Dashboard penjual: daftar lelang milik sendiri
- Tutup lelang lewat **stored procedure** yang menentukan pemenang dan mencatat transaksi
- Batalkan lelang (hanya jika belum ada penawaran)

## Fitur database yang dipakai oleh backend

| Fitur database | Dipakai di | Keterangan |
|---|---|---|
| **View** `v_lelang_aktif` | `GET /api/lelang` | katalog hanya berisi lelang yang masih berlangsung |
| **Transaction** (COMMIT/ROLLBACK) | `POST /api/lelang/:id/bids`, `POST /api/lelang`, `POST /api/lelang/:id/batal` | semua perubahan berhasil bersama atau dibatalkan bersama |
| **Trigger** `trg_update_harga_tertinggi` | setelah INSERT bid | harga tertinggi lelang naik otomatis, backend tidak meng-UPDATE manual |
| **Stored procedure** `sp_selesaikan_lelang` | `POST /api/lelang/:id/tutup` | mengubah status jadi selesai dan mencatat pemenang di `transaksi_pemenang` |
| **Bind variable** | semua query | tidak ada query yang menggabung string dari input pengguna |

Desain tabel, index, dan ERD ada pada bagian database (folder `database/` dan `docs/`).

---

## Prasyarat

- Node.js v20 atau lebih baru (versi LTS)
- Oracle Database XE 21c yang sedang berjalan (service `XEPDB1`)
- Database sudah dibuat dari skrip SQL di folder `database/` (`CAMPUSBID-2_rev.sql`)
- DBeaver (opsional, untuk menjalankan skrip dan melihat data)
- Thunder Client atau Postman (untuk mencoba API tanpa frontend)

## Langkah instalasi

### 1. Ambil kode dan pasang dependensi

```bash
git clone https://github.com/mhafidhulsultan/WebProjekUASBDLKel1.git
cd WebProjekUASBDLKel1/backend
npm install
```

### 2. Siapkan database

Buat user database (ganti `<password-anda>` dengan password buatan sendiri), lalu jalankan skrip
`CAMPUSBID-2_rev.sql` pada koneksi user tersebut (di DBeaver: buka file, klik editor kosong, tekan `Alt + X`):

```sql
CREATE USER lelang_user IDENTIFIED BY "<password-anda>" QUOTA UNLIMITED ON USERS;
GRANT CONNECT, RESOURCE, CREATE VIEW, CREATE TRIGGER, CREATE PROCEDURE, CREATE SEQUENCE TO lelang_user;
```

### 3. Isi konfigurasi environment

Salin `.env.example` menjadi `.env`, lalu isi nilainya. **Jangan pernah meng-commit `.env`.**

```bash
copy .env.example .env      # Windows
cp .env.example .env        # macOS / Linux
```

| Variabel | Fungsi |
|---|---|
| `PORT` | port server backend (bawaan `3000`) |
| `DB_USER` | nama user database (`lelang_user`) |
| `DB_PASSWORD` | password user database (rahasia) |
| `DB_CONNECT_STRING` | alamat database, contoh `localhost:1521/XEPDB1` |
| `SESSION_SECRET` | kunci rahasia untuk menandatangani cookie sesi (rahasia) |

Membuat `SESSION_SECRET` acak:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### 4. Jalankan

```bash
node index.js
```

Hasil yang benar: `Server jalan di port 3000`. Cek dengan membuka `http://127.0.0.1:3000/health`
(harus menjawab `{"status":"ok"}`) dan `http://127.0.0.1:3000/db-test` (harus menampilkan
`[{"USER":"LELANG_USER"}]`, artinya koneksi ke Oracle berhasil).

### 5. Jalankan frontend

Di folder `frontend/`: `npx http-server -p 5501 -a 127.0.0.1 -c-1`, lalu buka
`http://127.0.0.1:5501/index.html`.

> Frontend dan backend harus sama-sama memakai alamat `127.0.0.1` (bukan `localhost`) agar cookie
> login ikut terkirim. Alamat yang diizinkan CORS: `127.0.0.1` dan `localhost` pada port `5500` dan `5501`.

---

## Daftar endpoint

Semua jalur berawalan `/api`, kecuali `/health` dan `/db-test`. Kolom **Login** menunjukkan apakah
endpoint butuh sesi login.

| Method | Jalur | Login | Fungsi | Status utama |
|---|---|---|---|---|
| GET | `/health` | tidak | cek server hidup | 200 |
| GET | `/db-test` | tidak | cek koneksi Oracle | 200 |
| POST | `/api/auth/register` | tidak | daftar akun | 201, 400, 409 |
| POST | `/api/auth/login` | tidak | masuk | 200, 400, 401, 403 |
| GET | `/api/auth/me` | ya | data akun yang sedang masuk | 200, 401 |
| POST | `/api/auth/logout` | tidak | keluar | 200 |
| GET | `/api/lelang` | tidak | katalog lelang aktif (dari view) | 200 |
| GET | `/api/lelang/:id` | tidak | detail satu lelang | 200, 404 |
| GET | `/api/lelang/:id/bids` | tidak | riwayat bid satu lelang | 200, 404 |
| POST | `/api/lelang/:id/bids` | ya | pasang bid (transaction) | 201, 400, 401, 403, 404, 409 |
| GET | `/api/me/lelang` | ya | lelang milik akun yang masuk | 200, 401 |
| POST | `/api/lelang` | ya | buat barang dan sesi lelang (transaction) | 201, 400, 401, 403 |
| POST | `/api/lelang/:id/tutup` | ya | tutup lelang (stored procedure) | 200, 403, 404, 409 |
| POST | `/api/lelang/:id/batal` | ya | batalkan lelang tanpa bid | 200, 403, 404, 409 |

Semua pesan kesalahan berbentuk `{"message": "..."}`.

## Cara mencoba API dengan Thunder Client

Urutan contoh (cookie login disimpan otomatis oleh Thunder Client):

1. **Daftar** — `POST http://127.0.0.1:3000/api/auth/register`
   ```json
   {"nama":"Tester Satu","npm":"250810701100001","email":"tester1@mhs.usk.ac.id","no_wa":"081200000001","password":"password123"}
   ```
2. **Masuk** — `POST http://127.0.0.1:3000/api/auth/login`
   ```json
   {"email":"tester1@mhs.usk.ac.id","password":"password123"}
   ```
3. **Buat lelang** — `POST http://127.0.0.1:3000/api/lelang`
   ```json
   {"nama_barang":"Mouse Logitech","kategori":"Elektronik","kondisi":"Bekas, kondisi baik","deskripsi":"Mouse wireless masih berfungsi normal, baterai baru.","foto_url":"assets/images/keyboard.svg","harga_awal":50000,"kelipatan_bid":5000,"durasi_jam":24}
   ```
4. **Pasang bid dengan akun lain** — `POST http://127.0.0.1:3000/api/lelang/<id>/bids`
   ```json
   {"nominal_bid":55000}
   ```
   Bid yang salah (di bawah minimum, bukan kelipatan, atau lelang sudah berakhir) ditolak dan
   tidak meninggalkan data di tabel `riwayat_bid`.
5. **Tutup lelang oleh penjual** — `POST http://127.0.0.1:3000/api/lelang/<id>/tutup` dengan body `{}`

Akun dummy dari skrip SQL tidak bisa dipakai masuk karena passwordnya bukan hash asli; daftarkan
akun baru lewat endpoint register.

---

## Cara kerja bagian penting

### Pasang bid (transaction)

1. Cek akun masih `aktif`.
2. Kunci baris lelang dengan `SELECT ... FOR UPDATE` supaya dua bid yang masuk bersamaan diproses
   satu per satu.
3. Periksa aturan: lelang masih `berlangsung` dan belum lewat waktu, penawar bukan penjual,
   nominal minimal harga tertinggi + kelipatan, dan selisihnya kelipatan bid.
4. `INSERT` ke `riwayat_bid`. Trigger `trg_update_harga_tertinggi` menaikkan harga tertinggi.
5. `COMMIT`. Kalau ada aturan yang gagal atau terjadi error, `ROLLBACK` dan kunci dilepas.

### Tutup lelang (stored procedure)

Backend memeriksa bahwa pemanggilnya adalah penjual, lalu menjalankan `sp_selesaikan_lelang(:id)`.
Procedure mengubah status menjadi `selesai`, mencari bid tertinggi (jika ada), dan mencatat pemenang
ke `transaksi_pemenang` dengan status pembayaran `menunggu`.

### Keamanan

- Semua query memakai **bind variable**; tidak ada penggabungan string dari input pengguna.
- Password disimpan sebagai hash **bcrypt** (bukan teks asli).
- Sesi memakai cookie `HttpOnly` yang ditandatangani `SESSION_SECRET`.
- Validasi input dan aturan lelang dilakukan di server, tidak hanya di browser.
- Kredensial ada di `.env` yang tidak masuk repo (`.gitignore`); contoh isi ada di `.env.example`.

---

## Batasan yang diketahui

- Sesi disimpan di memori server, sehingga semua pengguna harus masuk ulang setelah server dimulai ulang.
- Lelang yang waktunya habis tidak tertutup otomatis; penjual menutupnya lewat tombol Tutup Lelang.
  Bid yang masuk setelah waktu habis tetap ditolak (409).
- Lelang yang sudah punya penawaran tidak bisa dibatalkan (aturan agar adil bagi penawar).

## Tantangan dan pembelajaran

1. **`ORA-01745: invalid host/bind variable name`.** Nama bind variable `:uid` ternyata kata
   khusus Oracle (nama fungsi `UID`), sehingga ditolak. Diganti menjadi `:id_akun`. Pelajaran:
   hindari nama bind variable yang sama dengan fungsi atau kata kunci Oracle.
2. **Cookie login tidak terkirim dan CORS memblokir request.** Browser menganggap `localhost` dan
   `127.0.0.1` sebagai situs berbeda, dan CORS dengan cookie butuh daftar origin yang tepat serta
   `credentials: true`. Solusinya memakai satu alamat (`127.0.0.1`) di frontend dan backend, lalu
   mendaftarkan origin frontend di konfigurasi CORS.
3. **Akun database terkunci (`ORA-28000`).** Backend yang terus mencoba masuk dengan password lama
   membuat Oracle mengunci akun. Solusinya membuka kunci akun dan memastikan password di `.env`
   sama dengan password di database sebelum server dinyalakan.
4. **Baris `/` pada skrip SQL di DBeaver.** Pemisah `/` setelah blok trigger dan procedure
   dikirim sebagai perintah tersendiri sehingga memicu `ORA-00900`, dan sebagian objek tidak
   terbentuk. Solusinya menghapus baris `/` dan memeriksa status objek lewat `user_objects`.
5. **Nama kolom Oracle berhuruf besar.** Hasil query berupa `NAMA_BARANG`, sedangkan frontend
   membaca `nama_barang`. Ditambahkan fungsi kecil yang mengubah semua nama kolom menjadi huruf kecil.

## Rencana pengembangan

- Menutup lelang secara otomatis saat waktu habis (penjadwal di database atau di server).
- Menyimpan sesi di tempat yang bertahan setelah server restart.
- Notifikasi untuk pemenang dan pencatatan pelanggaran dari aplikasi (tabel `log_pelanggaran`).
- Dokumentasi API dengan Swagger.

---

## Penggunaan AI (bagian backend — Shifa Azzuhra)

**Alat yang dipakai:** Claude (Anthropic) versi **chat** di claude.ai. Tidak ada IDE agent, CLI agent,
maupun agen otomatis lain yang membaca atau mengubah file project.

**Dipakai untuk:**

- Menjelaskan konsep: transaction dan locking (`FOR UPDATE`), bind variable, bcrypt, sesi dan cookie,
  CORS, trigger, serta cara memanggil stored procedure dari Node.js.
- Meminta contoh kode endpoint dan koneksi `oracledb`. Kode dari chatbot **disalin dan ditempel
  sendiri** ke editor, lalu dijalankan dan diuji.
- Membaca dan memahami pesan error (misalnya `ORA-01745`, `ORA-28000`, `ORA-00900`, serta galat CORS).
- Meminta review dan bantuan menyusun dokumentasi (README ini) yang kemudian diperiksa dan disesuaikan sendiri.

**Tidak dipakai:** fitur agent otomatis di editor, atau tool yang menjalankan perintah dan mengubah
file tanpa disalin dan ditempel manual.

**Keamanan kredensial:** isi `.env`, password database, dan `SESSION_SECRET` tidak dikirim ke
chatbot. Password database dan `SESSION_SECRET` sudah diganti dengan nilai baru yang tidak pernah
dikirim ke AI.

**Pemahaman kode:** setiap endpoint dan query di `index.js` dapat dijelaskan oleh penulisnya,
termasuk bagian yang contohnya berasal dari AI, dan seluruh fiturnya sudah diuji lewat Thunder Client
maupun antarmuka web.
