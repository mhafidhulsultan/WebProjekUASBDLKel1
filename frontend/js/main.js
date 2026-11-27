"use strict";
/* Beranda Campus Bid: katalog, pencarian, favorit, lelang unggulan, countdown. */
const {rupiah, remainingMs, isActive, countdownText, escapeHtml} = window.CampusBid;
const service = window.CampusBidService;
const grid = document.getElementById("auction-grid");
const searchInput = document.getElementById("search-input");
const categoryButtons = [...document.querySelectorAll("[data-category]")];
const sortSelect = document.getElementById("sort-select");
const emptyState = document.getElementById("empty-state");
const resultCaption = document.getElementById("result-caption");
const activeCounter = document.getElementById("active-counter");
const errorNode = document.getElementById("catalog-error");
const favoritesButton = document.getElementById("favorites-only");
const favoritesCount = document.getElementById("favorites-count");
const toast = document.getElementById("favorite-notification");
let auctions = [];
let selectedCategory = "Semua";
let favoritesOnly = false;
let featureIndex = 0;
let loading = false;
let toastTimeout;
const favoriteKey = "campus-bid-favorites-v1";
let favorites = new Set();
try {
  const stored = JSON.parse(sessionStorage.getItem(favoriteKey) || "[]");
  if (Array.isArray(stored)) favorites = new Set(stored.map(Number).filter(Number.isFinite));
} catch { /* Browser dengan storage nonaktif tetap bisa memakai fitur hingga refresh */ }

function saveFavorites() {
  try { sessionStorage.setItem(favoriteKey, JSON.stringify([...favorites])); } catch { /* optional */ }
  favoritesCount.textContent = String(favorites.size);
}
function showToast(message) {
  if (!toast) return;
  toast.textContent = message;
  toast.hidden = false;
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => { toast.hidden = true; }, 2800);
}
function cardTemplate(a) {
  const active = isActive(a);
  const canceled = a.status_lelang === "batal";
  const statusText = active ? "AKTIF" : canceled ? "BATAL" : "SELESAI";
  const fallback = window.CampusBid.fallbackImage(a);
  const saved = favorites.has(a.id_lelang);
  return `<article class="product-card">
    <div class="card-image">
      <a href="detail.html?id=${a.id_lelang}" aria-label="Buka ${escapeHtml(a.nama_barang)}"><img src="${escapeHtml(a.foto_url)}" alt="Foto ${escapeHtml(a.nama_barang)}" loading="lazy" onerror="this.onerror=null;this.src='${escapeHtml(fallback)}'" /></a>
      <span class="card-category">${escapeHtml(a.kategori)}</span>
      <span class="card-status ${active ? "" : "expired"}">${statusText}</span>
      <button class="card-favorite" type="button" data-favorite="${a.id_lelang}" aria-pressed="${saved}" aria-label="${saved ? "Hapus" : "Simpan"} ${escapeHtml(a.nama_barang)} ${saved ? "dari" : "ke"} favorit" title="${saved ? "Hapus favorit" : "Simpan favorit"}">${saved ? "♥" : "♡"}</button>
    </div>
    <div class="card-body">
      <div class="card-seller"><span class="seller-avatar" aria-hidden="true">${escapeHtml((a.nama_penjual || "P")[0])}</span> Oleh ${escapeHtml(a.nama_penjual)}</div>
      <h3 class="card-title"><a href="detail.html?id=${a.id_lelang}">${escapeHtml(a.nama_barang)}</a></h3>
      <p class="card-condition">${escapeHtml(a.kondisi)}</p>
      <div class="card-bottomline">
        <div><span class="price-label">Tawaran tertinggi</span><strong class="price-value">${rupiah(a.harga_tertinggi_saat_ini)}</strong></div>
        <div class="time-wrap"><span class="time-label">Sisa waktu</span><strong class="time-value" data-countdown="${a.id_lelang}">${countdownText(remainingMs(a))}</strong></div>
      </div>
      <div class="card-footer"><span class="bid-amount"><b>${a.jumlah_bid}</b> penawaran</span><a class="details-button" href="detail.html?id=${a.id_lelang}" aria-label="Lihat detail ${escapeHtml(a.nama_barang)}">Lihat lelang ↗</a></div>
    </div>
  </article>`;
}
function getVisibleAuctions() {
  const query = searchInput.value.trim().toLocaleLowerCase("id-ID");
  const filtered = auctions.filter(a => (selectedCategory === "Semua" || a.kategori === selectedCategory)
    && (!favoritesOnly || favorites.has(a.id_lelang))
    && `${a.nama_barang} ${a.kategori} ${a.deskripsi}`.toLocaleLowerCase("id-ID").includes(query));
  switch (sortSelect.value) {
    case "termurah": return filtered.sort((a,b) => a.harga_tertinggi_saat_ini - b.harga_tertinggi_saat_ini);
    case "termahal": return filtered.sort((a,b) => b.harga_tertinggi_saat_ini - a.harga_tertinggi_saat_ini);
    case "terbaru": return filtered.sort((a,b) => b.waktu_selesai - a.waktu_selesai);
    default: return filtered.sort((a,b) => a.waktu_selesai - b.waktu_selesai);
  }
}
function renderAuctions() {
  const visible = getVisibleAuctions();
  grid.innerHTML = visible.map(cardTemplate).join("");
  emptyState.hidden = visible.length !== 0 || !errorNode.hidden;
  const message = favoritesOnly && !visible.length ? "Belum ada favorit untuk filter ini. Simpan barang dengan menekan ikon hati pada kartu." :
    "Coba kata kunci lain atau pilih kategori Semua Barang.";
  const emptyP = emptyState.querySelector("p");
  if (emptyP) emptyP.textContent = message;
  resultCaption.textContent = `Menampilkan ${visible.length} dari ${auctions.length} barang${favoritesOnly ? " · hanya favorit" : ""}`;
  activeCounter.textContent = `${auctions.filter(isActive).length} lelang aktif`;
  saveFavorites();
}
function renderFeature() {
  const find = id => document.getElementById(id);
  if (!auctions.length) {
    find("feature-index").textContent = "00 / 00";
    find("feature-name").textContent = "Belum ada lelang ditampilkan";
    find("feature-price").textContent = "—";
    find("feature-category").textContent = "KATALOG BELUM TERSEDIA";
    find("feature-image").src = window.CampusBid.fallbackImageOptions.books;
    find("feature-link").hidden = true;
    find("feature-prev").disabled = true;
    find("feature-next").disabled = true;
    return;
  }
  find("feature-link").hidden = false;
  find("feature-prev").disabled = false;
  find("feature-next").disabled = false;
  const a = auctions[featureIndex % auctions.length];
  find("feature-index").textContent = `${String((featureIndex % auctions.length)+1).padStart(2,"0")} / ${String(auctions.length).padStart(2,"0")}`;
  find("feature-name").textContent = a.nama_barang;
  find("feature-price").textContent = rupiah(a.harga_tertinggi_saat_ini);
  find("feature-category").textContent = `${a.kategori.toUpperCase()} · ${isActive(a) ? "BERLANGSUNG" : "SELESAI"}`;
  const picture = find("feature-image");
  picture.onerror = () => { picture.onerror = null; picture.src = window.CampusBid.fallbackImage(a); };
  picture.src = a.foto_url;
  picture.alt = `Foto ${a.nama_barang}`;
  find("feature-link").href = `detail.html?id=${a.id_lelang}`;
}
function stepFeature(direction) {
  if (!auctions.length) return;
  featureIndex = (featureIndex + direction + auctions.length) % auctions.length;
  renderFeature();
}
async function loadAuctions() {
  if (loading) return;
  loading = true;
  try {
    auctions = await service.getAuctions();
    errorNode.hidden = true;
    if (auctions.length) featureIndex %= auctions.length;
    else featureIndex = 0;
    renderAuctions();
    renderFeature();
  } catch (err) {
    errorNode.textContent = `Katalog belum dapat dimuat: ${err.message}`;
    errorNode.hidden = false;
    emptyState.hidden = true;
    auctions = []; // Jangan tampilkan lelang lama seolah-olah datanya terbaru.
    grid.innerHTML = "";
    resultCaption.textContent = "Katalog belum tersedia";
    activeCounter.textContent = "Koneksi belum tersedia";
    renderFeature();
  } finally { loading = false; }
}
categoryButtons.forEach(button => button.addEventListener("click", () => {
  selectedCategory = button.dataset.category;
  categoryButtons.forEach(item => {
    const selected = item === button;
    item.classList.toggle("is-active", selected);
    item.setAttribute("aria-pressed", String(selected));
  });
  renderAuctions();
}));
document.querySelectorAll("[data-quick-search]").forEach(button => {
  button.addEventListener("click", () => {
    searchInput.value = button.dataset.quickSearch;
    categoryButtons.find(item => item.dataset.category === "Semua")?.click();
    renderAuctions();
    document.getElementById("katalog")?.scrollIntoView({behavior:"smooth", block:"start"});
    searchInput.focus({preventScroll:true});
  });
});
searchInput.addEventListener("input", renderAuctions);
sortSelect.addEventListener("change", renderAuctions);
favoritesButton.addEventListener("click", () => {
  favoritesOnly = !favoritesOnly;
  favoritesButton.setAttribute("aria-pressed",String(favoritesOnly));
  renderAuctions();
});
grid.addEventListener("click", event => {
  const button = event.target.closest("[data-favorite]");
  if (!button) return;
  const id = Number(button.dataset.favorite);
  if (favorites.has(id)) { favorites.delete(id); showToast("Barang dihapus dari favorit"); }
  else { favorites.add(id); showToast("Barang berhasil disimpan ke favorit"); }
  renderAuctions();
});
document.getElementById("feature-prev").addEventListener("click", () => stepFeature(-1));
document.getElementById("feature-next").addEventListener("click", () => stepFeature(1));
document.getElementById("reset-filters").addEventListener("click", () => {
  searchInput.value = "";
  favoritesOnly = false;
  favoritesButton.setAttribute("aria-pressed","false");
  categoryButtons.find(button => button.dataset.category === "Semua")?.click();
  searchInput.focus();
});
setInterval(() => {
  for (const element of document.querySelectorAll("[data-countdown]")) {
    const a = auctions.find(item => item.id_lelang === Number(element.dataset.countdown));
    if (a) element.textContent = countdownText(remainingMs(a));
  }
  const shown = getVisibleAuctions();
  if ([...document.querySelectorAll(".product-card")].some((card,index) => shown[index] && !isActive(shown[index]) && card.querySelector(".card-status")?.textContent === "AKTIF")) renderAuctions();
}, 1000);
setInterval(loadAuctions, service.isDemo ? 3000 : window.CampusBidConfig.pollingMs);
window.addEventListener("pageshow", loadAuctions);
window.addEventListener("focus", loadAuctions);
document.getElementById("year").textContent = String(new Date().getFullYear());
saveFavorites();
renderFeature(); // Hilangkan konten contoh saat API masih memuat data.
loadAuctions();
