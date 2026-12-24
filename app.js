// Builds the board from window.PINS (in posts.js).
// Loads 12 pins at a time as you scroll, because Instagram embeds are heavy.

const BATCH = 12;
const board = document.getElementById("board");
const filters = document.getElementById("filters");
const sentinel = document.getElementById("sentinel");

let active = "All";   // current filter
let list = [];        // pins matching the filter
let shown = 0;        // how many of them are on screen

// One card's HTML
function card(pin) {
  if (pin.ig) {
    // Instagram's embed.js replaces this blockquote with the real post
    return `<div class="pin"><blockquote class="instagram-media" data-instgrm-permalink="${pin.ig}" data-instgrm-version="14">
      <a class="loading" href="${pin.ig}" target="_blank" rel="noopener">Loading post…</a></blockquote></div>`;
  }
  if (pin.yt) {
    // YouTube video: pin.yt is the video ID
    return `<div class="pin"><div class="yt"><iframe src="https://www.youtube-nocookie.com/embed/${pin.yt}" title="${pin.title || "YouTube video"}"
      loading="lazy" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div>${pin.title ? `<div class="cap">${pin.title}</div>` : ""}</div>`;
  }
  if (pin.imgs) {
    // Several photos in one post: swipe, or use the arrows
    return `<div class="pin"><div class="carousel">
      <div class="slides" tabindex="0" aria-label="${pin.title}, ${pin.imgs.length} photos">${pin.imgs.map((src, i) => `<img src="${src}" alt="${pin.title} (${i + 1} of ${pin.imgs.length})">`).join("")}</div>
      <button class="prev" aria-label="Previous photo" hidden>‹</button><button class="next" aria-label="Next photo">›</button>
      <div class="dots">${pin.imgs.map((_, i) => `<i class="${i ? "" : "on"}"></i>`).join("")}</div>
    </div><div class="cap">${pin.title}</div></div>`;
  }
  const title = pin.link ? `<a href="${pin.link}" target="_blank" rel="noopener">${pin.title}</a>` : pin.title;
  return `<div class="pin"><img src="${pin.img}" alt="${pin.title}" loading="lazy">
    <div class="cap">${title}</div></div>`;
}

// Add the next batch of cards
function more() {
  if (shown >= list.length) return;
  board.insertAdjacentHTML("beforeend", list.slice(shown, shown + BATCH).map(card).join(""));
  shown += BATCH;
  if (window.instgrm) window.instgrm.Embeds.process();
}

// A pin matches a tag if it has that tag, or a subfolder of it ("Design" matches "Design/Mechanical")
const has = (p, tag) => p.tags.some(t => t === tag || t.startsWith(tag + "/"));

// Show only pins with this tag
function show(tag) {
  active = tag;
  list = tag === "All" ? PINS : PINS.filter(p => has(p, tag));
  shown = 0;
  board.innerHTML = "";
  drawFilters();
  more();
}

// Filter buttons, built from every tag used in posts.js.
// Tags like "Design/Mechanical" become subfolders shown in a second row under Design.
function drawFilters() {
  const all = [...new Set(PINS.flatMap(p => p.tags))];
  const LAST = ["Project"];  // tabs pinned to the end
  const ORDER = ["Art", "Design", "Engineering", "Vibecode", "Wu-Wu"];  // tab order; any other tag comes after these
  const rank = t => ORDER.includes(t) ? ORDER.indexOf(t) : ORDER.length;
  const names = [...new Set(all.map(t => t.split("/")[0]))].sort((a, b) => rank(a) - rank(b));
  const top = ["All", ...names.filter(t => !LAST.includes(t)), ...LAST.filter(t => names.includes(t))];
  const parent = active.split("/")[0];
  const subs = all.filter(t => t.startsWith(parent + "/"));
  const btn = (tag, label, on) => `<button data-tag="${tag}" class="${on ? "on" : ""}">${label}</button>`;
  let html = `<div class="row">${top.map(t => btn(t, t, t === parent)).join("")}</div>`;
  if (subs.length) {
    html += `<div class="row sub">${btn(parent, "All " + parent, active === parent)}${subs.map(t => btn(t, t.split("/")[1], t === active)).join("")}</div>`;
  }
  filters.innerHTML = html;
  filters.querySelectorAll("button").forEach(b => b.onclick = () => show(b.dataset.tag));
}

// Carousel arrows
board.addEventListener("click", e => {
  const b = e.target.closest(".carousel button");
  if (!b) return;
  const s = b.parentElement.querySelector(".slides");
  s.scrollBy({ left: b.className === "next" ? s.clientWidth : -s.clientWidth, behavior: "smooth" });
});
// Keep the dots and arrows in step with the photo on screen (scroll doesn't bubble, so listen in capture)
board.addEventListener("scroll", e => {
  const s = e.target;
  if (!s.classList || !s.classList.contains("slides")) return;
  const i = Math.round(s.scrollLeft / s.clientWidth), c = s.parentElement;
  c.querySelectorAll(".dots i").forEach((d, n) => d.classList.toggle("on", n === i));
  c.querySelector(".prev").hidden = i === 0;
  c.querySelector(".next").hidden = i === s.children.length - 1;
}, true);

// Load more when you scroll near the bottom
new IntersectionObserver(e => { if (e[0].isIntersecting) more(); }, { rootMargin: "800px" }).observe(sentinel);

// embed.js loads async; process anything already on the page once it arrives
window.addEventListener("load", () => window.instgrm && window.instgrm.Embeds.process());

show("All");
