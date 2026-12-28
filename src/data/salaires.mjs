// Smic et repères de salaire partagés par les guides et les fiches métiers. À mettre à jour à chaque revalorisation.
// Source : Service-Public, fiche F2300 (vérifiée le 1er décembre 2026).
export const SMIC = { heure: 12.51, mois: 1897.35, net: 1501.94, depuis: "1er décembre 2026" };
export const H_MOIS = 151.67; // heures par mois pour 35 heures par semaine
// Salaire minimum de l'apprenti, en % du Smic : 1re et 2e année (Service-Public F2918).
export const APPRENTI = [["16 à 17 ans", 27, 39], ["18 à 20 ans", 43, 51], ["21 à 25 ans", 53, 61]];
export const eur = (v) => `${Math.round(v).toLocaleString("fr-FR").replace(/\s/g, " ")} €`;
export const eur2 = (v) => `${v.toFixed(2).replace(".", ",")} €`;
