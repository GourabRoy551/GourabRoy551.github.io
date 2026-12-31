// Profile network ("At a glance") and the news list.
// Topics list the papers (by scene id) and projects (by id) they connect to.
const profileTopics = {
  medical: {
    text: "COVID-19 detection from CT scans, X-ray analysis in the browser and heart signals.",
    from: ["degree", "work"], next: ["pascal", "phd"],
    works: { "paper-covid": "CovidExpert", openrad: "OpenRad", "ppg-hrv": "Heart-rate variability" },
  },
  xai: {
    text: "Models that show which parts of an image lead to each prediction.",
    from: ["work", "master"], next: ["phd"],
    works: { "paper-plant": "PlantXNet", "paper-maize": "MaizeXNet", "paper-poultry": "PoultryXNet", openrad: "OpenRad" },
  },
  safety: {
    text: "Finding cracks, aircraft damage and missing protective equipment, and predicting concrete strength.",
    from: ["work", "master"], next: ["phd"],
    works: { "paper-aircraft": "Aircraft damage", "paper-cracks": "CrackClassification4", "paper-concrete": "Concrete strength", siteguard: "SiteGuard AI" },
  },
  language: {
    text: "Recognising scripts and fonts, building text datasets and matching images with Bengali captions.",
    from: ["work", "master"], next: ["phd"],
    works: { "paper-ocr": "Syloti Nagri OCR", "paper-fonts": "BanglaFont45", "paper-corpus": "Summarization corpus", banglacaption: "BanglaCaption40K" },
  },
  agriculture: {
    text: "Identifying crop varieties and detecting plant and poultry diseases from images.",
    from: ["work"], next: ["phd"],
    works: { "paper-rice": "Rice varieties", "paper-plant": "PlantXNet", "paper-maize": "MaizeXNet", "paper-poultry": "PoultryXNet", "paper-dates": "DateFNet" },
  },
  spatial: {
    text: "Rebuilding 3D scenes, tracking disasters from space, restoring images and building virtual worlds.",
    from: ["master"], next: ["pascal", "phd"],
    works: { reconstruction: "Multi-view 3D", sentinel2: "Sentinel-2 Disaster Change", "wiener-hunt": "Image deconvolution", "island-game": "The Fifth Flame", proxypile: "ProxyPile" },
  },
};

function setupProfileNetwork() {
  const net = document.querySelector("[data-net]");
  if (!net) return;
  const detail = document.querySelector("[data-net-detail]");
  const lines = net.querySelector(".net-lines");
  const topics = Array.from(net.querySelectorAll("[data-topic]"));
  const node = (id) => net.querySelector(`[data-node="${id}"]`);
  const marker = document.createElement("span");
  marker.className = "net-marker";
  topics[0].before(marker);
  let active = "";

  // One dot for each real paper and project.
  const dots = (ids) => ids.map((id, i) => `<i data-node="${id}" style="--i:${i}"></i>`).join("");
  net.querySelector('[data-dots="papers"]').innerHTML = dots(publications.map((paper) => paper.scene));
  net.querySelector('[data-dots="projects"]').innerHTML = dots(projects.map((project) => project.id));

  detail.innerHTML = topics
    .map((button) => {
      const topic = profileTopics[button.dataset.topic];
      const links = Object.entries(topic.works).map(([work, name], i) => {
        const paper = publications.find((item) => item.scene === work);
        return paper
          ? `<li style="--i:${i}"><a href="${paper.link}" target="_blank" rel="noreferrer" title="${paper.title}">${name}</a></li>`
          : `<li style="--i:${i}"><a class="is-project" href="#project-${work}">${name}</a></li>`;
      });
      return `<div class="net-panel" data-panel="${button.dataset.topic}"><div><h3>${button.textContent.trim()}</h3><p>${topic.text}</p></div><ul class="net-list" aria-label="Papers and projects">${links.join("")}</ul></div>`;
    })
    .join("");
  const panels = Array.from(detail.children);

  // Every connection keeps its own element, so changes can animate.
  const groups = Array.from(net.querySelectorAll(".net-work"));
  const holds = (group, topic) => Object.keys(topic.works).some((id) => group.contains(node(id)));
  const edges = [];
  topics.forEach((button) => {
    const id = button.dataset.topic;
    const topic = profileTopics[id];
    topic.from.forEach((from) => edges.push({ a: node(from), b: button, layer: 0, on: (now) => now === id }));
    groups.forEach((group) => holds(group, topic) && edges.push({ a: button, b: group, layer: 1, on: (now) => now === id }));
  });
  groups.forEach((group) =>
    ["pascal", "phd"].forEach((next) =>
      edges.push({ a: group, b: node(next), layer: 2, on: (now) => holds(group, profileTopics[now]) && profileTopics[now].next.includes(next) })
    )
  );
  const drawEdge = ({ layer }) =>
    `<g style="--layer:${layer}"><path class="net-quiet" pathLength="1"/><path class="net-lit" pathLength="1"/><path class="net-pulse" pathLength="1"/></g>`;
  lines.innerHTML = `
    <defs><linearGradient id="net-flow" gradientUnits="userSpaceOnUse"><stop class="net-flow-a" offset="0.35"/><stop class="net-flow-b" offset="1"/></linearGradient></defs>
    ${edges.map(drawEdge).join("")}`;
  const flow = lines.querySelector("linearGradient");
  lines.querySelectorAll("g").forEach((group, i) => (edges[i].group = group));

  function moveMarker() {
    const button = topics.find((item) => item.dataset.topic === active);
    marker.style.width = `${button.offsetWidth}px`;
    marker.style.height = `${button.offsetHeight}px`;
    marker.style.transform = `translate(${button.offsetLeft}px, ${button.offsetTop}px)`;
  }

  function layout() {
    const box = net.getBoundingClientRect();
    if (!box.width) return;
    const vertical = getComputedStyle(net).gridTemplateColumns.split(" ").length === 1;
    flow.setAttribute("x2", vertical ? 0 : box.width);
    flow.setAttribute("y2", vertical ? box.height : 0);
    edges.forEach(({ a, b, group }) => {
      const p = a.getBoundingClientRect();
      const q = b.getBoundingClientRect();
      const [x1, y1, x2, y2] = vertical
        ? [p.x + p.width / 2, p.bottom, q.x + q.width / 2, q.y]
        : [p.right, p.y + p.height / 2, q.x, q.y + q.height / 2];
      const [sx, sy, ex, ey] = [x1 - box.x, y1 - box.y, x2 - box.x, y2 - box.y];
      const bend = (vertical ? ey - sy : ex - sx) * 0.58;
      const d = vertical
        ? `M${sx} ${sy}C${sx} ${sy + bend} ${ex} ${ey - bend} ${ex} ${ey}`
        : `M${sx} ${sy}C${sx + bend} ${sy} ${ex - bend} ${ey} ${ex} ${ey}`;
      group.querySelectorAll("path").forEach((path) => path.setAttribute("d", d));
    });
    moveMarker();
  }

  function select(id) {
    if (id === active) return;
    active = id;
    const topic = profileTopics[id];
    const lit = new Set([...topic.from, ...topic.next, ...Object.keys(topic.works)]);
    net.querySelectorAll("[data-node]").forEach((item) => item.classList.toggle("is-lit", lit.has(item.dataset.node)));
    groups.forEach((group) => group.classList.toggle("is-lit", holds(group, topic)));
    topics.forEach((button) => button.setAttribute("aria-pressed", String(button.dataset.topic === id)));
    panels.forEach((panel) => panel.classList.toggle("is-shown", panel.dataset.panel === id));
    edges.forEach((edge) => edge.group.classList.toggle("is-lit", edge.on(id)));
    moveMarker();
  }

  let intent = 0;
  topics.forEach((button) => {
    button.addEventListener("click", () => select(button.dataset.topic));
    // A short wait keeps the panel calm while the mouse passes over.
    button.addEventListener("pointerenter", (event) => {
      if (event.pointerType !== "mouse") return;
      window.clearTimeout(intent);
      intent = window.setTimeout(() => select(button.dataset.topic), 90);
    });
    button.addEventListener("pointerleave", () => window.clearTimeout(intent));
  });

  select(topics[0].dataset.topic);
  new ResizeObserver(layout).observe(net);
  document.fonts?.ready.then(layout);
  const seen = new IntersectionObserver(
    (entries) => entries.forEach((entry) => net.classList.toggle("is-drawn", entry.isIntersecting || prefersReducedMotion)),
    { threshold: 0.12 }
  );
  seen.observe(net);
}

document.addEventListener("DOMContentLoaded", () => {
  setupProfileNetwork();
  const news = document.querySelectorAll(".news-list li");
  setupShowMore(document.querySelector("#news-more"), Array.from(news).slice(3), "Show older news");
});
