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

## 🚧 Tantangan, Pembelajaran, dan Roadmap

### Tantangan Teknis Tersulit & Solusi (Database)
1. **Menjaga Integritas Relasional (Foreign Key) saat Mass-Data Generation**
   * **Kendala:** Untuk memenuhi syarat uji indeks, kami harus men- *generate* 1.000 data *dummy* secara otomatis. Namun, *database* menolak eksekusi karena pelanggaran *Parent Key*. Data `sesi_lelang` membutuhkan `id_barang`, dan `barang` membutuhkan `id_user`.
   * **Solusi:** Kami menggunakan blok PL/SQL tingkat lanjut dengan teknik `RETURNING INTO`. Dengan teknik ini, setiap kali satu *user* fiktif dibuat dalam *looping*, Oracle langsung mengembalikan ID *user* tersebut ke dalam variabel memori untuk dipakai seketika sebagai *Foreign Key* saat membuat data `barang` dan `sesi_lelang`.
2. **"Melawan" Kepintaran Oracle Cost-Based Optimizer (CBO)**
   * **Kendala:** Saat ingin membuktikan performa *Index* pada pencarian kategori barang, Oracle terus-menerus melakukan `TABLE ACCESS FULL` padahal *index* sudah aktif. Hal ini terjadi karena Oracle menghitung bahwa mengambil setengah populasi data (karena distribusi *dummy* kami seimbang 50:50) lebih murah dibaca secara penuh ketimbang melintasi pohon indeks.
   * **Solusi:** Kami menyelesaikan masalah ini dengan menyisipkan instruksi *Optimizer Hint* (`/*+ INDEX(...) */`) langsung ke dalam *query*. Hal ini "memaksa" Oracle untuk menunjukkan bagaimana *query* berjalan di bawah skenario `INDEX RANGE SCAN`, sehingga efisiensi pembacaan blok datanya (*Cost*) dapat kami bandingkan dan buktikan dengan jelas pada laporan.

### Pembelajaran Utama
Proyek ini memberikan pemahaman mendalam tentang **arsitektur di balik layar sebuah sistem lelang (*bidding*)**. Kami menyadari betapa krusialnya penggunaan *Transaction* (`COMMIT` dan `ROLLBACK`) untuk mencegah anomali data jika ada dua penawar yang melakukan *bid* di milidetik yang sama. Selain itu, kami belajar bahwa memasang *Index* tidak serta-merta membuat *query* lebih cepat jika arsitekturnya tidak dipahami; kita harus mengerti bagaimana *Optimizer* mesin *database* berpikir dan mengevaluasi *Cost*.

### Tantangan Teknis Tersulit & Solusi (Backend)

1. **Nama *Bind Variable* yang Ternyata Kata Khusus Oracle**
    - **Kendala:** Endpoint pasang *bid* selalu gagal dengan galat `ORA-01745: invalid host/bind variable name`, padahal sintaks query terlihat benar.
    - **Solusi:** Galatnya menunjuk ke posisi `:uid`. Ternyata `UID` adalah fungsi bawaan Oracle sehingga tidak boleh dipakai sebagai nama *bind variable*. Kami menggantinya menjadi `:id_akun`. Pelajarannya, hindari nama *bind variable* yang sama dengan fungsi atau kata kunci Oracle.

2. **Cookie Login Tidak Terkirim dan Diblokir CORS**
    - **Kendala:** Setelah frontend dan backend disambungkan, browser menolak permintaan dengan pesan *blocked by CORS policy*, dan sesi login tidak terbawa ke permintaan berikutnya.
    - **Solusi:** Frontend dan backend berjalan di *port* berbeda, dan browser menganggap `localhost` dan `127.0.0.1` sebagai situs yang berbeda. Kami memakai satu alamat (`127.0.0.1`) di kedua sisi, mendaftarkan *origin* frontend pada konfigurasi CORS dengan `credentials: true`, dan memakai *cookie* sesi `HttpOnly`.

3. **Akun Database Terkunci karena Backend Mengulang Login**
    - **Kendala:** Setelah password diganti, backend yang masih memakai password lama terus mencoba terhubung sampai Oracle mengunci akun (`ORA-28000`).
    - **Solusi:** Akun dibuka kuncinya, lalu password di `.env` disamakan dengan password di database sebelum server dinyalakan. Kami juga memastikan *credential* hanya berada di `.env` yang tidak ikut ke repositori.

4. **Skrip SQL Tidak Utuh di DBeaver karena Pemisah `/`**
    - **Kendala:** Skrip yang memuat pemisah `/` setelah blok *trigger* dan *stored procedure* menghasilkan `ORA-00900`, sehingga *trigger* kedua dan *procedure* tidak terbentuk, dan data awal ikut terlewat. Akibatnya harga tertinggi tidak naik saat ada *bid*, dan penutupan lelang gagal.
    - **Solusi:** Baris `/` dihapus, lalu hasilnya diverifikasi lewat `user_objects` sampai semua objek berstatus `VALID`, dan seluruh alur (*bid*, harga naik, tutup lelang) diuji ulang dari antarmuka web.

5. **Nama Kolom Oracle Selalu Huruf Besar**
    - **Kendala:** Hasil *query* berupa `NAMA_BARANG`, sedangkan frontend membaca `nama_barang`, sehingga data tampil kosong.
    - **Solusi:** Kami menambahkan fungsi kecil di backend yang mengubah semua nama kolom hasil *query* menjadi huruf kecil sebelum dikirim sebagai JSON.

### Pembelajaran Utama
Dari sisi backend, kami belajar bahwa aturan bisnis harus divalidasi di server (bukan hanya di browser), bahwa *transaction* dan penguncian baris (`FOR UPDATE`) diperlukan agar dua penawaran yang masuk bersamaan tidak saling menimpa, dan bahwa banyak galat integrasi (CORS, *cookie*, nama kolom, urutan skrip) baru terlihat setelah frontend, backend, dan database dijalankan bersama.

### Tantangan Teknis Tersulit & Solusi (Frontend)

1. **Mengintegrasikan Frontend dengan REST API Backend**
- **Kendala:** Pada awal pengembangan, frontend Campus Bid menggunakan data simulasi (demo) yang dikelola melalui JavaScript. Ketika dihubungkan dengan backend Express.js dan database Oracle, data barang, harga tertinggi, riwayat penawaran, serta status lelang harus diambil dari API, bukan lagi dari data lokal.
- **Solusi:** Kami memisahkan konfigurasi dan komunikasi API menggunakan config.js dan api.js. Mode aplikasi diubah menjadi "api" agar data diperoleh melalui endpoint backend. Kami juga menambahkan penanganan kesalahan sehingga ketika server tidak dapat diakses, frontend menampilkan pesan yang sesuai tanpa menggantinya dengan data demo.

2. **Menjaga Konsistensi Tampilan pada Berbagai Ukuran Layar**
- **Kendala:** Pada tahap awal, beberapa elemen antarmuka seperti navbar, kartu barang, badge status lelang, dan tombol memiliki ukuran serta jarak yang kurang konsisten. Beberapa tulisan juga terlalu kecil sehingga mengurangi kenyamanan pengguna.
- **Solusi:** Kami melakukan perbaikan UI/UX secara bertahap menggunakan CSS Flexbox, Grid, dan Media Query. Ukuran font, jarak antarelemen, serta tata letak diperbaiki agar lebih rapi dan responsif. Kami juga menggunakan kombinasi font Plus Jakarta Sans dan Space Grotesk untuk memberikan tampilan yang modern, profesional, dan mudah dibaca.

3. **Menangani Validasi Penawaran dan Perubahan Data Lelang**
- **Kendala:** Sistem lelang memiliki harga tertinggi yang dapat berubah ketika pengguna lain melakukan penawaran. Jika frontend hanya mengandalkan data yang sebelumnya ditampilkan, nominal bid yang dimasukkan pengguna bisa saja sudah tidak sesuai dengan kondisi terbaru.
- **Solusi:** Kami menerapkan validasi awal terhadap harga minimum dan kelipatan penawaran menggunakan JavaScript. Frontend juga menggunakan polling untuk mengambil pembaruan data secara berkala. Namun, keputusan akhir penerimaan bid tetap dilakukan oleh backend agar penawaran yang masuk sesuai dengan data terbaru di database.

4. **Menangani Autentikasi dan Pesan Kesalahan dari Backend**
- **Kendala:** Setelah frontend terhubung dengan backend, proses Login, Register, Logout, dan pengajuan bid harus menyesuaikan status autentikasi pengguna. Selain itu, respons kesalahan seperti HTTP 401, 403, dan 409 perlu ditampilkan dengan jelas agar pengguna memahami masalah yang terjadi.
- **Solusi:** Kami mengembangkan pengelolaan autentikasi melalui auth.js dan nav-auth.js, serta menambahkan penanganan respons API pada api.js. Dengan begitu, frontend dapat menampilkan status akun, mengarahkan pengguna ketika diperlukan, dan memberikan pesan ketika permintaan ditolak oleh backend.

### Pembelajaran Utama
Dari sisi frontend, kami belajar bahwa pengembangan website tidak hanya berfokus pada tampilan yang menarik, tetapi juga bagaimana setiap fitur dapat digunakan dengan baik dan terhubung dengan backend. Kami memahami pentingnya penggunaan HTML untuk struktur halaman, CSS untuk tampilan responsif, serta JavaScript untuk interaksi pengguna dan komunikasi melalui REST API. Selain itu, kami belajar bahwa validasi pada frontend hanya berfungsi sebagai pemeriksaan awal, sedangkan keamanan dan konsistensi data harus dijamin oleh backend. Proses pengembangan Campus Bid juga memberikan pengalaman dalam memperbaiki UI/UX berdasarkan hasil pengujian, menangani kesalahan API, serta mengintegrasikan frontend dengan Express.js dan Oracle agar seluruh fitur dapat berjalan sebagai satu aplikasi.

### Roadmap / Fitur Mendatang

- Penutupan lelang otomatis saat waktu habis (penjadwal di database atau di server), tanpa menunggu penjual menekan tombol.
- Pencatatan pelanggaran dari aplikasi (bid palsu atau spam) ke tabel `log_pelanggaran`, sehingga *trigger* auto-ban bekerja dari antarmuka.
- Penyimpanan sesi yang tetap ada setelah server dimulai ulang, serta dokumentasi API dengan Swagger.
- *Deployment* backend dan frontend agar dapat diakses publik.