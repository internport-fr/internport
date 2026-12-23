// Fiche entreprise : signalement d'un témoignage.
import { insert } from "./api.mjs";
import { toast } from "./app.mjs";

const sheet = document.querySelector("[data-report-sheet]");
const form = document.querySelector("[data-report-form]");
let current = null, opener = null, lastSent = 0;

function close() { sheet.hidden = true; document.body.style.overflow = ""; opener && opener.focus(); }
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-report]");
  if (b) { current = b.dataset.report; opener = b; sheet.hidden = false; document.body.style.overflow = "hidden"; form.reason.focus(); return; }
  if (e.target.closest("[data-report-close]") || e.target === sheet) close();
});
addEventListener("keydown", (e) => { if (e.key === "Escape" && !sheet.hidden) close(); });
form.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (Date.now() - lastSent < 20000) { toast("Patiente quelques secondes avant un nouveau signalement."); return; }
  const reason = (form.reason.value + (form.more.value.trim() ? " : " + form.more.value.trim() : "")).slice(0, 500);
  const btn = form.querySelector("[type=submit]");
  btn.disabled = true;
  try {
    await insert("reports", { experience_id: current, reason });
    lastSent = Date.now();
    form.reset(); close(); toast("Merci, l'équipe va relire ce témoignage.");
  } catch { toast("Le signalement n'a pas pu être envoyé. Réessaie dans un instant."); }
  btn.disabled = false;
});
