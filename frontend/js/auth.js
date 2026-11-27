"use strict";
const service = window.CampusBidService;
const form = document.getElementById("auth-form");
const message = document.getElementById("auth-message");
const mode = form.dataset.mode;
const password = document.getElementById("password");
const confirmation = document.getElementById("confirm-password");
function showMessage(text, type) { message.textContent = text; message.className = `auth-message ${type}`; message.hidden = false; }
function clearMessage() { message.hidden = true; message.textContent = ""; }
document.querySelectorAll("[data-toggle]").forEach(button => {
  button.addEventListener("click", () => {
    const input = document.getElementById(button.dataset.toggle);
    const show = input.type === "password";
    input.type = show ? "text" : "password";
    button.textContent = show ? "Tutup" : "Lihat";
    button.setAttribute("aria-pressed", String(show));
    button.setAttribute("aria-label", show ? "Sembunyikan password" : "Tampilkan password");
  });
});
if (confirmation) {
  const match = () => confirmation.setCustomValidity(confirmation.value && confirmation.value !== password.value ? "Konfirmasi password harus sama dengan password." : "");
  password.addEventListener("input", match);
  confirmation.addEventListener("input", match);
}
form.addEventListener("input", clearMessage);
form.addEventListener("submit", async event => {
  event.preventDefault();
  if (!form.reportValidity()) return;
  if (service.isDemo) {
    showMessage(mode === "register"
      ? "Data sudah sesuai format. Mode demo: akun belum dibuat atau disimpan."
      : "Format email dan password valid. Mode demo: kamu belum benar-benar login.", "success");
    password.value = "";
    if (confirmation) confirmation.value = "";
    return;
  }
  const values = Object.fromEntries(new FormData(form).entries());
  const button = form.querySelector('[type="submit"]');
  button.disabled = true;
  try {
    const result = mode === "register" ? await service.register(values) : await service.login(values);
    if (!result.ok) throw new Error(result.message || "Permintaan ditolak backend.");
    showMessage(result.message || (mode === "register" ? "Akun berhasil dibuat. Silakan masuk." : "Berhasil masuk."), "success");
    password.value = "";
    if (confirmation) confirmation.value = "";
    if (mode === "login") {
      // Login backend diharapkan menerbitkan cookie sesi HttpOnly, bukan token localStorage.
      window.location.href = "index.html";
    }
  } catch (err) { showMessage(err.message, "error"); }
  finally { button.disabled = false; }
});
const footerYear = document.getElementById("year");
if (footerYear) footerYear.textContent = String(new Date().getFullYear());
