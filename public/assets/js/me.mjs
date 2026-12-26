// Menu du compte dans l'en-tête : le petit personnage à droite de « Partager mon stage ».
// Connecté : photo ou initiale, pastille des nouveautés (offres et témoignages selon les critères, depuis la
// dernière visite) et un menu vers tout l'espace (nouveautés, alertes, avis, profil) et la déconnexion.
// Pas connecté : le personnage reste un simple lien vers /compte (rien n'est chargé).
// Chargé par app.mjs seulement quand une session existe sur cet appareil. Infos gardées 10 minutes.
import { SUPA, OFIELDS, esc } from "./shared.mjs";
import { signedIn, me, rpc, logout, matchOffer, matchReview } from "./auth.mjs";

const KEY = "stagavis:notif";
const box = document.querySelector("[data-me]");
const PUB = (p) => `${SUPA.url}/storage/v1/object/public/photos/${String(p).split("/").map(encodeURIComponent).join("/")}`;
const I = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const ICONS = {
  nouveautes: I('<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2H4.5z"/><path d="M10 20.5a2.2 2.2 0 0 0 4 0"/>'),
  alertes: I('<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>'),
  avis: I('<path d="M5 5h14a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1h-8l-4 3v-3H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z"/>'),
  messages: I('<rect x="3.5" y="5.5" width="17" height="13" rx="2"/><path d="m4 7 8 6 8-6"/>'),
  profil: I('<circle cx="12" cy="8.6" r="3.7"/><path d="M4.9 20a7.1 7.1 0 0 1 14.2 0"/>'),
  partager: I('<path d="M12 5v14M5 12h14"/>'),
  sortir: I('<path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4"/><path d="M9.5 16.5 5 12l4.5-4.5M5 12h10"/>'),
};

let info = null;
let open = false;
const empty = box ? box.innerHTML : "";

function cached() {
  try {
    const c = JSON.parse(sessionStorage.getItem(KEY) || "null");
    if (c && Date.now() - c.t < 10 * 60e3 && c.email === (me() || {}).email) return c;
  } catch {}
  return null;
}
function keep() { try { sessionStorage.setItem(KEY, JSON.stringify(info)); } catch {} }

// Nouveautés depuis la dernière visite de l'espace, selon les critères d'alertes.
async function count(a) {
  if (!a || !a.alerts || location.pathname === "/compte") return 0;
  const since = encodeURIComponent(a.last_seen_at || new Date(0).toISOString());
  const H = { apikey: SUPA.key, Authorization: `Bearer ${SUPA.key}` };
  const get = (p) => fetch(`${SUPA.url}/rest/v1/${p}`, { headers: H }).then((r) => (r.ok ? r.json() : [])).catch(() => []);
  const [O, R] = await Promise.all([
    a.alerts.want_offers === false ? [] : get(`offers?select=${OFIELDS},created_at&active=eq.true&created_at=gt.${since}&limit=200`),
    a.alerts.want_reviews === false ? [] : get(`experiences?select=id,country,created_at&status=eq.published&details-%3E%3Epupil=is.null&created_at=gt.${since}&limit=100`),
  ]);
  return O.filter((o) => matchOffer(o, a.alerts)).length + R.filter((x) => matchReview(x, a.alerts)).length;
}
async function load() {
  // Messages non lus : 0 si la messagerie n'est pas encore installée dans la base.
  const [a, m] = await Promise.all([rpc("my_account"), rpc("my_unread_messages").then((v) => Number(v) || 0).catch(() => 0)]);
  info = { t: Date.now(), email: (a && a.email) || (me() || {}).email || "", first_name: (a && a.first_name) || "", avatar: (a && a.avatar) || "", n: await count(a), m };
  keep();
  render();
}

const face = () => (info && info.avatar
  ? `<img src="${esc(PUB(info.avatar))}" alt="">`
  : `<span class="me__ini">${esc(((info && (info.first_name || info.email)) || "?").trim()[0].toUpperCase())}</span>`);

function render() {
  if (!box) return;
  if (!signedIn()) { reset(); return; }
  if (!info) info = { t: 0, email: (me() || {}).email || "", first_name: "", avatar: "", n: 0 };
  const m = info.m || 0;
  const n = (info.n || 0) + m;
  const what = [info.n ? `${info.n} nouveauté${info.n > 1 ? "s" : ""}` : "", m ? `${m} message${m > 1 ? "s" : ""} non lu${m > 1 ? "s" : ""}` : ""].filter(Boolean).join(", ");
  const badge = n ? `<b class="top__badge me__badge" title="${what}">${n > 9 ? "9+" : n}</b>` : "";
  const name = info.first_name || "Mon espace";
  const item = (k, href, label, extra = "") => `<li><a href="${href}" data-me-go>${ICONS[k]}<span>${label}</span>${extra}</a></li>`;
  box.classList.add("is-in");
  box.innerHTML = `<button class="me__btn" type="button" aria-expanded="${open}" aria-controls="me-menu" title="Mon compte" data-me-btn>
      <span class="me__av">${face()}</span><span class="sr">Mon compte${what ? `, ${what}` : ""}</span>${badge}</button>
    <div class="me__menu" id="me-menu"${open ? "" : " hidden"}>
      <div class="me__head"><span class="me__av me__av--l">${face()}</span><div><b>${esc(name)}</b><small>${esc(info.email)}</small></div></div>
      <ul>
        ${item("nouveautes", "/compte#nouveautes", "Nouveautés", info.n ? `<b class="top__badge">${info.n > 9 ? "9+" : info.n}</b>` : "")}
        ${item("messages", "/compte#messages", "Messages", m ? `<b class="top__badge">${m > 9 ? "9+" : m}</b>` : "")}
        ${item("alertes", "/compte#alertes", "Mes alertes")}
        ${item("avis", "/compte#avis", "Mes avis et mes photos")}
        ${item("avis", "/compte#likes", "Mes avis aimés")}
        ${item("profil", "/compte#profil", "Mon profil")}
      </ul>
      <ul class="me__sub">
        ${item("partager", "/partager", "Partager mon stage")}
        <li><button type="button" data-me-out>${ICONS.sortir}<span>Se déconnecter</span></button></li>
      </ul>
    </div>`;
  document.querySelectorAll(".menu [data-acc-badge]").forEach((b) => { b.textContent = n > 9 ? "9+" : String(n); b.hidden = !n; });
}
function reset() {
  open = false;
  box.classList.remove("is-in");
  box.innerHTML = empty;
  document.querySelectorAll(".menu [data-acc-badge]").forEach((b) => { b.hidden = true; });
}
function toggle(v = !open) {
  open = v;
  const b = box.querySelector("[data-me-btn]"), m = box.querySelector(".me__menu");
  if (!m) return;
  b.setAttribute("aria-expanded", open);
  m.hidden = !open;
  if (open) m.querySelector("a, button")?.focus();
}

if (box) {
  box.addEventListener("click", async (e) => {
    if (e.target.closest("button[data-me-btn]")) { e.preventDefault(); toggle(); return; }
    if (e.target.closest("[data-me-go]")) { toggle(false); return; }
    const out = e.target.closest("[data-me-out]");
    if (out) {
      out.disabled = true;
      await logout();
      location.href = location.pathname.startsWith("/compte") || location.pathname.startsWith("/admin") ? location.pathname : location.href;
    }
  });
  document.addEventListener("click", (e) => { if (open && !box.contains(e.target)) toggle(false); });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && open) { toggle(false); box.querySelector("[data-me-btn]")?.focus(); }
  });
  box.addEventListener("focusout", (e) => { if (open && e.relatedTarget && !box.contains(e.relatedTarget)) toggle(false); });

  // L'espace (/compte) prévient quand le prénom ou la photo changent ; connexion et déconnexion aussi.
  addEventListener("stagavis:profile", (e) => {
    const d = e.detail || {};
    info = { ...(info || {}), t: Date.now(), email: d.email || (info && info.email) || "", first_name: d.first_name || "", avatar: d.avatar || "", n: location.pathname === "/compte" ? 0 : (info && info.n) || 0 };
    keep(); render();
  });
  // L'onglet « Messages » de l'espace donne le nombre de messages non lus à jour.
  addEventListener("stagavis:unread", (e) => {
    if (!info) return;
    info = { ...info, m: Number(e.detail) || 0 };
    keep(); render();
  });
  addEventListener("stagavis:session", (e) => {
    if (!e.detail) { info = null; reset(); return; }
    if (!info || info.email !== e.detail.email) { info = null; render(); load().catch(() => {}); }
  });

  info = cached();
  render();
  if (signedIn() && !info?.t) load().catch(() => {});
}
