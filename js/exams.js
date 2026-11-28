// Past ministry exams page: lists the exams from CFG.exams in js/config.js
const bi = o => `<span lang="en">${esc(o.en)}</span><span lang="am">${esc(o.am || o.en)}</span>`;
const exams = CFG.exams || [];
let grade = String(CFG.examGrades[0] || 6);
const forGrade = () => exams.filter(x => String(x.grade) === grade);
const link = (url, label, cls) => url ? `<a class="btn sm ${cls}" href="${esc(url)}" target="_blank" rel="noopener">${label}</a>` : `<span class="small">${label === "Answers" ? "Answers coming soon" : ""}</span>`;

function buildFilters(){
  const years = [...new Set(forGrade().map(x => x.year))].sort().reverse();
  const subs = new Map(); forGrade().forEach(x => subs.set(x.subject.en, x.subject));
  $("fltYear").innerHTML = `<option value="">All years</option>` + years.map(y => `<option value="${esc(y)}">${esc(y)}</option>`).join("");
  $("fltSubject").innerHTML = `<option value="">All subjects</option>` + [...subs.values()].map(s => `<option value="${esc(s.en)}">${esc(s.en)}${s.am ? " / " + esc(s.am) : ""}</option>`).join("");
}
function render(){
  const y = $("fltYear").value, s = $("fltSubject").value;
  const rows = forGrade().filter(x => (!y || x.year === y) && (!s || x.subject.en === s)).sort((a, b) => b.year.localeCompare(a.year) || a.subject.en.localeCompare(b.subject.en));
  $("examList").innerHTML = rows.length ? rows.map(x => `<div class="card exam"><div><h3>${bi(x.subject)}</h3><span class="badge">${esc(x.year)}</span> Grade ${esc(x.grade)}</div><div class="exbtns">${link(x.paper, "Open exam", "dark")}${link(x.answers, "Answers", "")}</div></div>`).join("") : "<p>Exams will be added soon. Please ask your teacher.</p>";
}
function drawTabs(){
  $("gradeTabs").innerHTML = CFG.examGrades.map(n => `<button type="button" data-g="${n}" aria-pressed="${String(n) === grade}">Grade ${n}</button>`).join("");
}
$("gradeTabs").onclick = e => { const b = e.target.closest("button"); if (!b) return; grade = b.dataset.g; drawTabs(); buildFilters(); render(); };
$("fltYear").onchange = $("fltSubject").onchange = render;
drawTabs(); buildFilters(); render();
