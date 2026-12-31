// Profile network ("At a glance") and the animated study route.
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
  let active = "";

  // One dot for each real paper and project.
  net.querySelector('[data-dots="papers"]').innerHTML = publications.map((paper) => `<i data-node="${paper.scene}"></i>`).join("");
  net.querySelector('[data-dots="projects"]').innerHTML = projects.map((project) => `<i data-node="${project.id}"></i>`).join("");

  function draw() {
    const box = net.getBoundingClientRect();
    if (!box.width) return;
    const vertical = getComputedStyle(net).gridTemplateColumns.split(" ").length === 1;
    const edge = (a, b, layer, lit) => {
      const p = a.getBoundingClientRect();
      const q = b.getBoundingClientRect();
      let d;
      if (vertical) {
        const [x1, y1, x2, y2] = [p.x + p.width / 2 - box.x, p.bottom - box.y, q.x + q.width / 2 - box.x, q.y - box.y];
        const m = (y1 + y2) / 2;
        d = `M${x1} ${y1}C${x1} ${m} ${x2} ${m} ${x2} ${y2}`;
      } else {
        const [x1, y1, x2, y2] = [p.right - box.x, p.y + p.height / 2 - box.y, q.x - box.x, q.y + q.height / 2 - box.y];
        const m = (x1 + x2) / 2;
        d = `M${x1} ${y1}C${m} ${y1} ${m} ${y2} ${x2} ${y2}`;
      }
      const path = (name) => `<path class="${name}" pathLength="1" style="--layer:${layer}" d="${d}"/>`;
      return lit ? path("is-lit") + path("net-pulse") : path("");
    };

    const quiet = [];
    const lit = [];
    const add = (a, b, layer, on) => (on ? lit : quiet).push(edge(a, b, layer, on));
    const groups = Array.from(net.querySelectorAll(".net-work"));
    topics.forEach((topic) => {
      const { from, works } = profileTopics[topic.dataset.topic];
      const on = topic.dataset.topic === active;
      from.forEach((id) => add(node(id), topic, 0, on));
      groups
        .filter((group) => Object.keys(works).some((id) => group.contains(node(id))))
        .forEach((group) => add(topic, group, 1, on));
    });
    groups.forEach((group) =>
      ["pascal", "phd"].forEach((id) =>
        add(group, node(id), 2, Boolean(group.querySelector(".is-lit")) && profileTopics[active].next.includes(id))
      )
    );
    lines.innerHTML = quiet.join("") + lit.join("");
  }

  function select(id) {
    if (id === active) return;
    active = id;
    const topic = profileTopics[id];
    const lit = new Set([...topic.from, ...topic.next, ...Object.keys(topic.works)]);
    net.querySelectorAll("[data-node]").forEach((item) => item.classList.toggle("is-lit", lit.has(item.dataset.node)));
    topics.forEach((button) => button.setAttribute("aria-pressed", String(button.dataset.topic === id)));
    const links = Object.entries(topic.works).map(([work, name]) => {
      const paper = publications.find((item) => item.scene === work);
      return paper
        ? `<li><a href="${paper.link}" target="_blank" rel="noreferrer" title="${paper.title}">${name}</a></li>`
        : `<li><a class="is-project" href="#project-${work}">${name}</a></li>`;
    });
    const title = topics.find((button) => button.dataset.topic === id).textContent.trim();
    detail.innerHTML = `<div><h3>${title}</h3><p>${topic.text}</p></div><ul class="net-list" aria-label="Papers and projects">${links.join("")}</ul>`;
    draw();
  }

  topics.forEach((button) => {
    button.addEventListener("click", () => select(button.dataset.topic));
    button.addEventListener("pointerenter", (event) => event.pointerType === "mouse" && select(button.dataset.topic));
  });

  select(topics[0].dataset.topic);
  new ResizeObserver(draw).observe(net);
  document.fonts?.ready.then(draw);
  const seen = new IntersectionObserver(
    (entries) => entries.forEach((entry) => net.classList.toggle("is-drawn", entry.isIntersecting || prefersReducedMotion)),
    { threshold: 0.12 }
  );
  seen.observe(net);
}

// Land dots from Natural Earth (public domain), 1.2° × 0.92° per cell.
const routeLand = [
  "01006e0ffffffffffffffffc",
  "0380080ffffffffffffffffc",
  "3cc03dfffffffffffffffffc",
  "19e1fffffffffffffffffffc",
  "39f3fffffffffffffffffffc",
  "00e3fffffffffffffffffffc",
  "030ffffffffffffffffffffc",
  "001ffffffffffffffffffffc",
  "01fffffffffffffffffffffc",
  "00fffffffffffffffffffffc",
  "007fffffff9ff1fffffffffc",
  "007ffffff33fe1fffffffffc",
  "007ffbffe13fc7fffffffffc",
  "007f99ffc01fc7fffffffffc",
  "1ff91c7fc00fc3fffffffffc",
  "1ff80e3fc007e3fffffffffc",
  "1ff0031fe787e2fffffffffc",
  "1fe021dabffff3fffffffffc",
  "1fc0209c7ffff1fffffffffc",
  "1fc0000effffe1fffffffffc",
  "1fc0060d7fffe1fffffffffc",
  "0607f000767ffbfffffffffc",
  "003ff00000fffffffffffffc",
  "07fff00004fffffffffffffc",
  "07ffe00000fffffffffffffc",
  "1ffff00000fffffffffffffc",
  "1ffffe1c01fffffffffffffc",
  "3fffff9fddfffffffffffffc",
  "3ffffffffffffffffffffffc",
  "3ffffffffeffe7fffffffffc",
  "7fffffffffffe7fffffffffc",
  "fffffffffefff3fffffffffc",
  "fffffffffe7ff03ffffffffc",
  "fffffffffe7ff01ffffffffc",
  "ffffffffff3ff8c03ffffffc",
  "ffffffffff3fffe01ffffffc",
  "ffffffffff1ffff00ffffffc",
  "ffffffffff9ffff00ffff9fc",
  "ffffffffff9ffff005ffe1fc",
  "ffffffffff8fffe001ffe0fc",
  "ffffffffffc7ffe001ff80fc",
  "ffffffffffc7ffc001ff807c",
];

function setupRoute() {
  const route = document.querySelector("[data-route]");
  if (!route) return;
  const svg = route.querySelector("svg");
  const stops = Array.from(route.querySelectorAll("[data-lon]"));
  const at = (stop) => [((+stop.dataset.lon + 12) / 1.2) * 10, ((56 - stop.dataset.lat) / 0.92) * 10];
  const land = routeLand
    .map((row, y) =>
      Array.from(row, (hex, i) => [8, 4, 2, 1].map((bit, b) => (parseInt(hex, 16) & bit ? `M${(i * 4 + b) * 10} ${y * 10}h0` : "")).join("")).join("")
    )
    .join("");
  // Each leg bends through its own control point so that no two overlap.
  const bends = [[560, 20], [196, 208], [62, 140], [112, 104]];
  const legs = stops.slice(1).map((stop, i) => `M${at(stops[i]).join(" ")}Q${bends[i].join(" ")} ${at(stop).join(" ")}`);
  const labels = [[12, 5, "start"], [4, 21, "start"], [0, 22, "middle"], [-11, 4, "end"], [11, 5, "start"]];

  svg.innerHTML = `
    <path class="route-land" d="${land}"/>
    ${legs.map((d, i) => `<path class="route-leg${i === legs.length - 1 ? " is-planned" : ""}" d="${d}"/>`).join("")}
    ${stops
      .map((stop, i) => {
        const [x, y] = at(stop);
        const [dx, dy, anchor] = labels[i];
        return `<g class="route-pin${i === stops.length - 1 ? " is-planned" : ""}" transform="translate(${x} ${y})"><circle/><text data-dx="${dx}" data-dy="${dy}" text-anchor="${anchor}">${stop.dataset.name}</text></g>`;
      })
      .join("")}
    <g data-tip><circle class="route-halo"/><circle class="route-tip"/></g>`;

  const paths = Array.from(svg.querySelectorAll(".route-leg"));
  const lengths = paths.map((path) => path.getTotalLength());
  const pins = Array.from(svg.querySelectorAll(".route-pin"));
  const tip = svg.querySelector("[data-tip]");
  let queued = false;

  function update() {
    queued = false;
    const top = route.getBoundingClientRect().top;
    const view = window.innerHeight;
    const progress = prefersReducedMotion ? 1 : Math.min(1, Math.max(0, (view * 0.85 - top) / (view * 0.45)));
    const position = progress * paths.length;
    paths.forEach((path, i) => {
      const drawn = Math.min(1, Math.max(0, position - i)) * lengths[i];
      // The last leg has not happened yet, so it stays dotted.
      const dashes = path.classList.contains("is-planned") ? "3 6 ".repeat(Math.floor(drawn / 9)) + `${Math.min(3, drawn % 9)} ` : `${drawn} `;
      path.style.strokeDasharray = `${dashes}${lengths[i] + 9}`;
      path.style.visibility = drawn > 0 ? "visible" : "hidden";
    });
    const leg = Math.min(paths.length - 1, Math.floor(position));
    const point = paths[leg].getPointAtLength((position - leg) * lengths[leg]);
    tip.setAttribute("transform", `translate(${point.x} ${point.y})`);
    [pins, stops].forEach((items) => items.forEach((item, i) => item.classList.toggle("is-reached", position >= i - 0.01)));
  }

  function resize() {
    // Phones show Europe only; the line from Sylhet enters at the right.
    const [x, y, width, height] = window.innerWidth <= 720 ? [8, 44, 316, 178] : [-14, 30, 960, 340];
    svg.setAttribute("viewBox", `${x} ${y} ${width} ${height}`);
    const unit = width / Math.max(1, svg.clientWidth);
    svg.style.setProperty("--u", unit);
    svg.querySelectorAll("text").forEach((text) => {
      text.setAttribute("x", text.dataset.dx * unit);
      text.setAttribute("y", text.dataset.dy * unit);
    });
    update();
  }

  window.addEventListener("scroll", () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(update);
  }, { passive: true });
  new ResizeObserver(resize).observe(route);
  window.addEventListener("resize", update);
}

document.addEventListener("DOMContentLoaded", () => {
  setupProfileNetwork();
  setupRoute();
  const news = document.querySelectorAll(".news-list li");
  setupShowMore(document.querySelector("#news-more"), Array.from(news).slice(3), "Show older news");
});
