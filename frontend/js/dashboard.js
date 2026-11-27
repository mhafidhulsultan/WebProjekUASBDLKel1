"use strict";
const CB = window.CampusBid;
const service = window.CampusBidService;
const get = id => document.getElementById(id);
const esc = CB.escapeHtml;
const money = CB.rupiah;
let selectedFilter = "semua";
let allAuctions = [];
let updating = false;
let lastStatusSignature = "";

function statusCode(a) {
  const status = CB.displayStatus(a);
  return status === "Berlangsung" ? "berlangsung" : status === "Dibatalkan" ? "batal" : "selesai";
}
function showMessage(el, message, ok, status = 0) {
  el.hidden = false; el.textContent = message;
  el.className = `dash-message ${ok ? "success" : "error"}`;
  if (status === 401) {
    const a = document.createElement("a");
    a.href = "login.html";
    a.textContent = " Masuk sekarang →";
    a.style.fontWeight = "700";
    el.appendChild(a);
  }
}
function itemTemplate(a) {
  const status = statusCode(a);
  const fallback = CB.fallbackImage(a);
  const active = status === "berlangsung";
  const badgeClass = active ? "status-live" : status === "batal" ? "status-canceled" : "status-done";
  const badgeText = active ? "● Berlangsung" : status === "batal" ? "Dibatalkan" : "Selesai";
  const countdown = active ? `Sisa ${CB.countdownText(CB.remainingMs(a))}` : status === "batal" ? "Dibatalkan penjual" : "Lelang berakhir";
  return `<article class="seller-row">
      <img class="seller-row-img" src="${esc(a.foto_url)}" alt="Foto produk ${esc(a.nama_barang)}" onerror="this.onerror=null;this.src='${esc(fallback)}'" />
      <div class="seller-row-main">
        <div class="seller-row-top"><h3>${esc(a.nama_barang)}</h3><span class="dash-status ${badgeClass}">${badgeText}</span></div>
        <div class="seller-meta"><span>${esc(a.kategori)}</span><span>Harga <strong>${money(a.harga_tertinggi_saat_ini)}</strong></span><span>${a.jumlah_bid} bid</span><span data-remaining="${a.id_lelang}">${esc(countdown)}</span></div>
        <div class="seller-row-actions"><a class="seller-action" href="detail.html?id=${a.id_lelang}">Lihat Detail ↗</a>${active ? `<button class="seller-action close-auction" type="button" data-action="selesai" data-id="${a.id_lelang}">Tutup Lelang</button><button class="seller-action cancel-auction" type="button" data-action="batal" data-id="${a.id_lelang}">Batalkan</button>` : ""}</div>
      </div></article>`;
}
function render() {
  get("metric-total").textContent = String(allAuctions.length);
  get("metric-live").textContent = String(allAuctions.filter(CB.isActive).length);
  get("metric-ended").textContent = String(allAuctions.filter(a => statusCode(a) === "selesai").length);
  const visible = allAuctions.filter(a => selectedFilter === "semua" || statusCode(a) === selectedFilter).sort((a,b) => b.id_lelang - a.id_lelang);
  get("list-total").textContent = `${visible.length} barang`;
  get("seller-list").innerHTML = visible.map(itemTemplate).join("");
  get("list-empty").hidden = visible.length !== 0;
  lastStatusSignature = allAuctions.map(a => `${a.id_lelang}:${statusCode(a)}`).join("|");
}
async function loadSellerAuctions() {
  if (updating) return;
  updating = true;
  try {
    allAuctions = await service.getSellerAuctions();
    get("load-message").hidden = true;
    render();
  } catch (err) { showMessage(get("load-message"), `Tidak dapat memuat dashboard: ${err.message}`, false, err.status); }
  finally { updating = false; }
}
document.querySelectorAll("[data-filter]").forEach(button => {
  button.addEventListener("click", () => {
    selectedFilter = button.dataset.filter;
    document.querySelectorAll("[data-filter]").forEach(b => {
      const on = b === button;
      b.classList.toggle("active", on);
      b.setAttribute("aria-pressed", String(on));
    });
    render();
  });
});
get("seller-list").addEventListener("click", async event => {
  const button = event.target.closest("button[data-action]");
  if (!button || button.disabled) return;
  const id = Number(button.dataset.id);
  const a = allAuctions.find(item => item.id_lelang === id);
  if (!a) return;
  const cancel = button.dataset.action === "batal";
  const prompt = cancel ? `Batalkan lelang “${a.nama_barang}”?` : `Tutup lelang “${a.nama_barang}”?`;
  if (!window.confirm(prompt)) return;
  button.disabled = true;
  try {
    const result = await service.setSellerStatus(id, button.dataset.action);
    showMessage(get("action-message"), result.message, result.ok);
  } catch (err) { showMessage(get("action-message"), err.message, false, err.status); }
  finally { button.disabled = false; await loadSellerAuctions(); }
});
const form = get("add-auction-form");
get("item-photo").addEventListener("change", event => {
  const preview = get("item-preview");
  preview.onerror = () => { preview.onerror = null; preview.src = CB.fallbackImageOptions[event.target.value] || CB.fallbackImageOptions.books; };
  preview.src = CB.imageOptions[event.target.value] || CB.imageOptions.books;
});
form.addEventListener("input", () => { get("form-message").hidden = true; });
form.addEventListener("submit", async event => {
  event.preventDefault();
  if (!form.reportValidity()) return;
  const values = Object.fromEntries(new FormData(form).entries());
  const button = form.querySelector('[type="submit"]');
  button.disabled = true;
  try {
    const result = await service.addSellerAuction(values);
    showMessage(get("form-message"), result.message, result.ok);
    if (!result.ok) return;
    selectedFilter = "semua";
    document.querySelector('[data-filter="semua"]').click();
    form.reset();
    get("item-preview").onerror = () => { get("item-preview").onerror = null; get("item-preview").src = CB.fallbackImageOptions.books; };
    get("item-preview").src = CB.imageOptions.books;
    await loadSellerAuctions();
    get("item-name").focus();
  } catch (err) { showMessage(get("form-message"), err.message, false, err.status); }
  finally { button.disabled = false; }
});
get("year").textContent = String(new Date().getFullYear());
loadSellerAuctions();
setInterval(() => {
  // Countdown dapat berubah setiap detik tanpa membuat request ke backend.
  const signature = allAuctions.map(a => `${a.id_lelang}:${statusCode(a)}`).join("|");
  if (signature !== lastStatusSignature) render();
  for (const element of document.querySelectorAll("[data-remaining]")) {
    const a = allAuctions.find(item => item.id_lelang === Number(element.dataset.remaining));
    if (a && CB.isActive(a)) element.textContent = `Sisa ${CB.countdownText(CB.remainingMs(a))}`;
  }
}, 1000);
setInterval(loadSellerAuctions, service.isDemo ? 3000 : window.CampusBidConfig.pollingMs);
window.addEventListener("pageshow", loadSellerAuctions);
