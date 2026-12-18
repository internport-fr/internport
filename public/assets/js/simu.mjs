// Simulateur de gratification (/simulateur-gratification-stage) : heures de présence mois par mois × taux horaire.
// Règles (voir la page) : obligatoire à partir de la 309e heure de présence ; 924 heures au plus ; 4,50 €/h minimum.
const form = document.querySelector("[data-simu-form]");
const out = document.querySelector("[data-simu-out]");
const MIN = 4.5, THRESHOLD = 308, MAX = 924;
const eur = (v) => v.toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " €";
const num = (v) => v.toLocaleString("fr-FR", { maximumFractionDigits: 1 });
const MONTHS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

// Valeurs de départ : un stage de six mois qui commence le premier lundi du mois prochain.
(() => {
  const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() + 1);
  while (d.getDay() !== 1) d.setDate(d.getDate() + 1);
  // Fin : le dernier vendredi du sixième mois (janvier → fin juin).
  const e = new Date(d.getFullYear(), d.getMonth() + 6, 0, 12);
  while (e.getDay() !== 5) e.setDate(e.getDate() - 1);
  form.start.value = iso(d); form.end.value = iso(e);
})();

function compute() {
  const start = new Date(form.start.value + "T12:00:00"), end = new Date(form.end.value + "T12:00:00");
  const h = Math.min(12, Math.max(0, parseFloat(String(form.hours.value).replace(",", ".")) || 0));
  const days = +form.days.value || 5;
  const rate = Math.max(MIN, parseFloat(String(form.rate.value).replace(",", ".")) || MIN);
  if (!form.start.value || !form.end.value || isNaN(start) || isNaN(end)) return show(`<p class="payslip__verdict">Indique la date de début et la date de fin de ton stage.</p>`);
  if (end < start) return show(`<p class="payslip__verdict payslip__verdict--warn">La date de fin est avant la date de début.</p>`);
  // Jours de présence : du lundi au « days »-ième jour de la semaine (6 = samedi compris).
  const per = new Map();
  let total = 0;
  for (const d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
    const wd = (d.getDay() + 6) % 7; // 0 = lundi
    if (wd >= days) continue;
    const k = `${d.getFullYear()}-${d.getMonth()}`;
    per.set(k, (per.get(k) || 0) + 1);
    total++;
  }
  const hours = total * h;
  const due = hours > THRESHOLD;
  const rows = [...per.entries()].map(([k, n]) => { const [y, m] = k.split("-").map(Number); return { label: `${MONTHS[m]} ${y}`, n, hrs: n * h, amount: n * h * rate }; });
  const sum = rows.reduce((a, r) => a + r.amount, 0);
  const avg = rows.length ? sum / rows.length : 0;
  const verdict = due
    ? `<p class="payslip__verdict payslip__verdict--ok">Gratification obligatoire : ${num(hours)} heures de présence, au-delà de 308 heures. Elle est due dès le premier jour.</p>`
    : `<p class="payslip__verdict">Pas obligatoire : ${num(hours)} heures de présence, sans dépasser 308 heures (deux mois). L'entreprise peut quand même te verser une gratification.</p>`;
  const warn = hours > MAX ? `<p class="payslip__verdict payslip__verdict--warn">Attention : un stage ne peut pas dépasser six mois de présence (924 heures) dans le même organisme et la même année d'enseignement.</p>` : "";
  show(`<p class="payslip__k mono">Bulletin estimé · ${eur(rate).replace(" €", "")} € de l'heure</p>
    <p class="payslip__total"><b>${due ? eur(sum) : "0,00 €"}</b><span>${due ? "au total, au minimum" : "minimum légal"}</span></p>
    ${verdict}${warn}
    ${due && rows.length ? `<table class="payslip__t"><caption class="sr">Gratification mois par mois</caption><thead><tr><th scope="col">Mois</th><th scope="col">Jours</th><th scope="col">Heures</th><th scope="col">Montant</th></tr></thead><tbody>${rows.map((r) => `<tr><th scope="row">${r.label}</th><td>${r.n}</td><td>${num(r.hrs)}</td><td>${eur(r.amount)}</td></tr>`).join("")}</tbody></table>
    <p class="acc-small">Si l'entreprise lisse le total sur la durée, tu toucheras environ <b>${eur(avg)}</b> par mois. Sans cotisations ni impôt au minimum légal.</p>` : ""}`);
}
function show(html) { out.innerHTML = `<div class="payslip">${html}</div>`; }
form.addEventListener("input", compute);
form.addEventListener("change", compute);
form.addEventListener("submit", (e) => { e.preventDefault(); compute(); });
compute();
