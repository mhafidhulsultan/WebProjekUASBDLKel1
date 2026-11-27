"use strict";
/*
 * Konfigurasi frontend saja. Mode "api" memerlukan backend Express yang berjalan
 * pada alamat di bawah dan memenuhi docs/API-CONTRACT.md.
 * Kalau backend tim belum tersedia, ubah sementara ke "demo" untuk preview.
 * Tidak pernah fallback otomatis dari API ke data demo saat server mati.
 */
window.CampusBidConfig = Object.freeze({
  mode: "api", // "demo" | "api"
  apiBaseUrl: "http://127.0.0.1:3000/api",
  pollingMs: 10000
});
