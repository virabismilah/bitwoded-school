// Public front page
$("burger").onclick = () => { const o = $("nav").classList.toggle("open"); $("burger").setAttribute("aria-expanded", o); };
$("nav").onclick = () => $("nav").classList.remove("open");
const chip = (g, x) => `<span class="chip ${x?"exam":""}">${g} · Sections ${CFG.sections.join(", ")}${x?' <span class="badge">Ministry exam</span>':""}</span>`;
$("kgChips").innerHTML = CFG.kg.map(g => chip(g)).join("");
$("prChips").innerHTML = CFG.grades.map(n => chip(gradeName(n), isExam(gradeName(n)))).join("");

// ----- Guest: news -----
async function loadNews(){
  try {
    const list = await db.news();
    $("newsList").innerHTML = list.length ? list.map(n => `<article><h3>${esc(n.title)}</h3><time>${fmt(n.created_at)}</time><p>${esc(n.body)}</p></article>`).join("") : "<p>No announcements yet. Check back soon.</p>";
  } catch(e){ $("newsList").textContent = "News could not be loaded. Please refresh the page."; }
}

// ----- Gallery and video (shown only when filled in) -----
(function(){
  const g = CFG.gallery || [];
  if (!g.length && !CFG.youtubeId && !CFG.videoFile) return;
  $("gallery").classList.remove("hidden"); $("navGal").classList.remove("hidden");
  $("media").innerHTML = CFG.youtubeId ? `<iframe class="vid" src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(CFG.youtubeId)}" title="School video" allowfullscreen loading="lazy"></iframe>`
    : CFG.videoFile ? `<video class="vid" controls preload="metadata" src="${esc(CFG.videoFile)}"></video>` : "";
  $("gal").innerHTML = g.map((x,i) => `<button type="button" data-i="${i}"><img loading="lazy" src="${esc(x.src)}" alt="${esc(x.caption || "School photo")}"></button>`).join("");
  $("gal").onclick = e => { const b = e.target.closest("button"); if (!b) return; const x = g[b.dataset.i]; $("lbImg").src = x.src; $("lbImg").alt = x.caption || ""; $("lbCap").textContent = x.caption || ""; $("lb").showModal(); };
  $("lbClose").onclick = () => $("lb").close();
})();

// ----- Front-page content (all text comes from js/config.js) -----
const bi = o => `<span lang="en">${esc(o.en)}</span><span lang="am">${esc(o.am || o.en)}</span>`;
function countUp(){
  const els = [...document.querySelectorAll("[data-n]")];
  const run = el => {
    const n = +el.dataset.n;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || n < 2) { el.textContent = n; return; }
    let t0 = null; const step = t => { t0 = t0 || t; const p = Math.min(1, (t - t0) / 1200); el.textContent = Math.round(n * p); if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  };
  if (!("IntersectionObserver" in window)) { els.forEach(e => e.textContent = e.dataset.n); return; }
  const io = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) { run(x.target); io.unobserve(x.target); } }), {threshold:.5});
  els.forEach(e => io.observe(e));
}
(function(){
  if (CFG.phone) $("phoneFact").textContent = CFG.phone;
  const card = (h, body) => `<div class="card"><h3>${h}</h3>${body}</div>`, cards = [];
  if (CFG.address) cards.push(card("Address", esc(CFG.address)));
  if (CFG.phone) cards.push(card("Phone", `<a href="tel:${esc(CFG.phone.replace(/\s/g, ""))}">${esc(CFG.phone)}</a>`));
  if (CFG.email) cards.push(card("Email", `<a href="mailto:${esc(CFG.email)}">${esc(CFG.email)}</a>`));
  cards.push(card("Office hours", bi(CFG.hours)));
  $("contactCards").innerHTML = cards.join("");
  if (CFG.mapEmbedUrl) $("map").innerHTML = `<iframe class="map" src="${esc(CFG.mapEmbedUrl)}" title="Map" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>`;
  if ((CFG.stats || []).length) { $("stats").classList.remove("hidden"); $("statsRow").innerHTML = CFG.stats.map(s => `<div><b data-n="${Number(s.n) || 0}">0</b>${bi(s)}</div>`).join(""); countUp(); }
  const d = CFG.director || {};
  if (d.en || d.am) { $("director").classList.remove("hidden"); $("director").innerHTML = (d.photo ? `<img src="${esc(d.photo)}" alt="">` : "") + `<div><p style="font-size:1.05rem;margin:0 0 .6em">“${bi(d)}”</p><b>${esc(d.name)}</b><br><small>${esc(d.title)}</small></div>`; }
  $("features").innerHTML = (CFG.features || []).map(f => `<div class="card"><div class="ico" aria-hidden="true">${esc(f.icon)}</div><h3>${bi(f.t)}</h3><p style="margin:0">${bi(f.d)}</p></div>`).join("");
  $("faqList").innerHTML = (CFG.faq || []).map(x => `<details><summary>${bi(x.q)}</summary><p style="margin:0">${bi(x.a)}</p></details>`).join("");
  if ((CFG.calendar || []).length) { $("calendar").classList.remove("hidden"); $("calList").innerHTML = CFG.calendar.map(x => `<li><b>${bi(x.date)}</b><span>${bi(x.t)}</span></li>`).join(""); }
  if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const io = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) { x.target.classList.add("in"); io.unobserve(x.target); } }), {threshold:.08});
    document.querySelectorAll("main > section, .facts").forEach(el => { el.classList.add("reveal"); io.observe(el); });
  }
})();
loadNews();
