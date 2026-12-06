// Accueil : met à jour les chiffres et les derniers témoignages avec les données en direct.
import { experiences } from "./api.mjs";
import { ticket } from "./shared.mjs";

const { data, live } = await experiences();
if (live && data.length) {
  const X = data.filter((x) => x.company && x.country);
  const stats = document.querySelector("[data-stats]");
  const n = X.length, cos = new Set(X.map((x) => x.company.trim().toLowerCase())).size, pays = new Set(X.map((x) => x.country.trim())).size;
  const first = stats && stats.querySelector("b");
  if (first && first.textContent !== String(n)) {
    const b = stats.querySelectorAll("b");
    b[0].textContent = n; b[1].textContent = cos; b[2].textContent = pays;
    const box = document.querySelector("[data-latest]");
    if (box) box.innerHTML = `<div class="tickets">${X.slice(0, 4).map((x) => ticket(x)).join("")}</div>`;
  }
}
