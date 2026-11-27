"use strict";
/* Satu adapter untuk mode demo dan REST API; tidak pernah fallback ke data demo saat API gagal. */
window.CampusBidService = (() => {
  const cfg = window.CampusBidConfig;
  const demo = window.CampusBid;
  const isDemo = cfg.mode !== "api";
  const base = cfg.apiBaseUrl.replace(/\/+$/, "");
  const unbox = value => value && typeof value === "object" && Object.hasOwn(value, "data") ? value.data : value;

  async function request(path, { method = "GET", body } = {}) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 12000);
    let response;
    try {
      response = await fetch(`${base}${path}`, {
        method,
        headers: { Accept: "application/json", ...(body === undefined ? {} : { "Content-Type": "application/json" }) },
        credentials: "include",
        signal: controller.signal,
        ...(body === undefined ? {} : { body: JSON.stringify(body) })
      });
    } catch (error) {
      const err = new Error(error?.name === "AbortError"
        ? "Server terlalu lama merespons. Periksa koneksi dan coba lagi."
        : "Tidak dapat terhubung ke backend. Pastikan server Express berjalan dan CORS sesuai.");
      err.status = 0;
      throw err;
    } finally { clearTimeout(timeout); }

    let payload = null;
    try {
      if (response.status !== 204) {
        if (typeof response.text === "function") {
          const text = await response.text();
          payload = text.trim() ? JSON.parse(text) : null;
        } else if (typeof response.json === "function") {
          payload = await response.json();
        }
      }
    } catch {
      if (response.ok) throw new Error("Respons backend bukan JSON yang valid.");
      // Backend bisa mengirim HTML pada error 500. Tetap tampilkan HTTP status dengan aman.
    }

    if (!response.ok) {
      const fallback = response.status === 401 ? "Sesi belum aktif. Silakan masuk terlebih dahulu."
        : response.status === 403 ? "Akun ini tidak memiliki izin untuk tindakan tersebut."
        : response.status === 404 ? "Data atau endpoint tidak ditemukan di backend."
        : response.status === 409 ? "Penawaran atau status lelang sudah berubah. Muat ulang lalu coba lagi."
        : response.status >= 500 ? "Server sedang mengalami gangguan. Coba lagi nanti."
        : `Permintaan tidak berhasil (HTTP ${response.status}).`;
      const message = payload?.message || payload?.error?.message || payload?.data?.message;
      const error = new Error(typeof message === "string" && message.length <= 240 ? message : fallback);
      error.status = response.status;
      throw error;
    }
    if (payload?.ok === false || payload?.success === false) {
      const error = new Error(typeof payload.message === "string" ? payload.message : "Tindakan ditolak backend.");
      error.status = response.status;
      throw error;
    }
    return unbox(payload);
  }

  // Oracle dapat mengembalikan NUMBER sebagai number/string, dan timestamp sebagai ISO string.
  function auction(raw) {
    if (!raw || typeof raw !== "object") throw new Error("Format data lelang backend tidak valid.");
    const end = typeof raw.waktu_selesai === "number" ? raw.waktu_selesai : Date.parse(raw.waktu_selesai);
    if (!Number.isFinite(end)) throw new Error("Backend harus mengirim waktu_selesai ISO 8601 dengan zona waktu.");
    const id = Number(raw.id_lelang);
    if (!Number.isSafeInteger(id) || id < 1) throw new Error("Backend mengirim id_lelang tidak valid.");
    return {
      ...raw,
      id_lelang: id,
      harga_awal: Number(raw.harga_awal),
      kelipatan_bid: Number(raw.kelipatan_bid),
      harga_tertinggi_saat_ini: Number(raw.harga_tertinggi_saat_ini ?? raw.harga_awal),
      jumlah_bid: Number(raw.jumlah_bid ?? 0),
      waktu_selesai: end,
      status_lelang: String(raw.status_lelang || "berlangsung").toLowerCase(),
      nama_penjual: raw.nama_penjual || "Penjual",
      foto_url: raw.foto_url || demo.fallbackImageOptions.books,
      kategori: raw.kategori || "Lainnya",
      kondisi: raw.kondisi || "Tidak disebutkan",
      deskripsi: raw.deskripsi || "Belum ada deskripsi"
    };
  }
  function historyItem(raw) {
    return { ...raw, penawar: raw.penawar || raw.nama_penawar || "Peserta",
      nominal_bid: Number(raw.nominal_bid), waktu_bid: raw.waktu_bid };
  }
  function asAuctions(value) {
    if (!Array.isArray(value)) throw new Error("Backend harus mengembalikan array data lelang.");
    return value.map(auction);
  }
  function asBids(value) {
    if (!Array.isArray(value)) throw new Error("Backend harus mengembalikan array riwayat penawaran.");
    return value.map(historyItem);
  }
  async function change(path, body) {
    const result = await request(path, { method: "POST", body });
    return { ok: true, message: result?.message || "Berhasil diproses oleh server.",
      id: result?.id_lelang ?? result?.id };
  }
  async function currentUser() {
    if (isDemo) return null;
    try {
      const result = await request("/auth/me");
      const user = result?.user || result?.pengguna || result;
      return user && typeof user === "object" && (user.nama || user.email || user.id_user) ? user : null;
    } catch (error) {
      if (error.status === 401) return null;
      throw error;
    }
  }
  return Object.freeze({
    isDemo,
    getAuctions: async () => isDemo ? demo.getAuctions() : asAuctions(await request("/lelang")),
    getAuction: async id => isDemo ? demo.getAuction(id) : auction(await request(`/lelang/${encodeURIComponent(id)}`)),
    getHistory: async id => isDemo ? demo.getHistory(id) : asBids(await request(`/lelang/${encodeURIComponent(id)}/bids`)),
    getSellerAuctions: async () => isDemo ? demo.getSellerAuctions() : asAuctions(await request("/me/lelang")),
    placeBid: async (id, nominal) => isDemo ? demo.placeDemoBid(id, nominal) : change(`/lelang/${encodeURIComponent(id)}/bids`, { nominal_bid: nominal }),
    addSellerAuction: async fields => isDemo ? demo.addSellerAuction(fields) : change("/lelang", {
      nama_barang: fields.nama_barang, deskripsi: fields.deskripsi,
      kategori: fields.kategori, kondisi: fields.kondisi,
      foto_url: demo.fallbackImageOptions[fields.foto] || demo.fallbackImageOptions.books,
      harga_awal: Number(fields.harga_awal), kelipatan_bid: Number(fields.kelipatan_bid),
      durasi_jam: Number(fields.durasi_jam)
    }),
    setSellerStatus: async (id, action) => {
      if (!["batal", "selesai"].includes(action)) throw new Error("Tindakan lelang tidak dikenal.");
      return isDemo ? demo.setSellerStatus(id, action) : change(`/lelang/${encodeURIComponent(id)}/${action === "batal" ? "batal" : "tutup"}`, {});
    },
    login: async ({ email, password }) => isDemo ? {ok:false, message:"Mode demo belum melakukan login sungguhan."} : change("/auth/login", {email,password}),
    register: async ({ nama, npm, email, no_wa, password }) => isDemo ? {ok:false, message:"Mode demo belum membuat akun."} : change("/auth/register", {nama,npm,email,no_wa,password}),
    currentUser,
    logout: async () => isDemo ? {ok:false, message:"Belum ada sesi demo untuk dikeluarkan."} : change("/auth/logout", {})
  });
})();
