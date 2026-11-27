"use strict";
// Navbar responsif dan keterangan mode; seluruh klaim data asli harus berasal dari server.
(() => {
  const isDemo = window.CampusBidService.isDemo;
  document.querySelectorAll(".mobile-menu-toggle").forEach(button => {
    const nav = button.parentElement.querySelector(".desktop-nav");
    if (!nav) return;
    const close = () => { nav.classList.remove("is-open"); button.setAttribute("aria-expanded", "false"); button.textContent = "☰ Menu"; };
    button.addEventListener("click", () => {
      const open = !nav.classList.contains("is-open");
      nav.classList.toggle("is-open", open);
      button.setAttribute("aria-expanded", String(open));
      button.textContent = open ? "✕ Tutup" : "☰ Menu";
    });
    nav.addEventListener("click", e => { if (e.target.closest("a")) close(); });
    document.addEventListener("keydown", e => { if (e.key === "Escape" && nav.classList.contains("is-open")) { close(); button.focus(); } });
  });
  const modeNotice = document.getElementById("mode-notice");
  if (modeNotice) {
    modeNotice.hidden = !isDemo;
    modeNotice.textContent = isDemo ? "Mode demonstrasi — seluruh tindakan hanya simulasi, tidak tersimpan di database Oracle." : "";
  }
  if (isDemo) return;
  // Mode API: UI tidak lagi menyatakan hasil simulasi atau keberhasilan koneksi sebelum ada respons server.
  document.querySelectorAll(".announcement-label").forEach(el => { el.textContent = "CAMPUS BID"; });
  const setText = (selector, value) => { const el = document.querySelector(selector); if (el) el.textContent = value; };
  document.querySelectorAll(".site-footer .footer-inner p").forEach(el => { el.textContent = "Lelang mahasiswa dengan informasi harga dan penawaran yang transparan."; });
  setText(".dash-label", "AREA PENJUAL / CAMPUS BID");
  setText(".dash-metrics .dash-metric:first-child small", "Lelang milik akun yang masuk");
  setText(".dash-metrics .dash-metric:nth-child(2) small", "Status ditentukan server");
  setText(".seller-list-panel .panel-heading p", "Lihat status, harga, dan lelang yang kamu kelola.");
  setText(".history-help", "Riwayat penawaran diperoleh dari server dan diperbarui secara berkala.");
  setText(".countdown-panel small", "Countdown perkiraan dari jam perangkat; keputusan akhir di server.");
  setText(".auth-form-heading p", document.body.classList.contains("page-register")
    ? "Lengkapi identitas mahasiswa untuk membuat akun." : "Masuk untuk mengajukan tawaran dan mengelola barang.");
  setText(".detail-not-found p", "Barang tidak ditemukan atau server belum dapat dihubungi.");
  setText(".dash-metric:nth-child(2) small", "Status diperiksa oleh server");
  document.querySelectorAll("[data-action-label]").forEach(el => { el.textContent = el.dataset.actionLabel; });
  document.querySelectorAll(".dash-demo-note, .auth-demo-note, .detail-topline .demo-pill").forEach(el => { el.hidden = true; });
  setText(".demo-disclaimer", "Penawaran divalidasi oleh server. Jangan bagikan password atau kode akun kepada siapa pun.");
  const showcase = document.querySelector(".auth-showcase");
  if (showcase) {
    const label = showcase.querySelector(":scope > span");
    const title = showcase.querySelector(":scope > strong");
    const small = showcase.querySelector("small");
    const value = showcase.querySelector("b");
    if (label) label.textContent = "LELANG MAHASISWA";
    if (title) title.textContent = "Temukan barang yang kamu butuhkan";
    if (small) small.textContent = "PENAWARAN";
    if (value) value.textContent = "Transparan";
  }
})();
