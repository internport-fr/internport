// Annuaire : filtre instantané.
import { norm } from "./shared.mjs";
const input = document.querySelector("[data-cofilter]");
const empty = document.querySelector("[data-coempty]");
input && input.addEventListener("input", () => {
  const q = norm(input.value);
  let shown = 0;
  document.querySelectorAll(".azgroup").forEach((g) => {
    let n = 0;
    g.querySelectorAll(".corow").forEach((r) => { const ok = !q || norm(r.textContent).includes(q); r.hidden = !ok; if (ok) n++; });
    g.hidden = n === 0; shown += n;
  });
  empty.hidden = shown > 0;
});
