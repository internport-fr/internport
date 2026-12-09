// Accueil : si des témoignages ont été publiés depuis la dernière mise en ligne, met à jour les chiffres
// et les derniers témoignages. On ne compte d'abord que les témoignages (requête légère) : la liste complète
// n'est téléchargée que si le nombre a changé.
import { experiences, count } from "./api.mjs";
import { ticket } from "./shared.mjs";

const stats = document.querySelector("[data-stats]");
const shown = stats && Number(stats.querySelector("b")?.textContent);
const n = await count();
if (stats && n != null && n !== shown) {
  const { data, live } = await experiences();
  if (live && data.length) {
    const X = data.filter((x) => x.company && x.country);
    const b = stats.querySelectorAll("b");
    b[0].textContent = X.length;
    b[1].textContent = new Set(X.map((x) => x.company.trim().toLowerCase())).size;
    b[2].textContent = new Set(X.map((x) => x.country.trim())).size;
    const box = document.querySelector("[data-latest]");
    if (box) box.innerHTML = `<div class="tickets">${X.slice(0, 4).map((x) => ticket(x)).join("")}</div>`;
  }
}
