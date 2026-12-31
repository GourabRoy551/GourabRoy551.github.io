// Loaded only on loopback. File reads, previews and saved albums stay in this browser.
const photoType = /\.(?:jpe?g|png|webp|avif)$/i;
const storyPath = /(?:^|\/)(?:stories|highlights|story_highlights|archived_stories)\//i;
const excluded = /(?:^|\/)(?:\.{1,2}|__MACOSX|messages|direct_messages|inbox|chats|contacts|profile_photos|profile_pictures|private_messages)\//i;
const imageLimit = 32 * 1024 * 1024;
const zipHint = "Couldn’t open this ZIP. Unzip it first, then choose the photo folder.";
const acceptable = path => photoType.test(path) && !excluded.test(path) && !/(^|\/)\./.test(path);

// Read the central directory first. Only inflate images on the review screen,
// never extract an archive to disk or interpret its HTML, JSON or scripts.
async function zipPhotos(file) {
  const view = async (start, size) => new DataView(await file.slice(start, start + size).arrayBuffer());
  const tail = await view(Math.max(0, file.size - 65557), 65557);
  let end = tail.byteLength - 22;
  while (end >= 0 && (tail.getUint32(end, true) !== 0x06054b50 ||
    end + 22 + tail.getUint16(end + 20, true) !== tail.byteLength)) end--;
  if (end < 0 || tail.getUint32(end + 4, true)) throw Error(zipHint);
  const count = tail.getUint16(end + 10, true);
  const size = tail.getUint32(end + 12, true);
  const offset = tail.getUint32(end + 16, true);
  if (count === 65535 || size > imageLimit || offset + size > file.size) throw Error(zipHint);
  const directory = await view(offset, size);
  const text = new TextDecoder();
  const items = [];
  let at = 0;
  for (let i = 0; i < count; i++) {
    if (at + 46 > size || directory.getUint32(at, true) !== 0x02014b50) throw Error(zipHint);
    const flags = directory.getUint16(at + 8, true);
    const method = directory.getUint16(at + 10, true);
    const packed = directory.getUint32(at + 20, true);
    const raw = directory.getUint32(at + 24, true);
    const length = directory.getUint16(at + 28, true);
    const header = directory.getUint32(at + 42, true);
    const start = at + 46;
    at = start + length + directory.getUint16(at + 30, true) + directory.getUint16(at + 32, true);
    if (at > size) throw Error(zipHint);
    const path = text.decode(new Uint8Array(directory.buffer, start, length)).replaceAll("\\", "/");
    if (!acceptable(path)) continue;
    if (flags & 1 || ![0, 8].includes(method) || header === 0xffffffff) throw Error(zipHint);
    items.push({ path, async read() {
      if (!raw || raw > imageLimit || packed > imageLimit) throw Error("Image too large");
      const local = await view(header, 30);
      if (local.getUint32(0, true) !== 0x04034b50) throw Error(zipHint);
      const data = header + 30 + local.getUint16(26, true) + local.getUint16(28, true);
      if (data + packed > offset) throw Error(zipHint);
      const bytes = file.slice(data, data + packed);
      if (method === 0 && packed === raw) return bytes;
      const reader = bytes.stream().pipeThrough(new DecompressionStream("deflate-raw")).getReader();
      const parts = [];
      let total = 0;
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        total += value.byteLength;
        if (total > raw) { await reader.cancel(); throw Error(zipHint); }
        parts.push(value);
      }
      if (total !== raw) throw Error(zipHint);
      return new Blob(parts);
    } });
  }
  return items;
}

async function sources(files, zip) {
  let list = zip ? await zipPhotos(files[0]) : files.map(file => ({
    path: file.webkitRelativePath || file.name, read: () => file
  })).filter(item => acceptable(item.path));
  if (list.some(item => storyPath.test(item.path))) {
    list = list.filter(item => storyPath.test(item.path));
  } else if (list.some(item => /(?:^|\/)(?:your_instagram_activity|personal_information|media\/(?:posts|reels))\//i.test(item.path))) {
    throw Error("No story photos found. Choose a folder of photos or screenshots.");
  }
  if (!list.length) throw Error("Choose a folder or files containing JPEG, PNG, WebP or AVIF photos.");
  return list.sort((a, b) => a.path.localeCompare(b.path, undefined, { numeric: true }));
}

// Keep a resized display copy without the original file name or EXIF location.
async function displayCopy(file) {
  if (!file.size || file.size > imageLimit) throw Error("Image too large");
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 2048 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const ctx = canvas.getContext("2d");
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const copy = await new Promise(resolve => canvas.toBlob(resolve, "image/webp", .9));
  if (!copy) throw Error("Couldn’t prepare this photo.");
  return copy;
}

async function openLibrary() {
  const db = await new Promise((resolve, reject) => {
    const req = indexedDB.open("portfolio-photo-journal", 1);
    req.onupgradeneeded = () => req.result.createObjectStore("albums", { keyPath: "id", autoIncrement: true });
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  return (method, value) => new Promise((resolve, reject) => {
    const tx = db.transaction("albums", method === "getAll" ? "readonly" : "readwrite");
    const store = tx.objectStore("albums");
    const req = method === "getAll" ? store.getAll() : store[method](value);
    tx.oncomplete = () => resolve(req.result);
    tx.onabort = () => reject(tx.error);
  });
}

export async function setupAlbums(tools, refresh) {
  const library = await openLibrary();
  let albums = (await library("getAll")).reverse();
  if (albums.length) refresh(albums);
  const dialog = document.createElement("dialog");
  dialog.id = "album-editor";
  dialog.translate = false;
  dialog.className = "notranslate";
  dialog.setAttribute("aria-labelledby", "editor-title");
  dialog.innerHTML = `
    <div class="editor-top"><h2 id="editor-title">Add album</h2>
      <button type="button" class="icon-button" data-dismiss aria-label="Close album editor">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M6 18 18 6"/></svg>
      </button>
    </div>
    <p class="editor-hint">Local albums stay in this browser on this device. Clearing site data removes them.</p>
    <div class="editor-list" hidden></div>
    <form autocomplete="off">
      <div class="editor-fields">
        <label>Album name<input name="title" type="text" maxlength="64" required placeholder="e.g. Summer in France"></label>
        <label>Place or date <small>(optional)</small><input name="note" type="text" maxlength="72" placeholder="Bordeaux · June 2026"></label>
      </div>
      <div class="editor-sources">
        <button type="button" class="btn btn-ghost btn-sm" data-pick="photos">Choose photos</button>
        <button type="button" class="btn btn-ghost btn-sm" data-pick="folder">Choose folder</button>
        <button type="button" class="btn btn-ghost btn-sm" data-pick="zip">Open ZIP</button>
      </div>
      <input type="file" name="photos" hidden multiple accept="image/jpeg,image/png,image/webp,image/avif">
      <input type="file" name="folder" hidden webkitdirectory multiple>
      <input type="file" name="zip" hidden accept=".zip,application/zip">
      <p class="editor-hint">Choose photos or screenshots for one Highlight. You can also open a saved ZIP and select the story photos you want.</p>
      <label class="editor-folders" hidden>Photo folder<select name="group"></select></label>
      <div class="editor-selection" hidden>
        <span data-count-selected></span>
        <button type="button" class="link" data-select>Clear selection</button>
      </div>
      <div class="editor-grid"></div>
      <button type="button" class="link" data-more hidden>Show more photos</button>
      <p class="editor-message" role="status"></p>
      <div class="editor-bottom">
        <button type="button" class="link" data-dismiss>Cancel</button>
        <button type="submit" class="btn btn-primary btn-sm" disabled>Save album</button>
      </div>
    </form>`;
  document.body.append(dialog);
  const find = selector => dialog.querySelector(selector);
  const form = find("form");
  const fields = form.elements;
  const title = fields.namedItem("title");
  const group = fields.namedItem("group");
  const grid = find(".editor-grid");
  const list = find(".editor-list");
  const message = find(".editor-message");
  const save = find('[type="submit"]');
  const more = find("[data-more]");
  const select = find("[data-select]");
  const add = tools.querySelector("[data-life-import]");
  const manage = tools.querySelector("[data-life-manage]");
  let pending = [], queue = [], entries = [];
  let editing, cover, busy = false, batch = 0, skipped = 0;
  const folder = item => item.path.split("/").slice(0, -1).join("/");
  const selected = () => pending.filter(p => p.box.checked);

  function update() {
    const chosen = selected();
    if (!chosen.includes(cover)) cover = chosen[0];
    for (const p of pending) {
      p.pin.textContent = p === cover ? "Cover" : "Set cover";
      p.pin.setAttribute("aria-pressed", String(p === cover));
    }
    find(".editor-selection").hidden = !pending.length;
    find("[data-count-selected]").textContent = `${chosen.length} of ${pending.length} selected`;
    select.textContent = chosen.length ? "Clear selection" : "Select all";
    more.hidden = !queue.length;
    more.textContent = `Show more photos (${queue.length} left)`;
    for (const b of dialog.querySelectorAll("[data-pick], [data-more], [data-select], select")) b.disabled = busy;
    save.disabled = busy || !chosen.length || !title.value.trim();
  }

  function clearPreviews() {
    batch++;
    for (const p of pending) URL.revokeObjectURL(p.url);
    grid.replaceChildren();
    pending = [];
    queue = [];
    skipped = 0;
    cover = null;
    busy = false;
    message.textContent = "";
  }

  function appendPreview(photo) {
    const item = document.createElement("div");
    item.innerHTML = `<label><img alt=""><input type="checkbox" checked></label>
      <button type="button" class="link"></button>`;
    const url = URL.createObjectURL(photo.blob);
    const box = item.querySelector("input");
    const pin = item.querySelector("button");
    const p = { photo, url, box, pin };
    box.setAttribute("aria-label", `Include photo ${pending.length + 1}`);
    box.onchange = update;
    pin.onclick = () => { box.checked = true; cover = p; update(); };
    item.querySelector("img").src = url;
    pending.push(p);
    grid.append(item);
  }

  async function loadBatch() {
    const token = ++batch;
    busy = true;
    update();
    const chunk = queue.splice(0, 24);
    for (const source of chunk) {
      message.textContent = "Preparing photo previews…";
      try {
        const blob = await displayCopy(await source.read());
        if (token !== batch) return;
        appendPreview({ blob, caption: "" });
      } catch {
        if (token !== batch) return;
        skipped++;
      }
    }
    busy = false;
    message.textContent = skipped ? `Skipped ${skipped} unreadable or oversized photo(s). Use images under 32 MB. For ZIP issues, try the unzipped folder.` : "";
    update();
  }

  function suggestName(name) {
    if (!title.value.trim() && name && !/^(?:stories|media|highlights|[0-9]+)$/i.test(name)) {
      title.value = name.replace(/[_-]+/g, " ").slice(0, title.maxLength);
    }
  }

  group.addEventListener("change", () => {
    if (!group.value) return;
    const path = group.value === "/" ? "" : group.value;
    suggestName(path.split("/").pop());
    queue = entries.filter(item => folder(item) === path).concat(queue);
    group.selectedOptions[0].disabled = true;
    group.selectedIndex = 0;
    loadBatch();
  });

  async function pick(input) {
    const files = Array.from(input.files);
    if (!files.length) return;
    input.value = "";
    const token = ++batch;
    busy = true;
    update();
    message.textContent = "Reading your selection…";
    try {
      const photos = await sources(files, input.name === "zip");
      if (token !== batch) return;
      entries = photos;
      const folders = [...new Set(entries.map(folder))];
      find(".editor-folders").hidden = folders.length < 2;
      if (folders.length > 1) {
        group.replaceChildren(new Option("Choose a folder to add…", ""));
        for (const path of folders) group.add(new Option(path || "Top level", path || "/"));
        message.textContent = "Choose a folder to preview its photos.";
        busy = false;
        update();
      } else {
        suggestName(folders[0].split("/").pop());
        queue = entries.concat(queue);
        await loadBatch();
      }
    } catch (error) {
      if (token !== batch) return;
      message.textContent = error.message || zipHint;
      busy = false;
      update();
    }
  }

  function showEditor(album) {
    clearPreviews();
    form.reset();
    editing = album;
    entries = [];
    list.hidden = true;
    form.hidden = false;
    find(".editor-folders").hidden = true;
    find("#editor-title").textContent = album ? "Edit album" : "Add album";
    if (album) {
      title.value = album.title;
      fields.note.value = album.note;
      album.photos.forEach(appendPreview);
    }
    update();
    if (!dialog.open) dialog.showModal();
    document.body.classList.add("modal-open");
    title.focus();
    dialog.scrollTop = 0;
  }

  async function commit(method, value) {
    const id = await library(method, value);
    albums = (await library("getAll")).reverse();
    if (method === "put") dialog.close();
    refresh(albums, method === "put" ? id : null);
  }

  function showList() {
    list.replaceChildren();
    list.hidden = false;
    form.hidden = true;
    find("#editor-title").textContent = "Manage local albums";
    for (const album of albums) {
      const row = document.createElement("div");
      row.innerHTML = `<strong></strong><button class="link" type="button" data-edit>Edit</button>
        <button class="link" type="button" data-remove>Remove</button>`;
      row.querySelector("strong").textContent = album.title;
      row.querySelector("[data-edit]").onclick = () => showEditor(album);
      row.querySelector("[data-remove]").onclick = async () => {
        if (!confirm(`Remove “${album.title}” from this browser? Your original files will stay as they are.`)) return;
        try {
          await commit("delete", album.id);
          if (!albums.length) { dialog.close(); add.focus(); }
          else showList();
        } catch { row.querySelector("[data-remove]").textContent = "Retry removal"; }
      };
      list.append(row);
    }
    if (!dialog.open) dialog.showModal();
    document.body.classList.add("modal-open");
  }

  form.onsubmit = async event => {
    event.preventDefault();
    if (save.disabled) return;
    const photos = [cover, ...selected().filter(p => p !== cover)].map(p => p.photo);
    const record = { title: title.value.trim(), note: fields.note.value.trim(), photos };
    if (editing) record.id = editing.id;
    busy = true;
    update();
    message.textContent = "Saving in this browser…";
    try {
      await commit("put", record);
    } catch {
      busy = false;
      update();
      message.textContent = "Couldn’t save this album. Check free browser storage or select fewer photos.";
    }
  };

  title.oninput = update;
  select.onclick = () => {
    const checked = !selected().length;
    pending.forEach(p => p.box.checked = checked);
    update();
  };
  more.onclick = loadBatch;
  for (const button of dialog.querySelectorAll("[data-pick]")) {
    const input = fields.namedItem(button.dataset.pick);
    button.onclick = () => input.click();
    input.onchange = () => pick(input);
  }
  dialog.querySelectorAll("[data-dismiss]").forEach(b => b.onclick = () => dialog.close());
  dialog.onclose = () => {
    clearPreviews();
    entries = [];
    editing = null;
    group.replaceChildren();
    form.reset();
    list.replaceChildren();
    document.body.classList.remove("modal-open");
  };
  add.onclick = () => showEditor();
  manage.onclick = showList;
  tools.hidden = false;
}
