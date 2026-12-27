// Partager une offre de stage : l'offre arrive invisible dans la table offers (active = false, proposed = true),
// l'équipe la vérifie puis la publie. Règle d'accès : supabase/2026-12-09_offres_proposees.sql.
import { insert } from "./api.mjs";

const form = document.querySelector("[data-oform]");
const done = document.querySelector("[data-odone]");
const err = form.querySelector("[data-oerr]");
const submit = form.querySelector("[data-osubmit]");
const country = form.querySelector("[data-ocountry]");
const zoneRow = form.querySelector("[data-ozone-row]");
const SOURCE = "Proposée par un étudiant";

const syncZone = () => { zoneRow.hidden = country.value !== "France"; };
country.addEventListener("change", syncZone);
syncZone();

const val = (n) => (form.elements[n].value || "").trim();
function fail(msg, field) {
  err.textContent = msg;
  err.hidden = false;
  if (field) { const el = form.elements[field]; el.setAttribute("aria-invalid", "true"); el.focus(); }
}
form.addEventListener("input", (e) => { e.target.removeAttribute("aria-invalid"); err.hidden = true; });

function cleanUrl(raw) {
  let u = raw.replace(/\s+/g, "");
  if (!u) return "";
  if (/^http:\/\//i.test(u)) u = "https://" + u.slice(7);
  if (!/^https:\/\//i.test(u)) u = "https://" + u;
  try { const x = new URL(u); return x.hostname.includes(".") ? x.href : ""; } catch { return ""; }
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  err.hidden = true;
  if (val("hp_check")) { form.hidden = true; done.hidden = false; return; } // robot : faux succès, rien n'est envoyé
  const title = val("title"), company = val("company"), url = cleanUrl(val("url"));
  if (!title) return fail("Indique l'intitulé du poste.", "title");
  if (!company) return fail("Indique le nom de l'entreprise.", "company");
  if (!url) return fail("Colle le lien vers l'annonce (il commence par https://).", "url");
  const c = country.value || "France";
  const row = {
    title, company, url,
    country: c,
    zone: c === "France" ? form.elements.zone.value : "Étranger",
    city: val("city") || null,
    domain: val("domain") || null,
    pay: val("pay") || null,
    posted_at: val("posted_at") || null,
    note: val("note") || null,
    source: SOURCE,
    active: false,
    proposed: true,
  };
  submit.disabled = true;
  submit.textContent = "Envoi…";
  try {
    await insert("offers", row);
    form.hidden = true;
    done.hidden = false;
    done.focus();
    done.scrollIntoView({ block: "start", behavior: "smooth" });
  } catch (er) {
    if (er.status === 409 || /duplicate|unique/i.test(er.body || "")) fail("Cette offre est déjà sur Stagavis, ou quelqu'un l'a déjà proposée. Merci quand même !", "url");
    else if (er.status === 429) fail("Il y a beaucoup d'envois en ce moment. Réessaie dans une heure.");
    else fail("L'envoi n'a pas marché. Vérifie ta connexion et réessaie dans un instant.");
  }
  submit.disabled = false;
  submit.textContent = "Envoyer l'offre";
});

done.querySelector("[data-oagain]").addEventListener("click", () => {
  form.reset();
  syncZone();
  done.hidden = true;
  form.hidden = false;
  form.elements.title.focus();
});
