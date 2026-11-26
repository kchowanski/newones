// Dane techniczne dla szablonów (nie edytowane w panelu).
// assetVersion: podbij po zmianie style.css lub main.js, żeby przeglądarki pobrały nową wersję.
// SITE_URL ustawia workflow (adres z ustawień GitHub Pages) — po podpięciu domeny zmieni się sam.
const siteUrl = (process.env.SITE_URL || "https://kchowanski.github.io/newones").replace(/\/+$/, "");

export default {
  assetVersion: 5,
  year: new Date().getFullYear(),
  siteUrl,
  basePath: new URL(siteUrl).pathname.replace(/\/*$/, "/"),
};
