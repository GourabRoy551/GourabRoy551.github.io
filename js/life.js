// Static portfolio albums reuse the photos from the two published posts.
// A separate, browser-only collection is available on loopback previews.
(() => {
  const section = document.querySelector("#life");
  if (!section) return;
  const shelf = section.querySelector("#album-shelf");
  const modal = document.querySelector("#photo-modal");
  const stage = modal.querySelector(".photo-stage");
  const mainImage = modal.querySelector("#photo-image");
  const strip = modal.querySelector(".photo-strip");
  const local = ["127.0.0.1", "localhost", "[::1]"].includes(location.hostname);
  const localAlbums = [];
  const bordeaux = (id, caption) => ({ src: `Blog/IPCV%20Days%20France/${id}.jpeg`, caption });
  const sylhet = (id, caption) => ({ src: `Blog/Seminar_SEC/${id}.jpeg`, caption });
  const portfolio = [
    {
      title: "Bordeaux in the rain", note: "France · June 2026",
      photos: [
        bordeaux(5, "Porte Cailhau, the old city gate in Bordeaux."),
        bordeaux(6, "An evening walk through the rain in Bordeaux."),
      ]
    },
    {
      title: "IPCVAI Days", note: "Bordeaux · June 2026",
      photos: [
        bordeaux(3, "Students, alumni and faculty at the first IPCVAI Days at LaBRI."),
        bordeaux(2, "My badge on day one, with Bangladesh and the 2025–2027 cohort."),
        bordeaux(1, "Fabien Baldacci opening IPCVAI Days at LaBRI."),
      ]
    },
    {
      title: "Back at SEC", note: "Sylhet · July 2026",
      photos: [
        sylhet(2, "Talking about Erasmus Mundus applications at Sylhet Engineering College."),
        sylhet(6, "The seminar poster outside the room."),
        sylhet(3, "A full classroom at Sylhet Engineering College."),
        sylhet(1, "Discussing how to write a motivation letter."),
        sylhet(5, "A wider view of the classroom during the talk."),
        sylhet(4, "Students and faculty at the session in Sylhet."),
      ]
    }
  ];
  let current;
  let index = 0;
  let start;
  const caption = photo => photo.caption || `${current.title}, photo ${index + 1}`;

  function display(i) {
    if (!current) return;
    const total = current.photos.length;
    index = (i + total) % total;
    const photo = current.photos[index];
    mainImage.alt = caption(photo);
    mainImage.src = photo.src;
    modal.querySelector("#photo-caption").textContent = photo.caption || "";
    modal.querySelector("#photo-counter").textContent = [current.note, `${index + 1} / ${total}`].filter(Boolean).join("  ·  ");
    const active = strip.children[index];
    strip.querySelector("[aria-current]")?.removeAttribute("aria-current");
    active.setAttribute("aria-current", "true");
    strip.scrollLeft = active.offsetLeft - (strip.clientWidth - active.offsetWidth) / 2;
  }

  function showAlbum(album, trigger) {
    current = album;
    modal.classList.toggle("notranslate", album.id != null);
    modal.translate = album.id == null;
    modal.querySelector("#album-name").textContent = album.title;
    strip.replaceChildren();
    strip.hidden = album.photos.length < 2;
    modal.querySelectorAll("[data-photo-step]").forEach(b => b.hidden = strip.hidden);
    album.photos.forEach((photo, i) => {
      const button = document.createElement("button");
      button.type = "button";
      button.setAttribute("aria-label", `Photo ${i + 1}${photo.caption ? ", " + photo.caption : ""}`);
      const thumb = new Image();
      thumb.loading = "lazy";
      thumb.alt = "";
      thumb.src = photo.src;
      button.append(thumb);
      button.addEventListener("click", () => display(i));
      strip.append(button);
    });
    openModal(modal, trigger);
    display(0);
  }

  function render() {
    shelf.replaceChildren();
    for (const album of [...localAlbums, ...portfolio]) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "album-cover";
      if (album.id != null) {
        button.classList.add("notranslate");
        button.translate = false;
        button.dataset.localAlbum = album.id;
      }
      button.setAttribute("aria-haspopup", "dialog");
      const total = album.photos.length;
      const count = `${total} photo${total === 1 ? "" : "s"}`;
      button.setAttribute("aria-label", `Open ${album.title}, ${count}`);
      button.innerHTML = `<span class="album-print"><img loading="lazy" decoding="async" alt="" />
        <span class="album-count"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
          <rect x="6" y="3" width="11" height="11" rx="1.6"/><path d="M3 6v10a1 1 0 0 0 1 1h10"/></svg>${total}</span></span>
        <span class="album-line"><span class="album-title"></span><span class="album-arrow" aria-hidden="true">↗</span></span>
        <span class="album-note"></span>`;
      button.querySelector("img").src = album.photos[0].src;
      button.querySelector(".album-title").textContent = album.title;
      button.querySelector(".album-note").textContent = album.note || count;
      button.addEventListener("click", () => showAlbum(album, button));
      shelf.append(button);
    }
    section.querySelector("[data-life-manage]").hidden = !localAlbums.length;
  }

  modal.querySelectorAll("[data-photo-step]").forEach(button => {
    button.addEventListener("click", () => display(index + Number(button.dataset.photoStep)));
  });
  modal.addEventListener("keydown", event => {
    if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
      event.preventDefault();
      display(index + (event.key === "ArrowRight" ? 1 : -1));
      if (strip.contains(document.activeElement)) strip.children[index].focus({ preventScroll: true });
    }
  });
  stage.addEventListener("touchstart", event => {
    start = event.touches.length === 1 ? event.touches[0] : null;
  }, { passive: true });
  stage.addEventListener("touchend", event => {
    if (!start) return;
    const end = event.changedTouches[0];
    const x = end.clientX - start.clientX;
    if (Math.abs(x) > 46 && Math.abs(x) > Math.abs(end.clientY - start.clientY) * 1.5) {
      display(index + (x < 0 ? 1 : -1));
    }
    start = null;
  });
  stage.addEventListener("touchcancel", () => { start = null; });
  modal.addEventListener("modal:close", () => {
    current = null;
    start = null;
    mainImage.removeAttribute("src");
    mainImage.alt = "";
    strip.replaceChildren();
    for (const id of ["#album-name", "#photo-counter", "#photo-caption"]) modal.querySelector(id).textContent = "";
  });
  render();

  if (!local) return;
  const tools = section.querySelector(".album-tools");
  function refresh(records, savedId) {
    for (const album of localAlbums) for (const photo of album.photos) URL.revokeObjectURL(photo.src);
    localAlbums.length = 0;
    for (const a of records) {
      localAlbums.push({ ...a, photos: a.photos.map(photo => ({
        src: URL.createObjectURL(photo.blob), caption: photo.caption
      })) });
    }
    render();
    if (savedId != null) {
      const saved = shelf.querySelector(`[data-local-album="${savedId}"]`);
      saved?.focus({ preventScroll: true });
      saved?.scrollIntoView({ block: "nearest" });
    }
  }

  import("./life-import.js?v=1").then(({ setupAlbums }) => setupAlbums(tools, refresh))
    .catch(() => {
      tools.hidden = false;
      tools.textContent = "Local albums are unavailable. Enable storage for this site and reload.";
    });
})();
