# 🗄️ Database CampusBid

Folder ini berisi seluruh skrip SQL, desain arsitektur (ERD), dan skrip pengujian performa untuk database Oracle yang digunakan dalam aplikasi CampusBid.

## 📁 Struktur File

| Nama File | Deskripsi |
| :--- | :--- |
| `CAMPUSBID-2_rev.sql` | **Skrip Master (Utama).** Berisi DDL (pembuatan tabel, relasi, constraint baru), DML (3 data dummy awal), View, Trigger, dan Stored Procedure. |
| `explain_1k_baris.sql` | **Skrip Pengujian (Opsional).** Skrip PL/SQL dengan *looping* untuk men-*generate* 1.000 data dummy (user, barang, dan sesi lelang) secara otomatis untuk kebutuhan *stress testing* dan pembuktian *Explain Plan*. |
| `CAMPUSBID.png` | **Visualisasi ERD.** Gambar *Entity Relationship Diagram* yang menunjukkan relasi antar 6 tabel utama di sistem ini. |

## 🚀 Panduan Eksekusi (Setup Database)

Buka aplikasi DBeaver atau SQL Developer, pastikan sudah terhubung ke *database* Oracle (XE/19c), lalu ikuti urutan eksekusi berikut:

### Tahap 1: Setup Lingkungan Dasar (Wajib)
Skrip ini wajib dijalankan pertama kali agar Backend bisa terhubung ke database.
1. Buka file `CAMPUSBID-2_rev.sql` di SQL Editor.
2. Blok seluruh teks (`Ctrl + A`).
3. Eksekusi sebagai satu kesatuan skrip (`Alt + X` di DBeaver).
4. Pastikan tidak ada pesan *error*. Struktur tabel dan data awal kini sudah siap digunakan oleh Backend.

### Tahap 2: Generate 1.000 Data Uji (Khusus Keperluan BDL/Testing)
Skrip ini dijalankan jika Backend ingin melakukan uji beban atau untuk mendemonstrasikan efisiensi **Index** (syarat UAS BDL).
1. Buka file `explain_1k_baris.sql` di SQL Editor.
2. Blok mulai dari kata `DECLARE` sampai kata `END;`.
3. Tekan **`Ctrl + Enter`** (Execute SQL Statement).
4. Tunggu sekitar 1 detik hingga Oracle selesai men-*generate* 1.000 baris data secara berurutan.

## 🎯 Pemenuhan Syarat UAS Praktikum BDL
Repositori database ini telah memenuhi seluruh kriteria wajib dari asisten lab:
- ✅ **Desain ERD:** Minimal 6 tabel yang dinormalisasi (Terdapat di `CAMPUSBID.png`).
- ✅ **Data Uji 1.000 Baris:** Dihasilkan menggunakan PL/SQL (*Looping* & `RETURNING INTO`) di skrip `explain_1k_baris.sql`.
- ✅ **Index & Explain Plan:** Penggunaan `CREATE INDEX idx_barang_kategori ON barang(kategori);` untuk mengubah pencarian dari *Table Access Full* menjadi *Index Range Scan*.
- ✅ **Trigger:** 
  - `trg_auto_ban_user`: Otomatis memblokir user jika pelanggaran >= 3.
  - `trg_update_harga_tertinggi`: Sinkronisasi harga tertinggi di sesi lelang dari tabel riwayat bid.
- ✅ **Stored Procedure:** `sp_selesaikan_lelang` untuk menutup sesi lelang dan mentransfer data pemenang secara aman.
- ✅ **View:** `v_lelang_aktif` untuk mempercepat query katalog barang yang sedang live di frontend.