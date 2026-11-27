"use strict";
/* Status akun dan logout hanya tersedia bila backend menyediakan /auth/me dan /auth/logout. */
(() => {
  // File ini dimuat sebelum api.js, jadi periksa config dulu. Service dipakai setelah DOM siap.
  if (window.CampusBidConfig?.mode !== "api") return;
  document.addEventListener("DOMContentLoaded", async () => {
    const buttons = [...document.querySelectorAll('.nav-cta[href="login.html"], .mobile-auth-link[href="login.html"]')];
    if (!buttons.length) return;
    try {
      const user = await window.CampusBidService.currentUser();
      if (!user) return;
      const firstName = String(user.nama || user.email || "Akun").trim().split(/\s+/)[0].slice(0, 30);
      let busy = false;
      for (const button of buttons) {
        button.href = "#keluar";
        button.textContent = `Keluar (${firstName})`;
        button.setAttribute("aria-label", `Keluar dari akun ${firstName}`);
        button.addEventListener("click", async event => {
          event.preventDefault();
          if (busy) return;
          busy = true;
          buttons.forEach(item => { item.setAttribute("aria-disabled", "true"); item.textContent = "Sedang keluar…"; });
          try {
            await window.CampusBidService.logout();
            window.location.replace("index.html");
          } catch (error) {
            buttons.forEach(item => { item.textContent = `Keluar (${firstName})`; });
            const notification = document.getElementById("mode-notice");
            if (notification) {
              notification.hidden = false;
              notification.textContent = `Logout gagal: ${error.message}`;
              notification.setAttribute("role", "alert");
            }
          } finally { busy = false; buttons.forEach(item => item.removeAttribute("aria-disabled")); }
        });
      }
    } catch {
      // Backend mati / belum menyediakan endpoint ini: menu Masuk tetap ada.
      // Jangan menganggap pengguna sudah login tanpa verifikasi server.
    }
  });
})();
