// Cœurs de témoignage : les compteurs sont publics, les avis aimés restent privés au compte.
import { publicRpc } from "./api.mjs";
import { queueReviewLike, rpc, signedIn } from "./auth.mjs";

let counts = new Map();
let statsReady = false;
let statsPromise;

const countLabel = (n) => `${n} cœur${n > 1 ? "s" : ""}`;

function paint(button, row) {
  const liked = !!row.liked;
  const count = Math.max(0, Number(row.count) || 0);
  const own = row.can_like === false && !liked;
  const out = button.querySelector("[data-like-count]");
  if (out) out.textContent = statsReady ? String(count) : "–";
  button.dataset.likeCount = String(count);
  button.setAttribute("aria-pressed", String(liked));
  button.setAttribute("aria-label", `${liked ? "Retirer mon cœur" : "Cet avis m'a été utile"} · ${countLabel(count)}`);
  button.title = own ? "Tu ne peux pas aimer ton propre avis." : "Un cœur indique que ce récit t'a été utile, pas une note de l'entreprise.";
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

function loginForLike(id, liked = true) {
  queueReviewLike(id, location.pathname + location.search + location.hash, liked);
  location.href = `/compte?next=${encodeURIComponent(location.pathname)}`;
}

export function initReviewLikes() {
  document.addEventListener("click", async (event) => {
    const button = event.target.closest("[data-review-like]");
    if (!button || button.disabled || button.dataset.busy === "true") return;
    event.preventDefault();
    const id = button.dataset.reviewLike;
    const liked = button.getAttribute("aria-pressed") !== "true";
    if (!signedIn()) return loginForLike(id, true);

    button.dataset.busy = "true";
    button.disabled = true;
    try {
      const result = await rpc("my_set_review_like", { p_id: id, p_liked: liked });
      counts.set(id, { count: Number(result.count) || 0, liked: !!result.liked, can_like: true });
      statsReady = true;
      paintReviewLikes();
      document.dispatchEvent(new CustomEvent("stagavis:review-like", { detail: { id, liked: !!result.liked, count: Number(result.count) || 0 } }));
      toast(result.liked ? "Avis ajouté à tes avis utiles." : "Avis retiré de tes avis utiles.");
    } catch (er) {
      if (er.status === 401) return loginForLike(id, liked);
      toast(er.message || "Le cœur n'a pas pu être enregistré. Réessaie.");
      button.disabled = false;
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
