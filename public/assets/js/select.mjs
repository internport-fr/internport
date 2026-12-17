// Menus déroulants aux couleurs du site : chaque <select> reçoit un bouton et une liste dessinés comme le menu
// de l'en-tête (panneau blanc arrondi, ligne choisie cochée en orange). Le <select> d'origine reste dans la page,
// caché mais tenu à jour : les scripts existants lisent sa valeur et écoutent « change » comme avant, et les
// formulaires l'envoient normalement. Sur téléphone, la liste s'ouvre en panneau depuis le bas de l'écran.
// Une option peut porter data-desc (petite ligne d'explication). Plus de 12 options : un champ pour filtrer.
// Pour garder un menu natif : <select data-native>.

const proto = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value");
const protoIdx = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "selectedIndex");
const norm = (s) => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const CHECK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7"/></svg>';
const phone = () => matchMedia("(max-width: 559px)").matches;
let uid = 0;
let current = null; // menu ouvert

function enhance(sel) {
  if (sel.dataset.native !== undefined || sel.dataset.sel || sel.multiple) return;
  const id = `sel${++uid}`;
  sel.dataset.sel = id;
  const wrap = sel.closest(".sortsel, .field");
  const labelEl = sel.closest("label");
  const labelTxt = (labelEl?.querySelector(".lbl, span")?.textContent || sel.getAttribute("aria-label") || "Choisir").trim();

  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "csel";
  btn.id = `${id}-b`;
  btn.setAttribute("aria-haspopup", "listbox");
  btn.setAttribute("aria-expanded", "false");
  btn.innerHTML = `<span class="csel__v"></span><span class="csel__chev" aria-hidden="true"></span>`;
  sel.before(btn);
  sel.classList.add("csel__native");
  sel.tabIndex = -1;
  sel.setAttribute("aria-hidden", "true");
  wrap?.classList.add("has-csel");

  const pop = document.createElement("div");
  pop.className = "cpop";
  pop.hidden = true;
  pop.innerHTML = `<div class="cpop__in"><p class="cpop__t lbl" id="${id}-t">${labelTxt.replace(/[<&]/g, "")}</p><div class="cpop__f" hidden><input type="search" placeholder="Filtrer…" autocomplete="off" aria-label="Filtrer la liste" enterkeyhint="go"></div><ul class="cpop__l" role="listbox" id="${id}-l" tabindex="-1" aria-labelledby="${id}-t"></ul></div>`;
  document.body.append(pop);
  btn.setAttribute("aria-controls", `${id}-l`);
  const list = pop.querySelector("ul");
  const filter = pop.querySelector(".cpop__f");
  const finput = filter.querySelector("input");
  let active = -1;

  const opts = () => [...sel.options].filter((o) => !o.hidden);
  function paintBtn() {
    const o = sel.options[protoIdx.get.call(sel)];
    btn.querySelector(".csel__v").textContent = o ? o.textContent.trim() : "";
    btn.setAttribute("aria-label", `${labelTxt} : ${o ? o.textContent.trim() : "aucun choix"}`);
    btn.disabled = sel.disabled;
  }
  function build() {
    const O = opts();
    filter.hidden = O.length <= 12;
    list.innerHTML = O.map((o, i) => `<li role="option" id="${id}-o${i}" data-i="${o.index}" aria-selected="${o.selected}"${o.disabled ? ' aria-disabled="true"' : ""}><span class="cpop__x"><b>${o.textContent.trim().replace(/[<&]/g, "")}</b>${o.dataset.desc ? `<small>${o.dataset.desc.replace(/[<&]/g, "")}</small>` : ""}</span>${CHECK}</li>`).join("");
  }
  const items = () => [...list.children].filter((li) => !li.hidden && li.getAttribute("aria-disabled") !== "true");
  function setActive(li) {
    list.querySelectorAll(".is-active").forEach((x) => x.classList.remove("is-active"));
    if (!li) { list.removeAttribute("aria-activedescendant"); active = -1; return; }
    li.classList.add("is-active");
    list.setAttribute("aria-activedescendant", li.id);
    active = items().indexOf(li);
    li.scrollIntoView({ block: "nearest" });
  }
  function place() {
    if (phone()) { pop.classList.add("cpop--sheet"); pop.style.cssText = ""; return; }
    pop.classList.remove("cpop--sheet");
    const r = btn.getBoundingClientRect();
    const host = wrap && wrap.classList.contains("sortsel") ? wrap.getBoundingClientRect() : r;
    const w = Math.max(host.width, 260);
    const left = Math.min(Math.max(8, host.left), innerWidth - w - 8);
    const below = innerHeight - host.bottom;
    const h = Math.min(pop.firstElementChild.scrollHeight, 380);
    const up = below < h + 16 && host.top > below;
    pop.style.cssText = `position:fixed;left:${left}px;width:${w}px;${up ? `bottom:${innerHeight - host.top + 8}px` : `top:${host.bottom + 8}px`}`;
    pop.classList.toggle("cpop--up", up);
  }
  function open() {
    if (sel.disabled) return;
    current?.close(false);
    current = api;
    build();
    pop.hidden = false;
    finput.value = "";
    place();
    requestAnimationFrame(() => pop.classList.add("is-open"));
    btn.setAttribute("aria-expanded", "true");
    wrap?.classList.add("is-open");
    if (phone()) document.documentElement.classList.add("cpop-lock");
    const sel1 = list.querySelector('[aria-selected="true"]');
    setActive(sel1 || items()[0]);
    (filter.hidden || phone() ? list : finput).focus({ preventScroll: true });
  }
  function close(focus = true) {
    if (pop.hidden) return;
    pop.classList.remove("is-open");
    pop.hidden = true;
    btn.setAttribute("aria-expanded", "false");
    wrap?.classList.remove("is-open");
    document.documentElement.classList.remove("cpop-lock");
    if (current === api) current = null;
    if (focus) btn.focus({ preventScroll: true });
  }
  function choose(li) {
    if (!li || li.getAttribute("aria-disabled") === "true") return;
    const i = +li.dataset.i;
    const changed = protoIdx.get.call(sel) !== i;
    protoIdx.set.call(sel, i);
    paintBtn();
    close();
    if (changed) {
      sel.dispatchEvent(new Event("input", { bubbles: true }));
      sel.dispatchEvent(new Event("change", { bubbles: true }));
    }
  }
  const api = { close };

  btn.addEventListener("click", (e) => { e.preventDefault(); pop.hidden ? open() : close(); });
  btn.addEventListener("keydown", (e) => {
    if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) { e.preventDefault(); open(); }
  });
  list.addEventListener("click", (e) => choose(e.target.closest("li")));
  list.addEventListener("mousemove", (e) => { const li = e.target.closest("li"); if (li && !li.classList.contains("is-active") && li.getAttribute("aria-disabled") !== "true") setActive(li); });
  let typed = "", typedT = 0;
  function keys(e) {
    const I = items();
    if (e.key === "ArrowDown") { e.preventDefault(); setActive(I[Math.min(active + 1, I.length - 1)]); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive(I[Math.max(active - 1, 0)]); }
    else if (e.key === "Home") { e.preventDefault(); setActive(I[0]); }
    else if (e.key === "End") { e.preventDefault(); setActive(I[I.length - 1]); }
    else if (e.key === "Enter" || (e.key === " " && e.target === list)) { e.preventDefault(); choose(I[active]); }
    else if (e.key === "Escape") { e.preventDefault(); close(); }
    else if (e.key === "Tab") close(false);
    else if (e.target === list && e.key.length === 1 && !e.metaKey && !e.ctrlKey) {
      typed = (Date.now() - typedT > 700 ? "" : typed) + norm(e.key); typedT = Date.now();
      const hit = I.find((li) => norm(li.textContent).startsWith(typed));
      if (hit) setActive(hit);
    }
  }
  list.addEventListener("keydown", keys);
  finput.addEventListener("keydown", keys);
  finput.addEventListener("input", () => {
    const q = norm(finput.value.trim());
    [...list.children].forEach((li) => { li.hidden = !!q && !norm(li.textContent).includes(q); });
    setActive(items()[0]);
  });
  pop.addEventListener("click", (e) => { if (e.target === pop) close(); });

  // Valeur changée par un autre script (bouton « Réinitialiser », brouillon…) : le bouton suit.
  Object.defineProperty(sel, "value", { configurable: true, get() { return proto.get.call(this); }, set(v) { proto.set.call(this, v); paintBtn(); } });
  Object.defineProperty(sel, "selectedIndex", { configurable: true, get() { return protoIdx.get.call(this); }, set(v) { protoIdx.set.call(this, v); paintBtn(); } });
  sel.addEventListener("change", paintBtn);
  new MutationObserver(() => { paintBtn(); if (!pop.hidden) build(); }).observe(sel, { childList: true, subtree: true, attributes: true, attributeFilter: ["disabled", "selected", "hidden"] });
  sel.form?.addEventListener("reset", () => setTimeout(paintBtn));
  // Champ obligatoire non rempli : le navigateur montre son message sur le bouton.
  sel.addEventListener("invalid", () => { btn.classList.add("is-invalid"); btn.focus(); });
  sel.addEventListener("change", () => btn.classList.remove("is-invalid"));
  paintBtn();
}

export function enhanceSelects(root = document) {
  root.querySelectorAll("select").forEach(enhance);
}

document.addEventListener("pointerdown", (e) => {
  if (current && !e.target.closest(".cpop, .csel")) current.close(false);
}, true);
addEventListener("resize", () => current?.close(false));
addEventListener("scroll", (e) => { if (current && !(e.target instanceof Element && e.target.closest?.(".cpop")) && !phone()) current.close(false); }, { passive: true, capture: true });

enhanceSelects();
// Menus ajoutés plus tard (questionnaire, espace compte…).
new MutationObserver((M) => {
  for (const m of M) for (const n of m.addedNodes) {
    if (n.nodeType !== 1) continue;
    if (n.tagName === "SELECT") enhance(n); else if (n.querySelector?.("select")) enhanceSelects(n);
  }
}).observe(document.body, { childList: true, subtree: true });
