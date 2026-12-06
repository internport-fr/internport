// Accueil : met à jour les chiffres et les derniers témoignages avec les données en direct.
import { experiences } from "./api.mjs";
import { ticket, frDate } from "./shared.mjs";

const { data, live } = await experiences();
if (live && data.length) {
  const X = data.filter((x) => x.company && x.country);
  const stats = document.querySelector("[data-stats]");
  const n = X.length, cos = new Set(X.map((x) => x.company.trim().toLowerCase())).size, pays = new Set(X.map((x) => x.country.trim())).size;
  const last = X.map((x) => x.created_at).filter(Boolean).sort().pop();
  if (stats && !stats.textContent.includes(`${n} témoignages`)) {
    stats.innerHTML = `<b>${n}</b> témoignages <span>·</span> <b>${cos}</b> entreprises <span>·</span> <b>${pays}</b> pays <span>·</span> mis à jour le ${frDate(last)}`;
    const box = document.querySelector("[data-latest]");
    if (box) box.innerHTML = `<div class="tickets">${X.slice(0, 6).map((x) => ticket(x)).join("")}</div>`;
  }
}
