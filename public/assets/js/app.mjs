// Commun à toutes les pages : menu, en-tête, copie de lien, notifications.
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
matchMedia("(min-width: 1101px)").addEventListener("change", (m) => m.matches && setMenu(false));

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
