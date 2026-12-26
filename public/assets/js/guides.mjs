// Guides : filtre par thème et recherche dans la page, sans rechargement.
// Sans JavaScript, la barre reste cachée et tous les guides sont affichés.
// Les liens du menu (/guides#candidater…) ouvrent la page déjà filtrée sur le thème.
const root = document.querySelector("[data-guides]");
if (root) {
  const norm = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").trim();
  const bar = root.querySelector("[data-gbar]");
  const input = root.querySelector("[data-gsearch]");
  const chips = [...root.querySelectorAll("button[data-theme]")];
  const cards = [...root.querySelectorAll(".gcard")];
  const count = root.querySelector("[data-gcount]");
  const empty = root.querySelector("[data-gempty]");
  const themes = chips.map((b) => b.dataset.theme).filter(Boolean);
  let theme = "";
  bar.hidden = false;

  const fromHash = () => {
    const h = decodeURIComponent(location.hash.slice(1));
    if (!themes.includes(h)) return;
    theme = h;
    // Sur téléphone, la liste filtrée est plus bas que l'écran : on y va, sinon rien ne semble changer.
    if (matchMedia("(max-width: 680px)").matches) requestAnimationFrame(() => root.scrollIntoView());
  };
  function apply() {
    const terms = norm(input.value).split(/\s+/).filter(Boolean);
    let n = 0;
    for (const c of cards) {
      const ok = (!theme || c.dataset.cat === theme) && terms.every((t) => c.dataset.text.includes(t));
      c.hidden = !ok;
      if (ok) n++;
    }
    chips.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.theme === theme)));
    count.textContent = n === 0 ? "Aucun guide" : `${n} guide${n > 1 ? "s" : ""}`;
    empty.hidden = n > 0;
  }
  chips.forEach((b) => b.addEventListener("click", () => {
    theme = b.dataset.theme;
    history.replaceState(null, "", theme ? `#${theme}` : location.pathname + location.search);
    apply();
  }));
  input.addEventListener("input", apply);
  root.querySelector("[data-greset]")?.addEventListener("click", () => {
    theme = "";
    input.value = "";
    history.replaceState(null, "", location.pathname + location.search);
    apply();
    input.focus();
  });
  addEventListener("hashchange", () => { fromHash(); apply(); });
  fromHash();
  apply();
}
