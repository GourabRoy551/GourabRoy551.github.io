// Scroll rail (one node per section) and the animated back-to-top button.
document.addEventListener("DOMContentLoaded", () => {
  const root = document.documentElement;
  const main = document.querySelector("main");
  if (!main) return;

  const button = document.createElement("button");
  button.type = "button";
  button.className = "to-top";
  button.setAttribute("aria-label", "Back to top");
  button.title = "Back to top";
  button.innerHTML = `
    <svg class="to-top-ring" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="22"/><circle cx="24" cy="24" r="22" pathLength="1" stroke-dasharray="0 2"/></svg>
    <svg class="to-top-arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20V5M5.5 11.5 12 5l6.5 6.5"/></svg>`;
  document.body.append(button);
  const ring = button.querySelector("circle:last-child");

  // Only the home page has enough named sections for the full rail.
  const GAP = 28;
  const names = { glance: "At a glance", featured: "Featured", milestones: "Milestones" };
  document.querySelectorAll('.nav-links a[href^="#"]').forEach((link) => (names[link.hash.slice(1)] = link.textContent.trim()));
  const sections = Array.from(main.querySelectorAll("section[id]")).filter((section) => names[section.id]);
  let rail = null;
  let nodes = [];
  let signal, tip, length;

  if (sections.length > 2) {
    const stops = [{ id: "top", name: "Home" }, ...sections.map((section) => ({ id: section.id, name: names[section.id] }))];
    const points = stops.map((_, i) => [i % 2 ? 22 : 10, 6 + i * GAP]);
    const path = "M" + points.map((point) => point.join(" ")).join("L");
    rail = document.createElement("div");
    rail.className = "scroll-rail";
    // The header already offers these links to keyboard and screen-reader users.
    rail.setAttribute("aria-hidden", "true");
    rail.style.height = `${12 + (stops.length - 1) * GAP}px`;
    rail.innerHTML = `
      <svg><path class="rail-base" d="${path}"/><path class="rail-signal" d="${path}"/></svg>
      ${stops.map((stop, i) => `<a class="rail-node" href="#${stop.id}" tabindex="-1" style="left:${points[i][0]}px;top:${points[i][1]}px"><span>${stop.name}</span></a>`).join("")}
      <svg style="pointer-events:none"><g class="rail-pointer"><circle class="rail-halo" r="8"/><circle class="rail-tip" r="4.5"/></g></svg>`;
    document.body.append(rail);
    nodes = Array.from(rail.querySelectorAll(".rail-node"));
    signal = rail.querySelector(".rail-signal");
    tip = rail.querySelector(".rail-pointer");
    length = signal.getTotalLength();
  }

  let tops = [];
  let queued = false;

  function measure() {
    tops = [0, ...sections.map((section) => section.getBoundingClientRect().top + window.scrollY)];
    update();
  }

  function update() {
    queued = false;
    const y = window.scrollY;
    const max = Math.max(1, root.scrollHeight - window.innerHeight);
    const progress = Math.min(1, Math.max(0, y / max));
    ring.setAttribute("stroke-dasharray", `${progress} 2`);
    button.classList.toggle("is-shown", y > 480);
    if (y < 4) root.classList.remove("is-returning");
    if (!rail) return;

    // Sections differ in height, so move evenly between neighbouring nodes.
    const last = nodes.length - 1;
    const marks = tops.map((top, i) => (i === 0 ? 0 : Math.min(max - (last - i), top - 90)));
    let i = marks.findLastIndex((mark) => y >= mark);
    i = Math.max(0, i);
    const span = i < last ? marks[i + 1] - marks[i] : 1;
    const position = progress > 0.999 ? last : i < last ? i + (y - marks[i]) / Math.max(1, span) : last;
    const drawn = (Math.min(position, last) / last) * length;
    signal.style.strokeDasharray = `${drawn} ${length}`;
    const point = signal.getPointAtLength(drawn);
    tip.setAttribute("transform", `translate(${point.x} ${point.y})`);
    const current = Math.floor(position + 0.001);
    nodes.forEach((node, n) => {
      node.classList.toggle("is-passed", n < current);
      node.classList.toggle("is-current", n === current);
    });
  }

  function requestUpdate() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(update);
  }

  button.addEventListener("click", () => {
    root.classList.add("is-returning");
    window.scrollTo({ top: 0 });
    document.querySelector(".brand")?.focus({ preventScroll: true });
  });

  // Let the reader interrupt the return trip.
  ["wheel", "touchstart", "keydown"].forEach((type) =>
    window.addEventListener(type, () => root.classList.remove("is-returning"), { passive: true })
  );
  window.addEventListener("scroll", requestUpdate, { passive: true });
  window.addEventListener("resize", measure);
  if ("ResizeObserver" in window) new ResizeObserver(measure).observe(main);
  measure();
});
