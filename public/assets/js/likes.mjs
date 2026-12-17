// Cœurs de témoignage : les compteurs sont publics, les avis aimés restent privés au compte.
// Le cœur change tout de suite à l'écran (puis on confirme avec la base, et on revient en arrière si elle refuse).
// Pas connecté : une petite fenêtre explique pourquoi se connecter ; le cœur est ajouté juste après la connexion.
import { publicRpc } from "./api.mjs";
import { queueReviewLike, rpc, signedIn } from "./auth.mjs";

let counts = new Map();
let statsReady = false;
let statsPromise;

const countLabel = (n) => (n ? `${n} cœur${n > 1 ? "s" : ""}` : "aucun cœur pour l'instant");

function paint(button, row) {
  const liked = !!row.liked;
  const count = Math.max(0, Number(row.count) || 0);
  const own = row.can_like === false && !liked;
  const out = button.querySelector("[data-like-count]");
  // Zéro cœur : on n'affiche que le cœur (un « 0 » partout donnait l'air d'un site vide).
  if (out) out.textContent = statsReady && count ? String(count) : "";
  button.classList.toggle("is-zero", !count);
  button.dataset.likeCount = String(count);
  button.setAttribute("aria-pressed", String(liked));
  button.setAttribute("aria-label", `${liked ? "Retirer mon cœur" : "Cet avis m'a été utile"} · ${countLabel(count)}`);
  button.title = own ? "Tu ne peux pas aimer ton propre avis." : liked ? "Tu as trouvé cet avis utile. Clique pour retirer ton cœur." : "Cet avis t'a aidé ? Un cœur le fait remonter pour les autres (ce n'est pas une note de l'entreprise).";
  button.disabled = own;
  button.closest(".ticket")?.setAttribute("data-likes", String(count));
}

export function paintReviewLikes(root = document) {
  const buttons = root.matches?.("[data-review-like]")
    ? [root, ...root.querySelectorAll("[data-review-like]")]
    : [...root.querySelectorAll("[data-review-like]")];
  if (!buttons.length) return;
  if (!statsReady) {
    buttons.forEach((b) => paint(b, { count: 0, liked: false }));
    loadReviewLikes();
    return;
  }
  buttons.forEach((b) => paint(b, counts.get(b.dataset.reviewLike) || { count: 0, liked: false }));
}

export function reviewLikeCount(id) {
  return Number(counts.get(String(id))?.count) || 0;
}

export async function loadReviewLikes() {
  if (!statsPromise) {
    statsPromise = (signedIn() ? rpc("review_like_stats") : publicRpc("review_like_stats"))
      .then((rows) => {
        counts = new Map((Array.isArray(rows) ? rows : []).map((r) => [String(r.id), {
          count: Number(r.count) || 0,
          liked: !!r.liked,
          can_like: r.can_like !== false,
        }]));
        statsReady = true;
        paintReviewLikes();
        return counts;
      })
      .catch((er) => {
        statsPromise = null;
        statsReady = false;
        console.warn("Stagavis : compteurs de cœurs indisponibles.", er);
        return counts;
      });
  }
  return statsPromise;
}

function toast(message) {
  const el = document.querySelector("[data-toast]");
  if (!el) return;
  el.textContent = message;
  el.classList.add("is-on");
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => el.classList.remove("is-on"), 2800);
}

// Fenêtre « Connecte-toi pour garder cet avis » (une seule par page, créée au premier besoin).
let gate;
function loginGate(id, liked = true, from) {
  const back = location.pathname + location.search + location.hash;
  queueReviewLike(id, back, liked);
  if (!gate) {
    gate = document.createElement("div");
    gate.className = "sheet likegate";
    gate.hidden = true;
    gate.innerHTML = `<div class="sheet__in card likegate__in" role="dialog" aria-modal="true" aria-labelledby="lg-t">
      <span class="likegate__heart" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78Z"/></svg></span>
      <h2 class="h3" id="lg-t">Garde cet avis dans ton espace</h2>
      <p>Connecte-toi avec ton adresse e-mail : on t'envoie un code à 6 chiffres, sans mot de passe. Ton cœur est ajouté juste après, et tu retrouves tous tes avis aimés dans ton espace.</p>
      <p class="likegate__small">Tu restes connecté sur cet appareil, même après avoir fermé le navigateur.</p>
      <div class="sheet__acts"><button class="btn btn--ghost" type="button" data-lg-close>Plus tard</button><a class="btn btn--signal" data-lg-go href="/compte">Me connecter</a></div>
    </div>`;
    document.body.append(gate);
    const close = () => { gate.hidden = true; document.documentElement.classList.remove("cpop-lock"); gate._from?.focus({ preventScroll: true }); };
    gate.addEventListener("click", (e) => { if (e.target === gate || e.target.closest("[data-lg-close]")) close(); });
    gate.addEventListener("keydown", (e) => {
      if (e.key === "Escape") close();
      if (e.key === "Tab") { const f = [...gate.querySelectorAll("button, a")]; const i = f.indexOf(document.activeElement); if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); } }
    });
  }
  gate.querySelector("[data-lg-go]").href = `/compte?next=${encodeURIComponent(location.pathname)}`;
  gate._from = from;
  gate.hidden = false;
  gate.querySelector("[data-lg-go]").focus({ preventScroll: true });
}

function pop(button) {
  button.classList.remove("is-pop");
  void button.offsetWidth;
  button.classList.add("is-pop");
}

export function initReviewLikes() {
  document.addEventListener("click", async (event) => {
    const button = event.target.closest("[data-review-like]");
    if (!button || button.disabled || button.dataset.busy === "true") return;
    event.preventDefault();
    const id = button.dataset.reviewLike;
    const liked = button.getAttribute("aria-pressed") !== "true";
    if (!signedIn()) return loginGate(id, true, button);

    // Tout de suite à l'écran…
    const before = counts.get(id) || { count: reviewLikeCount(id), liked: !liked, can_like: true };
    counts.set(id, { count: Math.max(0, before.count + (liked ? 1 : -1)), liked, can_like: true });
    statsReady = true;
    paintReviewLikes();
    if (liked) pop(button);
    button.dataset.busy = "true";
    try {
      // …puis confirmé par la base.
      const result = await rpc("my_set_review_like", { p_id: id, p_liked: liked });
      counts.set(id, { count: Number(result.count) || 0, liked: !!result.liked, can_like: true });
      paintReviewLikes();
      document.dispatchEvent(new CustomEvent("stagavis:review-like", { detail: { id, liked: !!result.liked, count: Number(result.count) || 0 } }));
      toast(result.liked ? "Ajouté à tes avis aimés (dans ton espace)." : "Retiré de tes avis aimés.");
    } catch (er) {
      counts.set(id, before);
      paintReviewLikes();
      if (er.status === 401) return loginGate(id, liked, button);
      toast(/propre avis/.test(er.message || "") ? "Tu ne peux pas aimer ton propre avis." : "Le cœur n'a pas pu être enregistré. Réessaie.");
    } finally {
      delete button.dataset.busy;
    }
  });
  if (document.querySelector("[data-review-like]")) paintReviewLikes();
  addEventListener("stagavis:session", () => {
    statsPromise = null;
    if (document.querySelector("[data-review-like]")) loadReviewLikes();
  });
}
