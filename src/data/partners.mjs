// Partenaires du départ : liens d'affiliation montrés dans les guides de départ et sur les pages pays.
//
// Un partenaire n'apparaît sur le site que si son `url` est rempli. N'y coller le lien d'affiliation
// qu'une fois le compte validé par le programme, et relire `what` sur la fiche officielle du partenaire
// à ce moment-là (aucune promesse, aucun prix). `mention` : formule imposée par un programme (ex. Wise),
// affichée sous l'encadré.
//
// Règles (CLAUDE.md, « Partenaires du départ ») : encadré signalé « Publicité », liens en rel="sponsored",
// aucun script de régie sur le site, jamais sur les pages d'avis, les fiches entreprise, le questionnaire,
// la messagerie ni les e-mails. On présente ce que propose un service, on ne conseille pas lequel choisir.
//
// Aperçu en local, liens factices (#apercu-…) : PARTNERS_PREVIEW=1 npm run dev. Jamais en ligne.
import { esc } from "../../public/assets/js/shared.mjs";

export const NEEDS = { assurance: "Assurance", telephone: "Téléphone", argent: "Argent", logement: "Logement", nuits: "Premières nuits" };

export const PARTNERS = [
  { id: "chapka", need: "assurance", name: "Chapka · Cap Student", what: "Assurance pour les études et les stages à l'étranger.", url: "", preview: true },
  { id: "acs", need: "assurance", name: "ACS", what: "Assurances voyage et expatriation de longue durée.", url: "", preview: true },
  { id: "airalo", need: "telephone", name: "Airalo", what: "Forfaits de données en eSIM, à installer avant le départ.", url: "", preview: true },
  { id: "holafly", need: "telephone", name: "Holafly", what: "Forfaits de données en eSIM, à installer avant le départ.", url: "" },
  { id: "wise", need: "argent", name: "Wise", what: "Compte et carte pour payer et retirer en devises.", url: "", mention: "", preview: true },
  { id: "housinganywhere", need: "logement", name: "HousingAnywhere", what: "Chambres et logements loués au mois, réservés sur la plateforme.", url: "", preview: true },
  { id: "hostelworld", need: "nuits", name: "Hostelworld", what: "Auberges de jeunesse, pour les premières nuits.", url: "", preview: true },
];

const PREVIEW = process.env.PARTNERS_PREVIEW === "1";
const LIVE = PARTNERS.map((p) => (p.url ? p : PREVIEW && p.preview ? { ...p, url: `#apercu-${p.id}` } : null)).filter(Boolean);

// Vrai dès qu'un partenaire a un lien : les textes « sans publicité » du site s'adaptent.
export const PARTNERS_ON = LIVE.length > 0;

// Encadré « Pour ton départ » : vide (rien d'affiché) si aucun partenaire actif ne répond aux besoins demandés.
export function partnerBox(needs, { intro = "", compact = false } = {}) {
  const list = LIVE.filter((p) => needs.includes(p.need)).sort((a, b) => needs.indexOf(a.need) - needs.indexOf(b.need));
  if (!list.length) return "";
  const extra = list.map((p) => p.mention).filter(Boolean).map((m) => ` ${esc(m)}`).join("");
  return `<aside class="pbox${compact ? " pbox--compact" : ""}" aria-label="Liens partenaires pour ton départ">
<p class="pbox__k">Pour ton départ<span>Publicité</span></p>${intro ? `
<p class="pbox__i">${intro}</p>` : ""}
<ul class="pbox__l">${list.map((p) => `<li><a href="${esc(p.url)}" target="_blank" rel="sponsored noopener"><span class="pbox__n">${NEEDS[p.need]}</span><b>${esc(p.name)}</b><span class="pbox__w">${esc(p.what)}</span></a></li>`).join("")}</ul>
<p class="pbox__m">Liens partenaires : Stagavis peut toucher une commission si tu passes par eux. Ça ne change rien aux témoignages, et d'autres solutions existent.${extra} <a href="/comment-ca-marche#partenaires">Comment ça marche</a></p>
</aside>`;
}
