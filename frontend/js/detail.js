"use strict";
const CB = window.CampusBid;
const service = window.CampusBidService;
const id = Number(new URLSearchParams(window.location.search).get("id"));
const get = key => document.getElementById(key);
const esc = CB.escapeHtml;
let auction = null;
let processing = false;
get("year").textContent = String(new Date().getFullYear());

function showMessage(message, success, status = 0) {
  const el = get("bid-message");
  el.hidden = false;
  el.textContent = message;
  el.className = `bid-message ${success ? "success" : "error"}`;
  if (status === 401) {
    const a = document.createElement("a");
    a.href = "login.html";
    a.textContent = " Buka halaman Masuk →";
    a.style.fontWeight = "700";
    el.appendChild(a);
  }
}
function updateCountdown() {
  if (!auction) return;
  get("time-left").textContent = CB.countdownText(CB.remainingMs(auction));
  const active = CB.isActive(auction);
  const canceled = auction.status_lelang === "batal";
  get("product-status").textContent = active ? "● LIVE" : canceled ? "● DIBATALKAN" : "● SELESAI";
  get("product-status").classList.toggle("ended", !active);
  get("bid-panel-title").textContent = active ? "LELANG BERLANGSUNG" : canceled ? "LELANG DIBATALKAN" : "LELANG SELESAI";
  get("bid-submit").disabled = !active || processing;
  get("bid-submit").textContent = processing ? "Memproses penawaran…" : active ? (service.isDemo ? "Ajukan Penawaran Demo ↗" : "Ajukan Penawaran ↗") : canceled ? "Lelang Dibatalkan" : "Lelang Sudah Berakhir";
  get("bid-amount").disabled = !active || processing;
  document.querySelectorAll("[data-increment]").forEach(b => b.disabled = !active || processing);
}
function showAuction(a) {
  auction = a;
  get("not-found").hidden = true;
  get("detail-view").hidden = false;
  get("breadcrumb-name").textContent = a.nama_barang;
  document.title = `${a.nama_barang} — Campus Bid`;
  const productImage = get("product-image");
  productImage.onerror = () => { productImage.onerror = null; productImage.src = CB.fallbackImage(a); };
  productImage.src = a.foto_url;
  productImage.alt = `Foto produk ${a.nama_barang}`;
  get("product-category").textContent = a.kategori;
  get("product-title").textContent = a.nama_barang;
  get("product-description").textContent = a.deskripsi;
  get("product-condition").textContent = a.kondisi;
  get("product-seller").textContent = a.nama_penjual;
  get("product-id").textContent = `#${a.id_lelang}`;
  get("starting-price").textContent = CB.rupiah(a.harga_awal);
  get("bid-hint").textContent = `Tawaran harus meningkat kelipatan ${CB.rupiah(a.kelipatan_bid)} dari harga tertinggi.`;
  get("highest-bid").textContent = CB.rupiah(a.harga_tertinggi_saat_ini);
  get("bid-count").textContent = `${a.jumlah_bid} bid`;
  get("minimum-bid").textContent = CB.rupiah(a.harga_tertinggi_saat_ini + a.kelipatan_bid);
  updateCountdown();
}
function showHistory(history) {
  get("history-count").textContent = `${auction.jumlah_bid} total bid`;
  const formatter = new Intl.DateTimeFormat("id-ID", { day:"2-digit", month:"short", hour:"2-digit", minute:"2-digit", timeZone:"Asia/Jakarta" });
  const showDate = value => {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? "Waktu tidak tersedia" : formatter.format(date);
  };
  get("bid-history").innerHTML = history.length ? history.map((bid, i) => `
    <tr><td><span class="table-person"><span class="table-avatar">${esc(String(bid.penawar || "P").slice(0,1))}</span>${esc(bid.penawar || "Peserta")}</span></td>
    <td><strong class="table-amount">${CB.rupiah(bid.nominal_bid)}</strong></td>
    <td>${esc(showDate(bid.waktu_bid))}</td>
    <td><span class="table-tag ${i===0?"tag-top":""}">${i===0 ? (service.isDemo ? "Tertinggi (demo)" : "Penawaran terbaru") : (service.isDemo ? "Contoh bid" : "Tercatat")}</span></td></tr>`).join("") : `<tr><td colspan="4" style="text-align:center;padding:26px;color:#8a94aa;font-size:15px;">Belum ada penawaran untuk barang ini.</td></tr>`;
}
let refreshing = false;
async function refresh() {
  if (refreshing || !Number.isSafeInteger(id) || id < 1) return;
  refreshing = true;
  try {
    const [a, history] = await Promise.all([service.getAuction(id), service.getHistory(id)]);
    if (!a) {
      get("detail-view").hidden = true;
      get("not-found").hidden = false;
      return;
    }
    showAuction(a);
    showHistory(history);
  } catch (err) {
    if (!auction) {
      get("detail-view").hidden = true;
      get("not-found").hidden = false;
      get("not-found").querySelector("h1").textContent = err.status === 404 ? "Barang lelang tidak ditemukan" : "Detail lelang belum dapat dimuat";
      get("not-found").querySelector("p").textContent = err.message;
    } else { showMessage(`Tidak dapat memuat data terbaru: ${err.message}`, false, err.status); }
  } finally { refreshing = false; }
}
if (!Number.isSafeInteger(id) || id < 1) {
  get("not-found").hidden = false;
  get("breadcrumb-name").textContent = "Barang tidak ditemukan";
} else {
  document.querySelectorAll("[data-increment]").forEach(button => button.addEventListener("click", () => {
    if (!CB.isActive(auction)) return;
    const multiplier = Number(button.dataset.increment);
    get("bid-amount").value = String(auction.harga_tertinggi_saat_ini + multiplier * auction.kelipatan_bid);
    get("bid-amount").focus();
  }));
  get("bid-form").addEventListener("submit", async event => {
    event.preventDefault();
    if (!auction || processing) return;
    const raw = get("bid-amount").value.trim();
    const value = Number(raw);
    if (!raw || !Number.isSafeInteger(value)) { showMessage("Masukkan nominal bid berupa angka bulat.", false); return; }
    if (!CB.isActive(auction)) { showMessage("Lelang sudah berakhir. Muat ulang data.", false); return; }
    if (value < auction.harga_tertinggi_saat_ini + auction.kelipatan_bid || (value-auction.harga_tertinggi_saat_ini) % auction.kelipatan_bid !== 0) {
      showMessage(`Tawaran minimum ${CB.rupiah(auction.harga_tertinggi_saat_ini + auction.kelipatan_bid)} dan harus mengikuti kelipatan bid.`, false);
      return;
    }
    processing = true; updateCountdown();
    try {
      const result = await service.placeBid(id, value);
      showMessage(result.message, result.ok);
      if (result.ok) { get("bid-amount").value = ""; await refresh(); }
    } catch (err) { showMessage(err.message, false, err.status); if (err.status !== 401) await refresh(); }
    finally { processing = false; updateCountdown(); }
  });
  refresh();
  setInterval(updateCountdown, 1000);
  setInterval(refresh, service.isDemo ? 3000 : window.CampusBidConfig.pollingMs);
  window.addEventListener("focus", refresh);
}
