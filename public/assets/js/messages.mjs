// Messagerie, côté page d'un avis : bouton « Écrire à l'auteur ».
// Le bouton est dans la page quand l'avis accepte les messages, mais caché : il n'apparaît que si la base confirme
// que l'auteur a un compte (review_contact). Pas connecté : une fenêtre explique pourquoi se connecter ; connecté :
// fenêtre d'écriture (prénom ou anonyme). Une conversation déjà ouverte : le bouton y mène.
// Tables privées : tout passe par les fonctions de supabase/2026-12-18_messagerie.sql. Chargé par app.mjs.
import { publicRpc } from "./api.mjs";
import { signedIn, rpc } from "./auth.mjs";
import { esc } from "./shared.mjs";

const OPEN = "stagavis:msg-open"; // avis à rouvrir après la connexion
const MAIL = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5.5" width="17" height="13" rx="2"/><path d="m4 7 8 6 8-6"/></svg>';
const NAME_OK = /^\p{L}[\p{L} '.-]{0,39}$/u;
const buttons = [...document.querySelectorAll("[data-msg-to]")];
// Espace insécable avant « : ; ? ! » (ces textes ne passent pas par la typographie du build).
const nb = (s) => s.replace(/ ([:;?!])(?=[\s<"]|$)/g, "\u00a0$1").replace(/« /g, "«\u00a0").replace(/ »/g, "\u00a0»");
let account = null;

function toast(message, ms = 3200) {
  const el = document.querySelector("[data-toast]");
  if (!el) return;
  el.textContent = message;
  el.classList.add("is-on");
  clearTimeout(toast.t);
  toast.t = setTimeout(() => el.classList.remove("is-on"), ms);
}

const who = (b) => b.dataset.msgName || "l'auteur";
const convUrl = (id) => `/compte?c=${encodeURIComponent(id)}#messages`;
function label(b) {
  const l = b.querySelector("[data-msg-label]");
  if (l) l.textContent = b.dataset.conv ? "Voir ta conversation" : `Écrire à ${who(b)}`;
}

async function check(b) {
  try {
    const r = signedIn() ? await rpc("review_contact", { p_id: b.dataset.msgTo }) : await publicRpc("review_contact", { p_id: b.dataset.msgTo });
    if (!r || !r.ok || r.mine) { b.hidden = true; return; }
    b.dataset.conv = r.conversation || "";
    label(b);
    b.hidden = false;
    let again = "";
    try { again = sessionStorage.getItem(OPEN) || ""; } catch {}
    if (again === b.dataset.msgTo && signedIn()) {
      try { sessionStorage.removeItem(OPEN); } catch {}
      if (b.dataset.conv) location.href = convUrl(b.dataset.conv); else compose(b);
    }
  } catch { b.hidden = true; }
}

/* ---------- fenêtre (une seule par page) ---------- */
let sheet;
function show(html, from) {
  if (!sheet) {
    sheet = document.createElement("div");
    sheet.className = "sheet likegate msgsheet";
    sheet.hidden = true;
    document.body.append(sheet);
    sheet.addEventListener("click", (e) => { if (e.target === sheet || e.target.closest("[data-ms-close]")) close(); });
    sheet.addEventListener("keydown", (e) => {
      if (e.key === "Escape") close();
      if (e.key === "Tab") {
        const f = [...sheet.querySelectorAll("button, a, textarea, input:not([type=hidden])")].filter((el) => !el.disabled && el.offsetParent !== null);
        const i = f.indexOf(document.activeElement);
        if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
      }
    });
  }
  sheet.innerHTML = `<div class="sheet__in card likegate__in msgsheet__in" role="dialog" aria-modal="true" aria-labelledby="ms-t">${nb(html)}</div>`;
  sheet._from = from || sheet._from;
  sheet.hidden = false;
  document.documentElement.classList.add("cpop-lock");
  (sheet.querySelector("[autofocus]") || sheet.querySelector("textarea, a.btn, button.btn--signal, button"))?.focus({ preventScroll: true });
}
function close() {
  if (!sheet) return;
  sheet.hidden = true;
  document.documentElement.classList.remove("cpop-lock");
  sheet._from?.focus({ preventScroll: true });
}

function gate(b) {
  try { sessionStorage.setItem(OPEN, b.dataset.msgTo); } catch {}
  show(`<span class="likegate__heart msgsheet__ic">${MAIL}</span>
    <h2 class="h3" id="ms-t">Écris à ${esc(who(b))}</h2>
    <p>Connecte-toi avec ton adresse e-mail : on t'envoie un code à 6 chiffres, sans mot de passe. Tu reviens ensuite ici pour écrire ton message.</p>
    <p class="likegate__small">${esc(b.dataset.msgName || "L'auteur")} ne voit jamais ton adresse, et tu choisis d'afficher ton prénom ou de rester anonyme.</p>
    <div class="sheet__acts"><button class="btn btn--ghost" type="button" data-ms-close>Plus tard</button><a class="btn btn--signal" href="/compte?next=${encodeURIComponent(location.pathname)}">Me connecter</a></div>`, b);
}

async function compose(b) {
  if (!account) { try { account = await rpc("my_account"); } catch { account = {}; } }
  const first = (account && account.first_name) || "";
  const to = who(b);
  show(`<form class="msgform" novalidate data-ms-form>
    <h2 class="h3" id="ms-t">Écrire à ${esc(to)}</h2>
    ${b.dataset.msgAbout ? `<p class="msgform__about">À propos de <b>${esc(b.dataset.msgAbout)}</b></p>` : ""}
    <label class="field"><span>Ton message</span><textarea name="body" rows="6" maxlength="2000" required autofocus placeholder="ex. Salut ! Je vais postuler pour un stage dans la même équipe. Comment s'est passé ton entretien ?"></textarea><small class="msgform__count" data-ms-count>0 / 2 000</small></label>
    <fieldset class="msgform__who"><legend>Comment tu signes ?</legend>
      <label class="msgform__opt"><input type="radio" name="who" value="name"${first ? " checked" : ""}><span>Mon prénom</span></label>
      <label class="msgform__opt"><input type="radio" name="who" value="anon"${first ? "" : " checked"}><span>Anonyme</span></label>
      <label class="field msgform__name"${first ? "" : " hidden"}><span class="sr">Ton prénom</span><input name="signature" autocomplete="given-name" maxlength="40" value="${esc(first)}" placeholder="Ton prénom"></label>
    </fieldset>
    <p class="likegate__small">Ton adresse e-mail n'est jamais montrée. ${esc(to === "l'auteur" ? "L'auteur" : to)} reçoit un e-mail qui l'invite à lire ton message ici. Il peut te répondre, bloquer ou signaler la conversation.</p>
    <p class="err" data-ms-err role="alert" hidden></p>
    <div class="sheet__acts"><button class="btn btn--ghost" type="button" data-ms-close>Annuler</button><button class="btn btn--signal" type="submit">Envoyer</button></div>
  </form>`, b);
  const f = sheet.querySelector("[data-ms-form]");
  const err = (m) => { const e = f.querySelector("[data-ms-err]"); e.textContent = m; e.hidden = !m; };
  f.addEventListener("input", () => { f.querySelector("[data-ms-count]").textContent = `${f.elements.body.value.length.toLocaleString("fr-FR")} / 2 000`; });
  f.addEventListener("change", (e) => {
    if (e.target.name !== "who") return;
    const named = f.elements.who.value === "name";
    f.querySelector(".msgform__name").hidden = !named;
    if (named) f.elements.signature.focus();
  });
  f.addEventListener("submit", async (e) => {
    e.preventDefault();
    err("");
    const body = f.elements.body.value.trim();
    const name = f.elements.who.value === "name" ? f.elements.signature.value.trim() : "";
    if (body.length < 2) { f.elements.body.focus(); return err("Écris ton message avant d'envoyer."); }
    if (f.elements.who.value === "name" && !NAME_OK.test(name)) { f.elements.signature.focus(); return err("Ton prénom ne peut contenir que des lettres, des espaces, des apostrophes et des tirets."); }
    const send = f.querySelector("[type=submit]");
    send.disabled = true; send.textContent = "Envoi…";
    try {
      const id = await rpc("my_message_start", { p_review: b.dataset.msgTo, p_name: name || null, p_body: body });
      b.dataset.conv = id || "";
      label(b);
      show(`<span class="likegate__heart msgsheet__ic msgsheet__ic--ok" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg></span>
        <h2 class="h3" id="ms-t">Message envoyé</h2>
        <p>On prévient ${esc(to)} par e-mail. Sa réponse arrivera dans ton espace, onglet « Messages », et tu recevras un e-mail à ce moment-là.</p>
        <div class="sheet__acts"><button class="btn btn--ghost" type="button" data-ms-close>Fermer</button><a class="btn btn--ink" href="${convUrl(id)}">Voir la conversation</a></div>`, b);
    } catch (er) {
      send.disabled = false; send.textContent = "Envoyer";
      if (er.status === 401) { close(); gate(b); return; }
      err(er.message && er.message.length < 160 ? er.message : "Le message n'a pas pu partir. Réessaie dans un instant.");
    }
  });
}

document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-msg-to]");
  if (!b) return;
  e.preventDefault();
  if (b.dataset.conv) { location.href = convUrl(b.dataset.conv); return; }
  if (!signedIn()) gate(b); else compose(b);
});
addEventListener("stagavis:session", () => { account = null; buttons.forEach(check); });
buttons.forEach(check);
