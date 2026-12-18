// Page pays : les étapes de la vidéo déplacent la lecture et suivent la position.
const v = document.getElementById("dvid-v");
const items = [...document.querySelectorAll(".dchap li")];
if (v && items.length) {
  const times = items.map((li) => Number(li.querySelector("[data-t]").dataset.t));
  items.forEach((li, i) => li.querySelector("button").addEventListener("click", () => {
    v.currentTime = times[i];
    v.play().catch(() => {});
  }));
  const mark = () => {
    let k = 0;
    times.forEach((t, i) => { if (v.currentTime >= t - 0.05) k = i; });
    items.forEach((li, i) => li.classList.toggle("is-on", i === k && (v.currentTime > 0 || !v.paused)));
  };
  v.addEventListener("timeupdate", mark);
  v.addEventListener("seeked", mark);
}
