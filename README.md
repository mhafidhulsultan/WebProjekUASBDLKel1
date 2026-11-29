# 🛒 CampusBid - Platform Lelang Barang Mahasiswa

CampusBid adalah platform lelang barang bekas terpercaya yang dirancang khusus untuk lingkungan mahasiswa. Aplikasi ini memudahkan mahasiswa untuk membeli dan menjual barang kebutuhan kuliah (seperti buku, perangkat elektronik, dan alat tulis) melalui sistem penawaran (*bidding*) yang adil, transparan, dan aman.

## 📸 Tangkapan Layar (Screenshots)

### 1. Halaman Login
![Halaman Login](docs/screenshots/app-login.png)

### 2. Dashboard
![Dashboard](docs/screenshots/app-dashboard.png)

### 3. Katalog Barang
![Katalog Barang](docs/screenshots/app-katalog.png)

### 4. Detail & Bidding Lelang
![Detail Bid](docs/screenshots/app-detail-bid.png)

### 5. Buat Lelang Baru
![Buat Lelang](docs/screenshots/app-buat-lelang.png)

## 🌐 Tautan Live Demo
- **Aplikasi Live:** Belum di-deploy. Aplikasi dijalankan secara lokal di `http://127.0.0.1:5501` (lihat bagian Langkah Instalasi). Demo lengkapnya ada di video presentasi.
- **API Health Check (lokal):** `http://127.0.0.1:3000/health` → status `200`, isi `{"status":"ok"}`. Bisa dicek dengan `curl http://127.0.0.1:3000/health`.

## 🎯 Masalah yang Diselesaikan
Banyak mahasiswa yang kesulitan mencari barang bekas layak pakai dengan harga wajar, atau kesulitan menjual barang lama mereka secara cepat sebelum lulus/pindah kos. Sistem jual-beli konvensional seringkali memunculkan tawar-menawar yang tidak efisien ("harga pas berapa?"). Sistem lelang (*bidding*) di CampusBid menyelesaikan masalah ini dengan mempertemukan penjual dan pembeli secara terstruktur dalam batasan waktu tertentu, sehingga terbentuk harga pasar yang paling adil secara otomatis.

## ✨ Fitur Utama
- **Katalog Lelang Aktif:** Menampilkan daftar barang yang sedang dilelang secara real-time (menggunakan Database View).
- **Auto-Update Harga Tertinggi:** Sistem otomatis memperbarui harga lelang saat ada penawaran baru (menggunakan Database Trigger).
- **Sistem Pelanggaran & Auto-Ban:** Pengguna yang melakukan *hit and run* atau spam penawaran akan dilog, dan otomatis diblokir jika mencapai 3 pelanggaran (menggunakan Database Trigger).
- **Penentuan Pemenang Terotomatisasi:** Memilih penawar tertinggi saat sesi habis dan memindahkannya ke tabel transaksi (menggunakan Stored Procedure).
- **Pencarian Cepat Kategori Barang:** Pencarian yang dioptimasi menggunakan Indexing.

## 💻 Daftar Tech Stack
- **Database:** Oracle Database
- **Backend:** Node.js dengan Express.js
- **Frontend:** HTML CSS & JavaScript
- **Version Control & Repository:** Git & GitHub

## 💡 Alasan Pemilihan Teknologi
Oracle dipilih karena ketangguhannya dalam menangani skenario *transaction* yang menuntut konsistensi tinggi (seperti *bidding* lelang yang kompetitif) serta fitur PL/SQL yang solid untuk logika bisnis di tingkat database. Node.js dipilih karena memiliki arsitektur *non-blocking* yang ringan dan sangat cocok dengan kebutuhan sistem lelang yang butuh interaksi cepat (Cepat merespons API), serta kompatibilitas driver `oracledb` yang sangat baik.

## 📐 Diagram Arsitektur / ERD Database
<img width="1183" height="1159" alt="CAMPUSBID" src="https://github.com/user-attachments/assets/c64cdd45-8ffe-4e44-be55-3ba8a0c0ddb5" />

## ⚙️ Prasyarat (Prerequisites)
Sebelum menjalankan proyek ini di mesin lokal, pastikan Anda telah menginstal:
- Node.js (v20+ LTS)
- Oracle Database (XE / 19c)
- Git

## 🚀 Langkah Instalasi & Konfigurasi

**1. Clone Repository**
```bash
git clone https://github.com/mhafidhulsultan/WebProjekUASBDLKel1.git
cd WebProjekUASBDLKel1
```

**2. Siapkan database**

Buat user database, lalu jalankan `database/CAMPUSBID-2_rev.sql` pada koneksi user tersebut (rinciannya ada di `backend/README.md` dan `database/README.md`).

**3. Jalankan backend**
```bash
cd backend
npm install
copy .env.example .env
node index.js
```
Isi `.env` dengan nilai milik sendiri. Variabelnya: `PORT`, `DB_USER`, `DB_PASSWORD`, `DB_CONNECT_STRING`, `SESSION_SECRET`. Jangan pernah meng-commit `.env`. Cek backend di `http://127.0.0.1:3000/health`.

**4. Jalankan frontend**
```bash
cd ../frontend
npx http-server -p 5501 -a 127.0.0.1 -c-1
```
Buka `http://127.0.0.1:5501/index.html`. Gunakan alamat `127.0.0.1` (bukan `localhost`) agar cookie login terkirim.

## 🤖 Penggunaan AI

Sesuai ketentuan UAS, AI chatbot boleh dipakai sedangkan AI agent dilarang. Kode dari chatbot disalin dan ditempel sendiri oleh anggota, dan setiap anggota dapat menjelaskan bagiannya.

### Shifa Azzuhra (Backend)
- **Alat:** Claude (Anthropic) versi chat di claude.ai. Tidak memakai IDE agent, CLI agent, maupun agen otomatis lain.
- **Dipakai untuk:** menjelaskan konsep (transaction dan penguncian baris, bind variable, bcrypt, sesi dan cookie, CORS, pemanggilan stored procedure dari Node.js); meminta contoh kode endpoint dan koneksi `oracledb` yang kemudian disalin dan ditempel sendiri, dijalankan, dan diuji lewat Thunder Client serta antarmuka web; membaca pesan error (misalnya `ORA-01745`, `ORA-28000`, `ORA-00900`, dan galat CORS); membantu menyusun dokumentasi yang kemudian diperiksa dan disesuaikan sendiri.
- **Keamanan kredensial:** isi `.env`, password database, dan `SESSION_SECRET` tidak dikirim ke chatbot. Password dan secret sudah diganti dengan nilai baru yang tidak pernah dikirim ke AI.

### Ahmad Damanhuri (Frontend)
- **Alat:** ChatGPT (OpenAI), digunakan untuk membantu proses pengembangan frontend Campus Bid melalui percakapan, penyusunan kode, dan evaluasi hasil.
- **Dipakai untuk:** Membantu merancang dan mengembangkan antarmuka website menggunakan HTML, CSS, dan JavaScript; memberikan referensi desain UI/UX yang modern, responsif, dan mudah digunakan; membantu membuat serta memperbaiki halaman Beranda, Login, Register, Detail Lelang, dan Dashboard Penjual; membantu mengimplementasikan fitur pencarian barang, filter kategori, favorit, countdown, dan penawaran lelang; membantu menyiapkan integrasi frontend dengan REST API Express.js, termasuk penanganan autentikasi dan pesan error; serta membantu melakukan pengujian, dan menemukan kesalahan kode.

### Muhammad Hafidhul Sultan (Database)
- **Alat:** Gemini (Google), digunakan sebagai asisten percakapan *chatbot* untuk memandu proses perancangan, penyusunan kueri, dan evaluasi hasil skrip *database* Oracle untuk aplikasi CampusBid.
- **Dipakai untuk:** Membantu mendiagnosis dan memberikan penjelasan terkait *error* kode ORA (seperti masalah *constraint*, indeks ganda, dan *parent key*) yang muncul saat eksekusi kueri di DBeaver; membantu merumuskan logika blok PL/SQL (*looping*) untuk menghasilkan 1.000 baris data *dummy* secara dinamis tanpa melanggar relasi antar tabel; memandu penulisan dan penyempurnaan fitur *Trigger* otomatis (seperti *auto-ban* dan pembaruan harga tertinggi lelang) serta *Stored Procedure* untuk penentuan pemenang lelang; memberikan strategi penerapan *Optimizer Hint* dalam pencarian indeks agar Oracle melakukan *Index Range Scan* secara optimal pada distribusi data yang seimbang; serta memandu penyusunan struktur dokumentasi `README.md` pada repositori dan memberikan saran perbaikan format pesan *commit* GitHub sesuai dengan standar ketentuan dari aslab.

