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
- **Aplikasi Live:** 
- **API Health Check:** 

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
git clone [https://github.com/mhafidhulsultan/WebProjekUASBDLKel1.git](https://github.com/mhafidhulsultan/WebProjekUASBDLKel1.git)
cd WebProjekUASBDLKel1
