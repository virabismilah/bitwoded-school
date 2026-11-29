// Staff registration page (KG and Grade 1-8 forms)
// ----- Guest: registration forms -----
const L = (label, html) => `<label>${label}${html}</label>`;
const opts = a => a.map(x => `<option>${x}</option>`).join("");
function formHTML(kind){
  const kg = kind === "kg";
  return `<h3>${kg ? "Kindergarten registration" : "Grade 1 to 8 registration"}</h3>
  <input class="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
  ${L("Child’s full name", '<input name="child_name" required maxlength="100">')}
  <div class="two">${L("Date of birth", '<input type="date" name="birth_date" required>')}${L("Gender", `<select name="gender">${opts(["female","male"])}</select>`)}</div>
  ${kg ? L("KG level", `<select name="grade">${opts(CFG.kg)}</select>`) : L("Grade applying for", `<select name="grade" id="gradeSel">${opts(CFG.grades.map(gradeName))}</select>`)}
  ${kg ? "" : `<div id="examBox" class="msg warn hidden"><b>Ministry exam class.</b> Grades 6 and 8 sit the national exam. Please give the student’s ministry or school ID number if you have one, and bring last year’s report card.${L("Student ID or ministry registration number", '<input name="exam_ref" maxlength="60">')}</div>
  ${L("Previous school (if any)", '<input name="prev_school" maxlength="120">')}`}
  <div class="two">${L("Parent or guardian name", '<input name="guardian" required maxlength="100" autocomplete="name">')}${L("Relationship to child", `<select name="relation">${opts(["Mother","Father","Other guardian"])}</select>`)}</div>
  <div class="two">${L("Phone number", '<input name="phone" type="tel" required maxlength="30" autocomplete="tel">')}${L("Second phone (emergency)", '<input name="phone2" type="tel" maxlength="30">')}</div>
  ${L("Village or kebele", '<input name="address" maxlength="150">')}
  ${kg ? L("Allergies or health needs (optional)", '<textarea name="health" rows="2" maxlength="300"></textarea>') + L("Who will bring and collect the child?", '<input name="pickup" maxlength="150">') : ""}
  ${L("Anything else the school should know (optional)", '<textarea name="notes" rows="2" maxlength="500"></textarea>')}
  <div class="two">${L("Child’s photo", '<input type="file" name="child_photo" accept="image/*" required>')}${L(kg ? "Parent or guardian photo" : "Parent photo (optional)", `<input type="file" name="parent_photo" accept="image/*" ${kg ? "required" : ""}>`)}</div>
  <label class="chk"><input type="checkbox" name="consent" required> The parent or guardian has agreed that the school may keep this information and these photos for registration and school safety.</label>
  <button class="btn dark" type="submit" id="regBtn">Send registration</button>
  <div id="regMsg" role="status" class="hidden"></div>`;
}
let kind = "";
function showForm(k){
  kind = k; $("chKg").setAttribute("aria-pressed", k==="kg"); $("chPr").setAttribute("aria-pressed", k==="primary");
  const f = $("regForm"); f.innerHTML = formHTML(k); f.classList.remove("hidden"); f.dataset.kind = k;
  const sel = $("gradeSel"); if (sel) sel.onchange = () => $("examBox").classList.toggle("hidden", !isExam(sel.value));
}
$("chKg").onclick = () => showForm("kg"); $("chPr").onclick = () => showForm("primary");

function shrink(file, max = 640){
  return new Promise((res, rej) => {
    const img = new Image();
    img.onload = () => { const s = Math.min(1, max / Math.max(img.width, img.height)); const c = document.createElement("canvas"); c.width = Math.round(img.width*s); c.height = Math.round(img.height*s); c.getContext("2d").drawImage(img,0,0,c.width,c.height); c.toBlob(b => b ? res(b) : rej(new Error("photo")), "image/jpeg", .8); };
    img.onerror = () => rej(new Error("photo")); img.src = URL.createObjectURL(file);
  });
}
$("regForm").onsubmit = async e => {
  e.preventDefault();
  const f = e.target, btn = $("regBtn"), out = $("regMsg"), fd = new FormData(f);
  if (fd.get("website")) return;
  if (offline) return say(out, "No internet connection. Please connect and try again.", "err");
  if (!/^[0-9+\s()-]{7,30}$/.test(fd.get("phone"))) return say(out, "Enter a valid phone number, for example +251 911 000 000.", "err");
  const id = uid(), rec = { id, kind: f.dataset.kind };
  ["child_name","birth_date","gender","grade","guardian","relation","phone","phone2","address","prev_school","exam_ref","health","pickup","notes"].forEach(k => { const v = fd.get(k); if (v !== null && String(v).trim() !== "") rec[k] = String(v).trim(); });
  if (rec.exam_ref && !isExam(rec.grade)) delete rec.exam_ref;
  btn.disabled = true; say(out, "Sending… please wait.", "");
  try {
    for (const [k, name] of [["child_photo","child"],["parent_photo","parent"]]) {
      const file = fd.get(k);
      if (file && file.size) { const path = `${id}/${name}.jpg`; await db.photo(path, await shrink(file)); rec[k] = path; }
    }
    await db.addReg(rec);
    f.reset(); f.classList.add("hidden"); $("chKg").setAttribute("aria-pressed","false"); $("chPr").setAttribute("aria-pressed","false");
    const ok = document.createElement("div"); ok.className = "msg"; ok.textContent = `Saved. Reference number ${id.slice(0,6).toUpperCase()}. Please tell the parent that the school will call to confirm.`;
    f.after(ok); setTimeout(() => ok.remove(), 30000); loadRecent();
  } catch(err){ say(out, "Registration could not be sent. Check your internet and photos, then try again.", "err"); btn.disabled = false; }
};

async function loadRecent(){
  try {
    const r = (await db.regs()).slice(0, 10);
    $("recent").innerHTML = r.length ? `<table><thead><tr><th>Date</th><th>Ref</th><th>Child</th><th>Class</th></tr></thead><tbody>${r.map(x => `<tr><td>${fmt(x.created_at)}</td><td>${esc(String(x.id).slice(0,6).toUpperCase())}</td><td>${esc(x.child_name)}</td><td>${esc(x.grade)}</td></tr>`).join("")}</tbody></table>` : "<p>None yet.</p>";
  } catch(e){ $("recent").textContent = "Could not load recent registrations."; }
}
bindAuthUI("staff", u => { $("adminLink").classList.toggle("hidden", u.role !== "admin"); loadRecent(); });
