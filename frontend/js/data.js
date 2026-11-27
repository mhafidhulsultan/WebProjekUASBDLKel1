"use strict";
/*
 * Campus Bid — data demo untuk beranda, detail, dan dashboard penjual.
 * Tidak ada request API ataupun penawaran nyata di sini.
 * Data penawaran simulasi hanya disimpan untuk tab ini (sessionStorage).
 * Kontrak dengan backend nanti: GET /api/lelang, GET /api/lelang/:id,
 * GET /api/lelang/:id/bids, POST /api/lelang/:id/bids (otoritatif di server).
 */
window.CampusBid = (() => {
  const startKey = "campusbid-demo-start-v3";
  const bidKey = "campusbid-demo-bids-v3";
  const sellerKey = "campusbid-demo-seller-items-v4";
  const statusKey = "campusbid-demo-auction-status-v4";
  const durations = [4 * 3600000 + 23 * 60000 + 20000, 1 * 3600000 + 42 * 60000, 12 * 3600000 + 17 * 60000, 8 * 3600000 + 5 * 60000, 51 * 3600000, 23 * 3600000 + 12 * 60000];
  let fallbackStart = Date.now();
  let fallbackBids = {};
  const safeRead = (key) => { try { return sessionStorage.getItem(key); } catch { return null; } };
  const safeWrite = (key, value) => { try { sessionStorage.setItem(key, value); } catch { /* tetap jalan tanpa storage */ } };
  const storedStart = Number(safeRead(startKey));
  const startAt = Number.isFinite(storedStart) && storedStart > 0 && storedStart <= Date.now() ? storedStart : fallbackStart;
  safeWrite(startKey, String(startAt));

  // Enam barang sesuai atribut barang, sesi_lelang, dan users (nama penjual).
  const seeds = [
    { id_lelang: 1, id_barang: 101, nama_barang: "Laptop Kuliah 14 inci", kategori: "Elektronik", kondisi: "Bekas, kondisi sangat baik", deskripsi: "Laptop 14 inci untuk tugas kuliah, masih berfungsi baik dan siap dipakai. Cocok untuk mengetik laporan, mengerjakan tugas, dan belajar pemrograman.", foto_url: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=1200&q=84", nama_penjual: "Nadia", harga_awal: 2500000, kelipatan_bid: 50000, harga_tertinggi_saat_ini: 2850000, jumlah_bid: 12, status_lelang: "berlangsung" },
    { id_lelang: 2, id_barang: 102, nama_barang: "Keyboard Mechanical", kategori: "Aksesoris", kondisi: "Bekas, kondisi baik", deskripsi: "Keyboard mechanical untuk mengetik dan belajar. Semua tombol berfungsi dan sudah dibersihkan.", foto_url: "https://images.unsplash.com/photo-1595225476474-87563907a212?auto=format&fit=crop&w=900&q=84", nama_penjual: "Farhan", harga_awal: 250000, kelipatan_bid: 10000, harga_tertinggi_saat_ini: 350000, jumlah_bid: 8, status_lelang: "berlangsung" },
    { id_lelang: 3, id_barang: 103, nama_barang: "Headphone Wireless", kategori: "Elektronik", kondisi: "Bekas, kondisi sangat baik", deskripsi: "Headphone nirkabel untuk belajar dan mendengarkan audio, baterai masih baik. Kelengkapan sesuai foto ilustrasi.", foto_url: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=84", nama_penjual: "Sarah", harga_awal: 300000, kelipatan_bid: 10000, harga_tertinggi_saat_ini: 420000, jumlah_bid: 6, status_lelang: "berlangsung" },
    { id_lelang: 4, id_barang: 104, nama_barang: "Tas Ransel Kampus", kategori: "Aksesoris", kondisi: "Bekas, kondisi baik", deskripsi: "Tas ransel untuk laptop dan buku kuliah. Resleting dan tali masih normal.", foto_url: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=84", nama_penjual: "Rizky", harga_awal: 100000, kelipatan_bid: 5000, harga_tertinggi_saat_ini: 160000, jumlah_bid: 10, status_lelang: "berlangsung" },
    { id_lelang: 5, id_barang: 105, nama_barang: "Paket Buku Pemrograman", kategori: "Buku", kondisi: "Bekas, halaman lengkap", deskripsi: "Paket buku referensi dasar pemrograman dan algoritma untuk mahasiswa. Tidak ada halaman yang hilang.", foto_url: "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=900&q=84", nama_penjual: "Alya", harga_awal: 75000, kelipatan_bid: 5000, harga_tertinggi_saat_ini: 110000, jumlah_bid: 5, status_lelang: "berlangsung" },
    { id_lelang: 6, id_barang: 106, nama_barang: "Kamera Digital", kategori: "Elektronik", kondisi: "Bekas, kondisi baik", deskripsi: "Kamera digital dengan lensa kit untuk dokumentasi kegiatan kampus. Cocok untuk belajar fotografi.", foto_url: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=900&q=84", nama_penjual: "Dimas", harga_awal: 1600000, kelipatan_bid: 50000, harga_tertinggi_saat_ini: 1900000, jumlah_bid: 7, status_lelang: "berlangsung" }
  ];
  // Kedua contoh di bawah adalah barang milik akun penjual simulasi.
  // Ini bukan akun yang sedang login; belum ada autentikasi.
  const sellerSeeds = [
    { id_lelang: 7, id_barang: 107, nama_barang: "Paket Buku Kalkulus", kategori: "Buku", kondisi: "Bekas, kondisi baik", deskripsi: "Tiga buku kalkulus dengan halaman lengkap, cocok untuk referensi semester awal.", foto_url: "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=900&q=84", nama_penjual: "Anda (Demo)", harga_awal: 85000, kelipatan_bid: 5000, harga_tertinggi_saat_ini: 85000, jumlah_bid: 0, status_lelang: "berlangsung", pemilik_demo: true, waktu_selesai: startAt + 26 * 3600000 },
    { id_lelang: 8, id_barang: 108, nama_barang: "Tas Ransel Harian", kategori: "Aksesoris", kondisi: "Bekas, kondisi baik", deskripsi: "Tas ransel mahasiswa dengan resleting berfungsi, contoh lelang yang sudah selesai.", foto_url: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=84", nama_penjual: "Anda (Demo)", harga_awal: 90000, kelipatan_bid: 5000, harga_tertinggi_saat_ini: 90000, jumlah_bid: 0, status_lelang: "selesai", pemilik_demo: true, waktu_selesai: startAt - 2 * 3600000 }
  ];
  const imageOptions = Object.freeze({
    laptop: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=1200&q=84", keyboard: "https://images.unsplash.com/photo-1595225476474-87563907a212?auto=format&fit=crop&w=900&q=84",
    headphone: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=84", backpack: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=84",
    books: "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=900&q=84", camera: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=900&q=84"
  });
  // Foto untuk tampilan premium; fallback SVG lokal menjamin demo tetap usable offline.
  const fallbackImageOptions = Object.freeze({
    laptop:"assets/images/laptop.svg", keyboard:"assets/images/keyboard.svg",
    headphone:"assets/images/headphone.svg", backpack:"assets/images/backpack.svg",
    books:"assets/images/books.svg", camera:"assets/images/camera.svg"
  });
  const fallbackImage = auction => {
    const label = `${auction?.nama_barang || ""} ${auction?.foto_url || ""}`.toLowerCase();
    const key = Object.keys(fallbackImageOptions).find(k => label.includes(k)) ||
      (/buku|kalkulus|pemrograman/.test(label) ? "books" : /tas|ransel/.test(label) ? "backpack" :
       /headphone|headset/.test(label) ? "headphone" : /kamera/.test(label) ? "camera" :
       /keyboard/.test(label) ? "keyboard" : "laptop");
    return fallbackImageOptions[key];
  };
  const rupiah = number => new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(number).replace(/\s/g, "");
  const escapeHtml = value => String(value).replace(/[&<>"']/g, char => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[char]));
  const countdownText = ms => {
    if (ms <= 0) return "Sudah berakhir";
    const n = Math.ceil(ms / 1000), d = Math.floor(n / 86400), h = Math.floor(n % 86400 / 3600), m = Math.floor(n % 3600 / 60), s = n % 60;
    return d > 0 ? `${d}h ${String(h).padStart(2,"0")}j ${String(m).padStart(2,"0")}m` : `${String(h).padStart(2,"0")}j ${String(m).padStart(2,"0")}m ${String(s).padStart(2,"0")}d`;
  };
  function readObject(key) {
    try {
      const raw = safeRead(key);
      if (!raw) return {};
      const val = JSON.parse(raw);
      return val && typeof val === "object" && !Array.isArray(val) ? val : {};
    } catch { return {}; }
  }
  function readSellerItems() {
    try {
      const value = JSON.parse(safeRead(sellerKey) || "[]");
      return Array.isArray(value) ? value.filter(a => a && Number.isSafeInteger(a.id_lelang) && a.pemilik_demo === true) : [];
    } catch { return []; }
  }
  function getAuctions() {
    const bidsById = readObject(bidKey);
    const overrides = readObject(statusKey);
    const all = [...seeds.map((seed, i) => ({ ...seed, waktu_selesai: startAt + durations[i] })), ...sellerSeeds, ...readSellerItems()];
    return all.map(item => {
      const additions = Array.isArray(bidsById[item.id_lelang]) ? bidsById[item.id_lelang] : [];
      const valid = additions.filter(b => Number.isSafeInteger(b.nominal_bid) && b.nominal_bid > item.harga_tertinggi_saat_ini);
      const highest = valid.reduce((acc, b) => Math.max(acc, b.nominal_bid), item.harga_tertinggi_saat_ini);
      return { ...item,
        status_lelang: item.pemilik_demo && ["selesai","batal"].includes(overrides[item.id_lelang]) ? overrides[item.id_lelang] : item.status_lelang,
        harga_tertinggi_saat_ini: highest,
        jumlah_bid: item.jumlah_bid + valid.length };
    });
  }
  const getAuction = id => getAuctions().find(a => a.id_lelang === Number(id));
  const getSellerAuctions = () => getAuctions().filter(a => a.pemilik_demo);
  const remainingMs = auction => Math.max(0, auction.waktu_selesai - Date.now());
  const isActive = auction => Boolean(auction) && auction.status_lelang === "berlangsung" && remainingMs(auction) > 0;
  const displayStatus = auction => auction.status_lelang === "batal" ? "Dibatalkan" : isActive(auction) ? "Berlangsung" : "Selesai";
  function getHistory(id) {
    const a = getAuction(id);
    if (!a) return [];
    const bidsById = readObject(bidKey);
    const additions = Array.isArray(bidsById[a.id_lelang]) ? bidsById[a.id_lelang] : [];
    // Riwayat statis hanya contoh untuk enam produk awal, bukan seluruh jumlah_bid.
    const seed = seeds.find(s => s.id_lelang === a.id_lelang);
    const sample = seed ? [3,2,1,0].map((step, i) => ({
      id_bid: `contoh-${a.id_lelang}-${i}`,
      penawar: ["Rani", "Fikri", "Putri", "Zaki"][i],
      nominal_bid: seed.harga_tertinggi_saat_ini - step * seed.kelipatan_bid,
      waktu_bid: startAt - (4-i) * 13*60000,
      dummy: true
    })).filter(b => b.nominal_bid >= seed.harga_awal) : [];
    return [...sample, ...additions].sort((a,b) => b.waktu_bid - a.waktu_bid);
  }
  function placeDemoBid(id, nominal) {
    const auction = getAuction(id);
    if (!auction) return { ok:false, message:"Barang lelang tidak ditemukan." };
    if (!isActive(auction)) return { ok:false, message:"Sesi lelang simulasi ini sudah tidak aktif." };
    if (!Number.isSafeInteger(nominal) || nominal > 1e9) return { ok:false, message:"Masukkan nominal bulat yang valid (maksimum Rp1.000.000.000)." };
    const minimum = auction.harga_tertinggi_saat_ini + auction.kelipatan_bid;
    if (nominal < minimum) return { ok:false, message:`Tawaran minimum adalah ${rupiah(minimum)}.` };
    if ((nominal - auction.harga_tertinggi_saat_ini) % auction.kelipatan_bid !== 0) return { ok:false, message:`Gunakan kelipatan ${rupiah(auction.kelipatan_bid)} dari harga tertinggi.` };
    const state = readObject(bidKey);
    if (!Array.isArray(state[auction.id_lelang])) state[auction.id_lelang] = [];
    state[auction.id_lelang].push({ id_bid:`demo-${Date.now()}-${state[auction.id_lelang].length}`, penawar:"Mahasiswa Demo", nominal_bid:nominal, waktu_bid:Date.now(), dummy:true });
    safeWrite(bidKey, JSON.stringify(state));
    return { ok:true, message:`Tawaran demo ${rupiah(nominal)} berhasil dicatat pada tab ini.` };
  }
  function addSellerAuction(fields) {
    const name = String(fields.nama_barang || "").trim();
    const description = String(fields.deskripsi || "").trim();
    const category = String(fields.kategori || "");
    const condition = String(fields.kondisi || "");
    const startingPrice = Number(fields.harga_awal);
    const step = Number(fields.kelipatan_bid);
    const hours = Number(fields.durasi_jam);
    const image = imageOptions[fields.foto] || imageOptions.books;
    if (name.length < 5 || name.length > 80) return { ok:false, message:"Nama barang harus terdiri dari 5–80 karakter." };
    if (description.length < 15 || description.length > 500) return { ok:false, message:"Deskripsi barang harus terdiri dari 15–500 karakter." };
    if (!["Elektronik","Aksesoris","Buku"].includes(category)) return { ok:false, message:"Kategori barang tidak valid." };
    if (!["Bekas, kondisi sangat baik","Bekas, kondisi baik","Bekas, kondisi cukup"].includes(condition)) return { ok:false, message:"Pilih kondisi barang yang tersedia." };
    if (!Number.isSafeInteger(startingPrice) || startingPrice < 1000 || startingPrice > 1e9) return { ok:false, message:"Harga awal harus Rp1.000–Rp1.000.000.000." };
    if (!Number.isSafeInteger(step) || step < 1000 || step > 1e6) return { ok:false, message:"Kelipatan bid harus Rp1.000–Rp1.000.000." };
    if (!Number.isInteger(hours) || hours < 1 || hours > 168) return { ok:false, message:"Durasi lelang harus 1–168 jam." };
    const items = readSellerItems();
    const maxId = Math.max(8, ...items.map(a => a.id_lelang));
    const id = maxId + 1;
    const newAuction = {
      id_lelang:id, id_barang:100 + id, nama_barang:name, kategori:category,
      kondisi:condition, deskripsi:description, foto_url:image, nama_penjual:"Anda (Demo)",
      harga_awal:startingPrice, kelipatan_bid:step, harga_tertinggi_saat_ini:startingPrice,
      jumlah_bid:0, status_lelang:"berlangsung", pemilik_demo:true,
      waktu_mulai:Date.now(), waktu_selesai:Date.now() + hours * 3600000
    };
    items.push(newAuction);
    safeWrite(sellerKey, JSON.stringify(items));
    // Jika browser tidak mendukung sessionStorage, tidak mengklaim penyimpanan berhasil.
    if (!readSellerItems().some(a => a.id_lelang === id)) return { ok:false, message:"Penyimpanan demo tidak tersedia di browser ini. Coba buka melalui Live Server." };
    return { ok:true, id, message:`Barang “${name}” berhasil ditambahkan sebagai lelang demo.` };
  }
  function setSellerStatus(id, action) {
    const auction = getAuction(id);
    if (!auction || !auction.pemilik_demo) return { ok:false, message:"Hanya barang penjual demo yang dapat dikelola." };
    if (!isActive(auction)) return { ok:false, message:"Lelang sudah tidak aktif dan tidak bisa diubah lagi dalam demo." };
    if (!["selesai","batal"].includes(action)) return { ok:false, message:"Status tidak dikenali." };
    const statuses = readObject(statusKey);
    statuses[auction.id_lelang] = action;
    safeWrite(statusKey, JSON.stringify(statuses));
    if (getAuction(id).status_lelang !== action) return { ok:false, message:"Status tidak dapat disimpan di browser ini. Coba Live Server." };
    return { ok:true, message:action === "selesai" ? "Lelang demo ditutup. Pemenang dan transaksi belum diproses." : "Lelang demo berhasil dibatalkan." };
  }
  return { getAuctions, getAuction, getSellerAuctions, getHistory, placeDemoBid, addSellerAuction, setSellerStatus,
    isActive, displayStatus, remainingMs, countdownText, rupiah, escapeHtml, imageOptions, fallbackImageOptions, fallbackImage };
})();
