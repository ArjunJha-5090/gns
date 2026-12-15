/* ============================================================
   SALON DETAILS — fill these in (they were not in the sheet)
   ============================================================ */
const SALON = {
  whatsapp: "",            // digits with country code, e.g. "919876543210"
  phoneDisplay: "",        // e.g. "+91 98765 43210"
  address: "",             // e.g. "Shop 4, …, City"
  mapsUrl: "",             // Google Maps link (optional)
  hours: "",               // e.g. "Tue–Sun · 10 am – 8 pm"
  instagram: "",           // handle without @
};

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const inr = n => "₹" + n.toLocaleString("en-IN");
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- contact details ---------- */
(function contact() {
  const p = $("[data-phone]"), a = $("[data-address]"), h = $("[data-hours]"), i = $("[data-insta]");
  if (SALON.phoneDisplay) { p.textContent = SALON.phoneDisplay; p.href = "tel:" + SALON.phoneDisplay.replace(/\s/g, ""); }
  else p.closest("li").hidden = true;
  if (SALON.address) {
    if (SALON.mapsUrl) a.innerHTML = `<a href="${SALON.mapsUrl}" target="_blank" rel="noopener">${SALON.address}</a>`;
    else a.textContent = SALON.address;
  } else a.closest("li").hidden = true;
  if (SALON.hours) h.textContent = SALON.hours; else h.closest("li").hidden = true;
  if (SALON.instagram) { i.textContent = "@" + SALON.instagram; i.href = "https://instagram.com/" + SALON.instagram; }
  else i.closest("li").hidden = true;
  const cl = $("#contact"); if (![...cl.children].some(li => !li.hidden)) cl.hidden = true;
  $("#yr").textContent = new Date().getFullYear();
})();

/* ---------- images: show photo if the file exists, else keep the styled placeholder ---------- */
$$("[style*='--img']").forEach(el => {
  const m = el.getAttribute("style").match(/url\('([^']+)'\)/);
  if (!m) return;
  const target = el.classList.contains("svc") ? $(".svc-img", el) : el;
  if (el.classList.contains("svc")) target.style.setProperty("--img", `url('${m[1]}')`);
  const img = new Image();
  img.onload = () => target.setAttribute("data-loaded", "");
  img.onerror = () => target.style.setProperty("--img", "none");
  img.src = m[1];
});

/* ---------- hero: flowing gold strands + sparkles ---------- */
(function strands() {
  const g = $("#strandGroup"), ns = "http://www.w3.org/2000/svg";
  const N = innerWidth < 640 ? 18 : 34;
  for (let k = 0; k < N; k++) {
    const t = k / N, x0 = 380 + t * 520 - 120, y0 = -40;
    const c1x = x0 - 160 + Math.sin(k) * 90, c1y = 260 + t * 60;
    const c2x = x0 + 120 + Math.cos(k * 1.7) * 110, c2y = 560 - t * 40;
    const x3 = x0 - 60 + Math.sin(k * 2.3) * 140, y3 = 960;
    const p = document.createElementNS(ns, "path");
    p.setAttribute("d", `M${x0},${y0} C${c1x},${c1y} ${c2x},${c2y} ${x3},${y3}`);
    p.setAttribute("stroke-width", (0.4 + Math.random() * 1.3).toFixed(2));
    p.setAttribute("opacity", (0.25 + Math.random() * 0.6).toFixed(2));
    g.appendChild(p);
    const len = Math.ceil(p.getTotalLength());
    p.style.setProperty("--len", len);
    p.style.animationDelay = `${(k * 0.05).toFixed(2)}s, ${(-Math.random() * 9).toFixed(2)}s`;
  }
  const s = $(".sparkles");
  for (let k = 0; k < 28; k++) {
    const i = document.createElement("i");
    i.style.left = Math.random() * 100 + "%";
    i.style.top = Math.random() * 100 + "%";
    i.style.setProperty("--d", (3 + Math.random() * 5).toFixed(1) + "s");
    i.style.animationDelay = (-Math.random() * 6).toFixed(1) + "s";
    s.appendChild(i);
  }
})();

/* ---------- hero carousel ---------- */
(function carousel() {
  const slides = $$(".slide"), dots = $(".dots");
  let cur = 0, timer;
  slides.forEach((_, i) => {
    const b = document.createElement("button");
    b.setAttribute("role", "tab");
    b.setAttribute("aria-label", `Slide ${i + 1}`);
    b.onclick = () => { go(i); restart(); };
    dots.appendChild(b);
  });
  function go(i) {
    cur = (i + slides.length) % slides.length;
    slides.forEach((s, k) => { s.classList.toggle("is-active", k === cur); s.setAttribute("aria-hidden", k !== cur); });
    $$("button", dots).forEach((b, k) => b.setAttribute("aria-selected", k === cur));
  }
  function restart() { clearInterval(timer); if (!reduce) timer = setInterval(() => go(cur + 1), 7000); }
  $(".prev").onclick = () => { go(cur - 1); restart(); };
  $(".next").onclick = () => { go(cur + 1); restart(); };
  let x0 = null;
  const hero = $(".hero");
  hero.addEventListener("touchstart", e => x0 = e.touches[0].clientX, { passive: true });
  hero.addEventListener("touchend", e => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 50) { go(cur + (dx < 0 ? 1 : -1)); restart(); }
    x0 = null;
  });
  go(0); restart();
})();

/* ---------- nav ---------- */
(function nav() {
  const burger = $("#burger"), links = $("#links");
  burger.onclick = () => {
    const open = links.classList.toggle("open");
    burger.setAttribute("aria-expanded", open);
  };
  $$("a", links).forEach(a => a.addEventListener("click", () => {
    links.classList.remove("open"); burger.setAttribute("aria-expanded", false);
  }));
  const ids = ["services", "signature", "menu", "packages", "book"];
  const map = { book: "contact" };
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const id = map[e.target.id] || e.target.id;
    $$("a", links).forEach(a => a.classList.toggle("active", a.getAttribute("href") === "#" + id));
  }), { rootMargin: "-45% 0px -50% 0px" });
  ids.forEach(id => io.observe(document.getElementById(id)));
  const fb = $(".float-book"), book = $("#book");
  let nearBook = false;
  const upd = () => fb.classList.toggle("hide", nearBook || scrollY < innerHeight * 0.8);
  new IntersectionObserver(([e]) => { nearBook = e.isIntersecting; upd(); }).observe(book);
  addEventListener("scroll", upd, { passive: true }); upd();
})();

/* ---------- price menu ---------- */
const MENU = window.MENU || [];
const services = MENU.filter(c => c.cat !== "Packages");
const packages = MENU.find(c => c.cat === "Packages");
const tabNames = { Hair: "Hair", Skin: "Skin", Nail: "Nails", Massage: "Massage" };

(function menu() {
  const tabs = $("#tabs"), body = $("#menuBody"), search = $("#search");
  let active = services[0].cat;

  services.forEach(c => {
    const b = document.createElement("button");
    b.textContent = tabNames[c.cat] || c.cat;
    b.setAttribute("role", "tab");
    b.dataset.cat = c.cat;
    b.onclick = () => { active = c.cat; search.value = ""; render(); };
    tabs.appendChild(b);
  });

  const esc = s => s.replace(/[&<>"]/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch]));
  const hl = (s, q) => {
    const e = esc(s);
    if (!q) return e;
    const re = new RegExp("(" + q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ")", "ig");
    return e.replace(re, "<mark>$1</mark>");
  };

  function groupHTML(g, q, catLabel) {
    const plain = g.items.filter(i => !i.variants), vars = g.items.filter(i => i.variants);
    let h = `<div class="mgroup"><h3>${esc(g.name)}${catLabel ? `<small>${catLabel}</small>` : ""}</h3>`;
    plain.forEach(i => h += `<div class="mi"><span>${hl(i.name, q)}</span><span class="dots-l"></span><b>${inr(i.price)}</b></div>`);
    if (vars.length) {
      const cols = [...new Set(vars.flatMap(i => i.variants.map(v => v[0])))];
      h += `<table class="vtable"><thead><tr><th></th>${cols.map(c => `<th>${esc(c)}</th>`).join("")}</tr></thead><tbody>`;
      vars.forEach(i => {
        h += `<tr><td>${hl(i.name, q)}</td>` + cols.map(c => {
          const v = i.variants.find(x => x[0] === c);
          return v ? `<td>${inr(v[1])}</td>` : `<td class="na">—</td>`;
        }).join("") + "</tr>";
      });
      h += "</tbody></table>";
    }
    return h + "</div>";
  }

  function render() {
    const q = search.value.trim().toLowerCase();
    $$("button", tabs).forEach(b => b.setAttribute("aria-selected", !q && b.dataset.cat === active));
    let html = "";
    if (q) {
      services.forEach(c => c.groups.forEach(g => {
        const groupHit = g.name.toLowerCase().includes(q);
        const items = g.items.filter(i => groupHit || i.name.toLowerCase().includes(q) ||
          (i.variants || []).some(v => v[0].toLowerCase().includes(q)));
        if (items.length) html += groupHTML({ ...g, items }, q, tabNames[c.cat]);
      }));
      if (!html) html = `<p class="empty">No services match “${esc(search.value)}”. Try another word, or ask us on WhatsApp.</p>`;
    } else {
      services.find(c => c.cat === active).groups.forEach(g => html += groupHTML(g));
    }
    body.innerHTML = html;
  }
  search.addEventListener("input", render);

  $$("[data-open-tab]").forEach(a => a.addEventListener("click", () => {
    active = a.dataset.openTab; search.value = ""; render();
  }));
  render();
})();

/* ---------- packages ---------- */
(function pkgs() {
  if (!packages) return;
  const grid = $("#pkgGrid");
  const items = packages.groups.map(g => ({ tag: g.name, ...g.items[0] }))
    .sort((a, b) => /bridal signature/i.test(b.name) - /bridal signature/i.test(a.name));
  items.forEach(p => {
    const feature = /bridal signature/i.test(p.name);
    const inc = (p.includes || "").replace(/\.$/, "").split(/;\s*/).filter(Boolean);
    const el = document.createElement("article");
    el.className = "pkg reveal" + (feature ? " feature" : "");
    el.innerHTML = `<span class="tag">${feature ? "Signature · " : ""}${p.tag}</span>
      <h3>${p.name}</h3><span class="price">${inr(p.price)}</span>
      <ul>${inc.map(x => `<li>${x.charAt(0).toUpperCase() + x.slice(1)}</li>`).join("")}</ul>
      <a class="btn ${feature ? "btn-gold" : "btn-ghost"} btn-sm" href="#book" data-pick="${p.name}">Book this package</a>`;
    grid.appendChild(el);
  });
})();

/* ---------- booking ---------- */
(function booking() {
  const sel = $("#bookService"), form = $("#bookForm");
  const add = (label, opts) => {
    const og = document.createElement("optgroup"); og.label = label;
    opts.forEach(o => { const op = document.createElement("option"); op.textContent = o; og.appendChild(op); });
    sel.appendChild(og);
  };
  add("Not sure yet", ["Consultation — help me choose"]);
  services.forEach(c => add(tabNames[c.cat] || c.cat, c.groups.map(g => g.name)));
  if (packages) add("Packages", packages.groups.map(g => g.items[0].name));

  const pick = name => { const o = $$("option", sel).find(o => o.textContent === name); if (o) sel.value = o.value; };
  document.addEventListener("click", e => {
    const a = e.target.closest("[data-pick]"); if (a) pick(a.dataset.pick);
  });
  $("#qbGo").addEventListener("click", () => {
    const map = { "Haircut & Styling": "Haircuts", "Hair Colour": "Hair Colour & Highlights", "Keratin / Smoothening": "Keratin & Smoothening", "Hair Spa": "Hair Spa" };
    pick(map[$("#qbService").value]);
    const d = new Date(); const day = $("#qbDay").value;
    if (day === "Tomorrow") d.setDate(d.getDate() + 1);
    if (day === "This weekend") d.setDate(d.getDate() + ((6 - d.getDay() + 7) % 7));
    form.date.value = d.toISOString().slice(0, 10);
  });
  form.date.min = new Date().toISOString().slice(0, 10);

  form.addEventListener("submit", e => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(form));
    const date = f.date ? new Date(f.date + "T00:00").toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" }) : "";
    const msg = `Hello Essentials Salon! I'd like to book an appointment.\n\nName: ${f.name}\nPhone: ${f.phone}\nService: ${f.service}\nWhen: ${date}, ${f.time}` + (f.note ? `\nNote: ${f.note}` : "");
    const url = SALON.whatsapp ? `https://wa.me/${SALON.whatsapp}?text=${encodeURIComponent(msg)}`
                               : `https://wa.me/?text=${encodeURIComponent(msg)}`;
    window.open(url, "_blank", "noopener");
  });
})();

/* ---------- scroll reveal ---------- */
(function reveal() {
  $$(".svc, .mgroup, .section-title, .sig-art, .sig-list, .book-form").forEach(el => el.classList.add("reveal"));
  if (reduce || !("IntersectionObserver" in window)) { $$(".reveal").forEach(el => el.classList.add("in")); return; }
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
  }), { rootMargin: "0px 0px -8% 0px" });
  const watch = () => $$(".reveal:not(.in)").forEach(el => io.observe(el));
  watch();
  new MutationObserver(watch).observe($("#menuBody"), { childList: true });
})();
