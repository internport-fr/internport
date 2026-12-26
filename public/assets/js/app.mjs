// Commun à toutes les pages : menu, en-tête, copie de lien, notifications.
import { initReviewLikes } from "./likes.mjs";
import "./select.mjs";

initReviewLikes();

const top = document.querySelector("[data-top]");
const onScroll = () => top && top.classList.toggle("is-scrolled", window.scrollY > 8);
onScroll();
addEventListener("scroll", onScroll, { passive: true });

const btn = document.querySelector("[data-menu]");
const menu = document.getElementById("menu");
function setMenu(open) {
  if (!btn || !menu) return;
  btn.setAttribute("aria-expanded", String(open));
  menu.hidden = !open;
  document.body.style.overflow = open ? "hidden" : "";
  if (open) top.classList.add("is-scrolled"); else onScroll();
}
btn && btn.addEventListener("click", () => setMenu(btn.getAttribute("aria-expanded") !== "true"));
addEventListener("keydown", (e) => { if (e.key === "Escape" && btn && btn.getAttribute("aria-expanded") === "true") { setMenu(false); btn.focus(); } });
// Un lien vers la page déjà ouverte (« /guides#candidater ») ne recharge rien : on ferme le menu nous-mêmes.
menu && menu.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
// Retour arrière du téléphone : la page revient telle qu'on l'a quittée, on ne la rend pas avec le menu ouvert.
addEventListener("pageshow", (e) => { if (e.persisted) setMenu(false); });
// Le menu du compte et celui des rubriques ne s'ouvrent jamais l'un sur l'autre.
document.querySelector("[data-me]")?.addEventListener("click", () => { if (btn && btn.getAttribute("aria-expanded") === "true") setMenu(false); });
matchMedia("(min-width: 1101px)").addEventListener("change", (m) => m.matches && setMenu(false));

// Sous-menus des rubriques : bouton flèche (clavier, tactile) ; survol à la souris géré en CSS.
const items = [...document.querySelectorAll("[data-dd]")];
function closeAll(except) {
  items.forEach((li) => { if (li !== except) { li.classList.remove("is-open"); li.querySelector(".nav__chev").setAttribute("aria-expanded", "false"); } });
}
items.forEach((li) => {
  const b = li.querySelector(".nav__chev");
  b.addEventListener("click", (e) => {
    e.stopPropagation();
    const open = !li.classList.contains("is-open");
    closeAll(li);
    li.classList.toggle("is-open", open);
    b.setAttribute("aria-expanded", String(open));
    if (open) li.querySelector(".dd a").focus();
  });
  li.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && li.classList.contains("is-open")) { closeAll(); b.focus(); }
  });
  li.addEventListener("focusout", (e) => { if (!li.contains(e.relatedTarget)) { li.classList.remove("is-open"); b.setAttribute("aria-expanded", "false"); } });
});
document.addEventListener("click", (e) => { if (!e.target.closest("[data-dd]")) closeAll(); });

// Pied de page sur téléphone : chaque colonne se déplie au toucher (les liens restent dans la page).
if (matchMedia("(max-width: 680px)").matches) {
  document.querySelectorAll(".foot nav").forEach((n, i) => {
    const h = n.querySelector(".foot__h"), ul = n.querySelector("ul");
    if (!h || !ul) return;
    ul.id = `foot-${i}`;
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = h.textContent;
    b.setAttribute("aria-controls", ul.id);
    b.setAttribute("aria-expanded", "false");
    b.addEventListener("click", () => b.setAttribute("aria-expanded", String(n.classList.toggle("is-open"))));
    h.replaceChildren(b);
    n.classList.add("is-fold");
  });
}

// Sommaire d'un guide sur téléphone : il se referme quand on a choisi une partie.
document.querySelector(".tocm")?.addEventListener("click", (e) => { if (e.target.closest("a")) e.currentTarget.open = false; });

// Vidéo d'une destination : les commandes du navigateur recouvraient le texte de l'image. Un seul bouton
// au départ, les commandes arrivent avec la lecture.
document.querySelectorAll(".dvid__v").forEach((v) => {
  const box = document.createElement("div");
  box.className = "dvid__box";
  v.replaceWith(box);
  box.append(v);
  v.controls = false;
  const b = document.createElement("button");
  b.type = "button";
  b.className = "dvid__play";
  b.setAttribute("aria-label", "Lire la vidéo");
  box.append(b);
  b.addEventListener("click", () => { v.controls = true; b.remove(); v.play().catch(() => {}); v.focus(); });
});

export function toast(msg, ms = 2800) {
  const t = document.querySelector("[data-toast]");
  if (!t) return;
  t.textContent = msg;
  t.classList.add("is-on");
  clearTimeout(toast.t);
  toast.t = setTimeout(() => t.classList.remove("is-on"), ms);
}

document.addEventListener("click", async (e) => {
  const c = e.target.closest("[data-copy]");
  if (!c) return;
  const url = c.dataset.copy || location.href;
  try { await navigator.clipboard.writeText(url); toast("Lien copié."); }
  catch { toast("Copie impossible : copie l'adresse depuis la barre du navigateur."); }
});

// Retour par le lien de l'e-mail de connexion sur une autre page que /compte (Supabase renvoie vers l'adresse
// du site si celle demandée n'est pas autorisée) : on garde la session quand même.
if (/access_token=/.test(location.hash) && !/^\/(compte|admin)\b/.test(location.pathname)) {
  import("./auth.mjs").then((a) => { try { a.fromLink(); } catch {} }).catch(() => {});
}

// Compte : menu du petit personnage (photo, nouveautés, accès à l'espace), chargé seulement si l'étudiant est
// connecté sur cet appareil, ou dès qu'il se connecte sur la page.
{
  let meLoaded = false;
  const loadMe = () => { if (!meLoaded) { meLoaded = true; import("./me.mjs").catch(() => { meLoaded = false; }); } };
  try { if (localStorage.getItem("stagavis:session") || sessionStorage.getItem("stagavis:session")) loadMe(); } catch {}
  addEventListener("stagavis:session", (e) => { if (e.detail) loadMe(); });
}

// Messagerie : bouton « Écrire à l'auteur » des pages d'avis qui acceptent les messages.
if (document.querySelector("[data-msg-to]")) import("./messages.mjs").catch(() => {});

// Listes à cocher des guides (checklist de départ) : cases gardées sur cet appareil, rien n'est envoyé.
document.querySelectorAll("[data-checklist]").forEach((box) => {
  const key = `stagavis:check:${box.dataset.checklist}`;
  const inputs = [...box.querySelectorAll('input[type="checkbox"]')];
  const count = box.querySelector("[data-check-count]");
  let saved = [];
  try { saved = JSON.parse(localStorage.getItem(key) || "[]"); } catch {}
  inputs.forEach((i) => { i.checked = saved.includes(i.value); });
  const paint = () => {
    const n = inputs.filter((i) => i.checked).length;
    if (count) count.textContent = n ? `${n} sur ${inputs.length} cochée${n > 1 ? "s" : ""}` : `${inputs.length} étapes`;
    box.classList.toggle("is-done", n === inputs.length);
  };
  const save = () => { try { localStorage.setItem(key, JSON.stringify(inputs.filter((i) => i.checked).map((i) => i.value))); } catch {} paint(); };
  box.addEventListener("change", save);
  box.querySelector("[data-check-reset]")?.addEventListener("click", () => { inputs.forEach((i) => { i.checked = false; }); save(); });
  paint();
});

// Rangées qui défilent (« À lire ensuite » des guides) : flèches précédent / suivant, grisées aux extrémités.
document.querySelectorAll("[data-rail]").forEach((rail) => {
  const box = rail.closest("section") || document;
  const prev = box.querySelector("[data-rail-prev]");
  const next = box.querySelector("[data-rail-next]");
  const step = () => Math.max(rail.clientWidth * 0.9, 240);
  const sync = () => {
    if (prev) prev.disabled = rail.scrollLeft < 4;
    if (next) next.disabled = rail.scrollLeft + rail.clientWidth > rail.scrollWidth - 4;
  };
  prev?.addEventListener("click", () => rail.scrollBy({ left: -step() }));
  next?.addEventListener("click", () => rail.scrollBy({ left: step() }));
  rail.addEventListener("scroll", sync, { passive: true });
  addEventListener("resize", sync);
  sync();
});
