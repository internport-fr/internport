// Sources et calculs communs aux fiches métiers (src/content/metiers/). Un chiffre = une source datée, en lien.
import { SMIC, H_MOIS, APPRENTI, eur } from "./salaires.mjs";

export const commun = (ext) => ({
  smic: ext("https://www.service-public.gouv.fr/particuliers/vosdroits/F2300", "Service-Public, montant du Smic"),
  app: ext("https://www.service-public.gouv.fr/particuliers/vosdroits/F2918", "Service-Public, contrat d'apprentissage"),
  mineur: ext("https://www.service-public.gouv.fr/particuliers/vosdroits/F2216", "Service-Public, durée du travail des moins de 18 ans"),
  eleve: ext("https://www.service-public.gouv.fr/particuliers/vosdroits/F1882", "Service-Public, stages des moins de 16 ans"),
  bmo: ext("https://www.francetravail.org/opendata/enquete-besoins-en-main-doeuvre.html?type=article", "France Travail, enquête Besoins en main-d'œuvre 2026"),
  immersion: ext("https://immersion-facile.beta.gouv.fr/", "Immersion Facilitée"),
});
export const nb = (v) => v.toLocaleString("fr-FR").replace(/\s/g, " ");
// Enquête BMO 2026 : somme des bassins d'emploi du fichier officiel. [projets d'embauche, jugés difficiles]
export const bmo = (projets, difficiles) => ({ n: nb(projets), pct: Math.round((difficiles / projets) * 100) });
// Un minimum de convention inférieur au Smic ne s'applique pas : c'est le Smic qui est dû.
export const auMoinsSmic = (mois) => (mois <= SMIC.mois ? `${eur(SMIC.mois)} (Smic)` : eur(mois));
export const moisDe = (heure) => auMoinsSmic(heure <= SMIC.heure ? SMIC.mois : heure * H_MOIS);
export const tableApprenti = (table) => table(`Salaire minimum brut par mois d'un apprenti (Smic au ${SMIC.depuis})`, ["Âge", "1re année", "2e année"], APPRENTI.map(([a, x, y]) => [a, eur((SMIC.mois * x) / 100), eur((SMIC.mois * y) / 100)]));
// Les trois guides à lire avant de demander un stage d'élève.
export const guidesEleves = `<p>Pour la suite : <a href="/guides/stage-de-3e">le guide du stage de 3e</a>, <a href="/guides/stage-de-seconde">celui du stage de seconde</a> et <a href="/guides/lettre-motivation-stage-3e-seconde">des modèles de lettre</a>.</p>`;
