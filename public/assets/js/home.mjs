// Accueil.
// 1. Fil de témoignages : filtres (France / étranger, type, payés, domaine), tri et « Afficher plus ».
//    Toutes les cartes sont déjà dans la page (bon pour Google) ; on n'en montre que quelques-unes à la fois.
//    Sans JavaScript : les 6 plus récentes et un lien vers tous les témoignages.
// 2. Si des témoignages ont été publiés depuis la dernière mise en ligne, met à jour les chiffres et ajoute
//    les nouvelles cartes. On ne compte d'abord que les témoignages (requête légère) : la liste complète
//    n'est téléchargée que si le nombre a changé.
import { experiences, count } from "./api.mjs";
import { feedTicket, slug, countryMeta } from "./shared.mjs";
import { loadReviewLikes, paintReviewLikes } from "./likes.mjs";

let refresh = () => {};
const feed = document.querySelector("[data-feed]");
if (feed) {
  const list = feed.querySelector("[data-list]");
  const more = feed.querySelector("[data-more]");
  const countEl = feed.querySelector("[data-count]");
  const empty = feed.querySelector("[data-empty]");
  const chips = [...feed.querySelectorAll("button[data-g]")];
  const selDom = feed.querySelector('select[data-f="dom"]');
  const selSort = feed.querySelector('select[data-f="sort"]');
  const step = matchMedia("(max-width: 680px)").matches ? 4 : 6;
  const st = { zone: "", type: "", paid: false, dom: "", sort: "date", shown: step };
  feed.querySelector("[data-fbar]").hidden = false;

  const num = (el, k) => Number(el.dataset[k]) || 0;
  const recent = (a, b) => num(b, "t") - num(a, "t");
  const ORDER = {
    date: recent,
    score: (a, b) => num(b, "s") - num(a, "s") || recent(a, b),
    likes: (a, b) => num(b, "likes") - num(a, "likes") || recent(a, b),
    unliked: (a, b) => num(a, "likes") - num(b, "likes") || recent(a, b),
    pay: (a, b) => num(b, "pi") - num(a, "pi") || recent(a, b),
  };
  const isAll = () => !st.zone && !st.type && !st.paid && !st.dom;

  function apply() {
    const all = [...list.querySelectorAll(":scope > .ticket")];
    const ok = all.filter((el) => (!st.zone || el.dataset.z === st.zone) && (!st.type || el.dataset.ty === st.type) && (!st.paid || el.dataset.p === "1") && (!st.dom || el.dataset.d === st.dom));
    ok.sort(ORDER[st.sort] || recent);
    const rest = all.filter((el) => !ok.includes(el));
    [...ok, ...rest].forEach((el) => list.appendChild(el));
    ok.forEach((el, i) => { el.hidden = i >= st.shown; });
    rest.forEach((el) => { el.hidden = true; });
    const n = ok.length;
    const v = Math.min(st.shown, n);
    countEl.textContent = n ? `${v} sur ${n} témoignage${n > 1 ? "s" : ""}` : "Aucun témoignage";
    const left = Math.min(step, n - v);
    more.hidden = left <= 0;
    more.textContent = `Afficher ${left} témoignage${left > 1 ? "s" : ""} de plus`;
    empty.hidden = n > 0;
    chips.forEach((b) => {
      const g = b.dataset.g;
      const on = g === "all" ? isAll() : g === "paid" ? st.paid : st[g] === b.dataset.v;
      b.setAttribute("aria-pressed", String(on));
    });
  }
  function reset() {
    st.zone = st.type = st.dom = "";
    st.paid = false;
    selDom.value = "";
    st.shown = step;
    apply();
  }
  chips.forEach((b) => b.addEventListener("click", () => {
    const g = b.dataset.g;
    if (g === "all") return reset();
    if (g === "paid") st.paid = !st.paid;
    else st[g] = st[g] === b.dataset.v ? "" : b.dataset.v;
    st.shown = step;
    apply();
  }));
  selDom.addEventListener("change", () => { st.dom = selDom.value; st.shown = step; apply(); });
  selSort.addEventListener("change", () => { st.sort = selSort.value; st.shown = step; apply(); });
  more.addEventListener("click", () => {
    const first = st.shown;
    st.shown += step;
    apply();
    // Le clavier suit : le focus passe sur la première carte ajoutée.
    const added = [...list.querySelectorAll(":scope > .ticket:not([hidden])")][first];
    added?.querySelector("a")?.focus({ preventScroll: true });
  });
  feed.querySelector("[data-reset]")?.addEventListener("click", reset);
  refresh = apply;
  apply();
  loadReviewLikes().then(() => { paintReviewLikes(list); apply(); });
  document.addEventListener("stagavis:review-like", () => {
    paintReviewLikes(list);
    if (st.sort === "likes" || st.sort === "unliked") apply();
  });
}

const stats = document.querySelector("[data-stats]");
const shown = stats && Number(stats.querySelector("b")?.textContent);
const n = await count();
if (stats && n != null && n !== shown) {
  const { data, live } = await experiences();
  if (live && data.length) {
    const X = data.filter((x) => x.company && x.country);
    const b = stats.querySelectorAll("b");
    b[0].textContent = X.length;
    // Même façon de compter que le générateur (sinon « Credit Agricole » et « Crédit Agricole » compteraient double).
    b[1].textContent = new Set(X.map((x) => slug(x.company))).size;
    b[2].textContent = new Set(X.map((x) => countryMeta(x.country).slug)).size;
    const list = feed && feed.querySelector("[data-list]");
    if (list) {
      const have = new Set([...list.children].map((el) => el.dataset.id));
      const fresh = X.filter((x) => !have.has(String(x.id)));
      if (fresh.length) {
        list.insertAdjacentHTML("afterbegin", fresh.map((x) => feedTicket(x)).join(""));
        paintReviewLikes(list);
        refresh();
      }
    }
  }
}
