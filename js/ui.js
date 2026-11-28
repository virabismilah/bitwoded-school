// Shared helpers used by every page
const $ = id => document.getElementById(id);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const fmt = d => new Date(d).toLocaleDateString(undefined, {year:"numeric", month:"short", day:"numeric"});
const gradeName = g => "Grade " + g;
const isExam = g => CFG.examGrades.some(n => gradeName(n) === g);
const allClasses = [...CFG.kg, ...CFG.grades.map(gradeName)];
function say(el, text, cls){ el.textContent = text; el.className = "msg " + (cls || ""); }
