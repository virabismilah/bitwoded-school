// Administrator dashboard

// ----- DASHBOARD TABS ----
// Administrator dashboard

// ----- DASHBOARD TABS -----
// Administrator dashboard

// ----- DASHBOARD TABS -----

function setTab(t) {
  [
    ["r", "tabR", "regPane"],
    ["n", "tabN", "newsPane"],
    ["s", "tabS", "staffPane"],
    ["m", "tabM", "ministryPane"],
    ["e", "tabE", "ministryRegPane"],
  ].forEach(([k, b, p]) => {
    $(b).setAttribute("aria-pressed", t === k);
    $(p).classList.toggle("hidden", t !== k);
  });

  if (t === "s") loadStaff();
  if (t === "m") loadExamResults();
  if (t === "e") loadMinistryRegs();
}

$("tabR").onclick = () => setTab("r");
$("tabN").onclick = () => setTab("n");
$("tabS").onclick = () => setTab("s");
$("tabM").onclick = () => setTab("m");
$("tabE").onclick = () => setTab("e");

// ----- STAFF -----

async function loadStaff() {
  try {
    const l = await db.staffList();

    $("staffList").innerHTML = `
      <table>
        <thead>
          <tr><th>Name</th><th>Role</th></tr>
        </thead>
        <tbody>
          ${l.map((x) => `
            <tr>
              <td>${esc(x.full_name || "(no name)")}</td>
              <td>${esc(x.role)}</td>
            </tr>
          `).join("")}
        </tbody>
      </table>
    `;
  } catch (e) {
    console.error(e);
    $("staffList").textContent = "Could not load staff.";
  }
}

// ----- MINISTRY EXAMINATION RESULTS -----

let examCache = [];
let selectedExamGrade = "6";

$("grade6Btn").onclick = () => {
  selectedExamGrade = "6";
  $("grade6Btn").setAttribute("aria-pressed", "true");
  $("grade8Btn").setAttribute("aria-pressed", "false");
  renderExamResults();
};

$("grade8Btn").onclick = () => {
  selectedExamGrade = "8";
  $("grade8Btn").setAttribute("aria-pressed", "true");
  $("grade6Btn").setAttribute("aria-pressed", "false");
  renderExamResults();
};

$("examYear").oninput = () => renderExamResults();

async function loadExamResults() {
  $("examResultsList").textContent = "Loading examination records...";

  try {
    examCache = await db.examResults();
    renderExamResults();
  } catch (error) {
    console.error(error);
    $("examResultsList").textContent =
      "Could not load examination records. Check your database permissions and tables.";
  }
}

function renderExamResults() {
  const year = $("examYear").value.trim().toLowerCase();

  const list = examCache.filter(
    (r) =>
      String(r.registrations?.grade || "") === selectedExamGrade &&
      (!year || String(r.academic_year || "").toLowerCase().includes(year)),
  );

  $("examSummary").textContent =
    `Grade ${selectedExamGrade}: ${list.length} examination record(s).`;

  if (!list.length) {
    $("examResultsList").innerHTML =
      "<p>No examination records found for this grade and academic year.</p>";
    return;
  }

  $("examResultsList").innerHTML = `
    <table>
      <thead>
        <tr>
          <th>Student</th>
          <th>Section</th>
          <th>Academic year</th>
          <th>Candidate number</th>
          <th>Status</th>
          <th>Subject marks</th>
        </tr>
      </thead>
      <tbody>
        ${list.map((r) => `
          <tr>
            <td>${esc(r.registrations?.child_name || "Unknown")}</td>
            <td>${esc(r.registrations?.section || "-")}</td>
            <td>${esc(r.academic_year)}</td>
            <td>${esc(r.candidate_number || "-")}</td>
            <td>${esc(r.result_status)}</td>
            <td>
              ${(r.ministry_exam_subject_marks || [])
                .map((m) =>
                  `${esc(m.subject_name)}: ${esc(m.mark ?? m.result_text ?? "-")}`,
                )
                .join("<br>") || "-"}
            </td>
          </tr>
        `).join("")}
      </tbody>
    </table>
  `;
}

// ----- SCHOOL REGISTRATIONS -----

$("fltGrade").innerHTML =
  `<option value="">All classes</option>` +
  allClasses.map((g) => `<option>${esc(g)}</option>`).join("");

$("fltGrade").onchange = $("fltStatus").onchange = () => renderRegs();

let regCache = [];

function renderRegs() {
  const g = $("fltGrade").value;
  const s = $("fltStatus").value;

  const list = regCache.filter(
    (r) => (!g || r.grade === g) && (!s || r.status === s),
  );

  $("cnt").textContent = "(" + regCache.length + ")";
  $("summary").textContent =
    `${list.length} shown. Approved: ${list.filter((r) => r.status === "approved").length}, pending: ${list.filter((r) => r.status === "pending").length}.`;

  $("regTable").innerHTML = list.length
    ? `
      <table>
        <thead>
          <tr>
            <th>Date</th>
            <th>Child</th>
            <th>Class</th>
            <th>Section</th>
            <th>Guardian</th>
            <th>Status</th>
            <th class="noprint">Actions</th>
          </tr>
        </thead>
        <tbody>
          ${list.map((r) => `
            <tr>
              <td>
                ${fmt(r.created_at)}
                <br>
                <small>${esc(String(r.id).slice(0, 6).toUpperCase())}</small>
              </td>
              <td>
                ${esc(r.child_name)}
                <br>
                <small>${esc(r.gender)}</small>
              </td>
              <td>
                ${esc(r.grade)}
                ${isExam(r.grade) ? ' <span class="badge">Exam</span>' : ""}
              </td>
              <td>
                <select data-sec="${esc(r.id)}" aria-label="Section">
                  <option value="">None</option>
                  ${CFG.sections.map((x) => `
                    <option value="${esc(x)}" ${r.section === x ? "selected" : ""}>${esc(x)}</option>
                  `).join("")}
                </select>
              </td>
              <td>
                ${esc(r.guardian)}
                <br>
                <a href="tel:${esc(r.phone)}">${esc(r.phone)}</a>
              </td>
              <td>
                <select data-st="${esc(r.id)}" aria-label="Status">
                  ${["pending", "approved", "rejected"].map((x) => `
                    <option value="${x}" ${r.status === x ? "selected" : ""}>${x}</option>
                  `).join("")}
                </select>
              </td>
              <td class="noprint">
                <button class="btn sm dark" data-view="${esc(r.id)}">View</button>
                <button class="btn sm" data-edit="${esc(r.id)}">Edit</button>
                <button class="btn sm" data-del="${esc(r.id)}">Delete</button>
              </td>
            </tr>
          `).join("")}
        </tbody>
      </table>
    `
    : "<p>No registrations found.</p>";
}
async function refreshAdmin() {
  try {
    regCache = await db.regs();
    renderRegs();

    const n = await db.news();
    $("newsAdmin").innerHTML = n.length
      ? n.map((x) => `
          <article class="news-admin-item">
            <h3>${esc(x.title || x.headline || "Announcement")}</h3>
            <p>${esc(x.body || x.content || x.message || "")}</p>
            <small>${fmt(x.created_at)}</small>
            <button class="btn sm" data-dn="${esc(x.id)}">Delete</button>
          </article>
        `).join("")
      : "<p>No announcements yet.</p>";
  } catch (error) {
    console.error(error);
    $("regTable").textContent = "Could not load registrations.";
    $("newsAdmin").textContent = "Could not load announcements.";
  }
}

// Change section or approval status.
$("regTable").onchange = async (e) => {
  const sectionId = e.target.dataset.sec;
  const statusId = e.target.dataset.st;
  const id = sectionId || statusId;
  if (!id) return;

  const patch = sectionId
    ? { section: e.target.value || null }
    : { status: e.target.value };

  try {
    await db.update(id, patch);
    regCache = regCache.map((r) =>
      String(r.id) === String(id) ? { ...r, ...patch } : r,
    );
    renderRegs();
  } catch (error) {
    console.error(error);
    alert("Could not update the student registration.");
    await refreshAdmin();
  }
};

// View, edit, and delete school registrations.
$("regTable").onclick = async (e) => {
  const button = e.target.closest("button");
  if (!button) return;

  const editId = button.dataset.edit;
  const viewId = button.dataset.view;
  const deleteId = button.dataset.del;

  if (editId) {
    const r = regCache.find((x) => String(x.id) === String(editId));
    if (!r) return;

    const fields = [
      ["child_name", "Student name"],
      ["birth_date", "Birth date"],
      ["gender", "Gender"],
      ["guardian", "Guardian name"],
      ["relation", "Guardian relationship"],
      ["phone", "Phone"],
      ["phone2", "Second phone"],
      ["address", "Village / address"],
      ["prev_school", "Previous school"],
      ["exam_ref", "Student / ministry ID"],
      ["health", "Health notes"],
      ["pickup", "Pick-up information"],
      ["notes", "Additional notes"],
    ];

    const patch = {};
    for (const [key, label] of fields) {
      const value = prompt(label, r[key] ?? "");
      if (value === null) return;
      patch[key] = value.trim() || null;
    }

    if (!patch.child_name) {
      alert("Student name cannot be empty.");
      return;
    }

    try {
      await db.update(r.id, patch);
      regCache = regCache.map((x) =>
        String(x.id) === String(r.id) ? { ...x, ...patch } : x,
      );
      renderRegs();
      alert("Student registration updated successfully.");
    } catch (error) {
      console.error(error);
      alert(error.message || "Could not update the student registration.");
    }
    return;
  }

  const targetId = viewId || deleteId;
  if (!targetId) return;

  const r = regCache.find((x) => String(x.id) === String(targetId));
  if (!r) return;

  if (deleteId) {
    if (!confirm(
      "Permanently delete this student, linked Ministry Registrations, and associated photos? Official Ministry Results will prevent deletion.",
    )) return;

    try {
      await db.delReg(r);
      await refreshAdmin();
      alert("Student registration deleted.");
    } catch (error) {
      console.error(error);
      alert(error.message || "Could not delete the student registration.");
    }
    return;
  }

  const rows = [
    ["Reference", String(r.id).slice(0, 6).toUpperCase()],
    ["Class", r.grade + (r.section ? " section " + r.section : "")],
    ["Born", r.birth_date],
    ["Gender", r.gender],
    ["Guardian", `${r.guardian} (${r.relation || ""})`],
    ["Phone", r.phone],
    ["Second phone", r.phone2],
    ["Village", r.address],
    ["Previous school", r.prev_school],
    ["Student/ministry ID", r.exam_ref],
    ["Health", r.health],
    ["Pick-up", r.pickup],
    ["Notes", r.notes],
  ].filter((x) => x[1]);

  $("dlgBody").innerHTML = `
    <h3>${esc(r.child_name)}</h3>
    <div style="display:flex;gap:12px;flex-wrap:wrap">
      <img id="pc" alt="Child photo">
      <img id="pp" alt="Parent photo">
    </div>
    <dl>
      ${rows.map((x) => `
        <dt>${esc(x[0])}</dt>
        <dd>${esc(x[1])}</dd>
      `).join("")}
    </dl>
  `;

  $("dlg").showModal();

  [
    ["pc", r.child_photo],
    ["pp", r.parent_photo],
  ].forEach(async ([id, path]) => {
    try {
      const url = await db.photoUrl(path);
      if (url) {
        $(id).src = url;
      } else {
        $(id).classList.add("hidden");
      }
    } catch (error) {
      console.error(error);
      $(id).classList.add("hidden");
    }
  });
};

$("dlgClose").onclick = () => $("dlg").close();

// ----- ANNOUNCEMENTS -----

$("newsAdmin").onclick = async (e) => {
  const button = e.target.closest("[data-dn]");
  const id = button?.dataset.dn;
  if (!id || !confirm("Delete this announcement?")) return;

  try {
    await db.delNews(id);
    await refreshAdmin();
  } catch (error) {
    console.error(error);
    alert("Could not delete the announcement.");
  }
};

$("newsForm").onsubmit = async (e) => {
  e.preventDefault();

  try {
    await db.addNews(Object.fromEntries(new FormData(e.target)));
    e.target.reset();
    await refreshAdmin();
  } catch (error) {
    console.error(error);
    alert("Could not publish the announcement.");
  }
};

// ----- PRINT AND CSV -----

$("prtBtn").onclick = () => window.print();

$("csvBtn").onclick = () => {
  const cols = [
    "created_at", "kind", "grade", "section", "child_name", "birth_date",
    "gender", "guardian", "relation", "phone", "phone2", "address",
    "prev_school", "exam_ref", "health", "pickup", "notes", "status",
  ];

  const cell = (v) => {
    let s = String(v ?? "");
    if (/^[=+\-@]/.test(s)) s = "'" + s;
    return '"' + s.replace(/"/g, '""') + '"';
  };

  const csv = [
    cols.join(","),
    ...regCache.map((r) => cols.map((c) => cell(r[c])).join(",")),
  ].join("\n");

  const a = document.createElement("a");
  const url = URL.createObjectURL(
    new Blob(["\ufeff" + csv], { type: "text/csv" }),
  );
  a.href = url;
  a.download = "registrations.csv";
  a.click();
  URL.revokeObjectURL(url);
};

// ----- MINISTRY REGISTRATION -----

let ministryRegCache = [];

function getExamGrade(grade) {
  const value = String(grade || "").toLowerCase();
  if (/\b6\b/.test(value)) return "6";
  if (/\b8\b/.test(value)) return "8";
  return "";
}

async function loadMinistryRegs() {
  $("ministryRegList").textContent = "Loading candidates...";
  $("ministryStudent").innerHTML = '<option value="">Choose a student</option>';

  try {
    regCache = await db.regs();
        const students = regCache.filter(
      (r) =>
        r.status === "approved" &&
        ["6", "8"].includes(getExamGrade(r.grade)),
    );

    $("ministryStudent").innerHTML =
      '<option value="">Choose a student</option>' +
      students.map((r) => `
        <option value="${esc(r.id)}">
          ${esc(r.child_name)} - ${esc(r.grade)}
        </option>
      `).join("");

    ministryRegCache = await db.ministryRegs();
    renderMinistryRegs();
  } catch (error) {
    console.error(error);
    $("ministryRegList").textContent =
      "Could not load ministry registrations. Check your database setup.";
  }
}

$("ministryStudent").onchange = () => {
  const student = regCache.find(
    (r) => String(r.id) === String($("ministryStudent").value),
  );

  $("ministryStudentInfo").textContent = student
    ? `Student: ${student.child_name} | School grade: ${student.grade} | Section: ${student.section || "-"}`
    : "";
};

function renderMinistryRegs() {
  if (!ministryRegCache.length) {
    $("ministryRegList").innerHTML = "<p>No candidates registered yet.</p>";
    return;
  }

  $("ministryRegList").innerHTML = `
    <table>
      <thead>
        <tr>
          <th>Candidate number</th>
          <th>Student</th>
          <th>Grade</th>
          <th>Academic year</th>
          <th>Center</th>
          <th>Status</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        ${ministryRegCache.map((r) => `
          <tr>
            <td>${esc(r.candidate_number)}</td>
            <td>${esc(r.registrations?.child_name || "Student")}</td>
            <td>Grade ${esc(r.exam_grade)}</td>
            <td>${esc(r.academic_year)}</td>
            <td>${esc(r.exam_center || "-")}</td>
            <td>
              <select data-ministry-status="${esc(r.id)}">
                ${["registered", "verified", "cancelled"].map((s) => `
                  <option value="${s}" ${r.status === s ? "selected" : ""}>${s}</option>
                `).join("")}
              </select>
            </td>
            <td>
              <button class="btn sm" data-ministry-edit="${esc(r.id)}">Edit</button>
              <button class="btn sm" data-ministry-delete="${esc(r.id)}">Delete</button>
            </td>
          </tr>
        `).join("")}
      </tbody>
    </table>
  `;
}

// Save a new Ministry registration.
$("ministryRegForm").onsubmit = async (e) => {
  e.preventDefault();

  const form = e.target;
  const data = Object.fromEntries(new FormData(form));
  const student = regCache.find(
    (r) => String(r.id) === String(data.registration_id),
  );

  if (!student) {
    $("ministryRegMsg").textContent = "Please select a student.";
    return;
  }

  if (getExamGrade(student.grade) !== data.exam_grade) {
    $("ministryRegMsg").textContent =
      "The examination grade must match the student's registered grade.";
    return;
  }

  const candidateNumber = String(data.candidate_number || "").trim();
  const academicYear = String(data.academic_year || "").trim();

  if (!candidateNumber || !academicYear) {
    $("ministryRegMsg").textContent =
      "Candidate number and academic year are required.";
    return;
  }

  const duplicate = ministryRegCache.some(
    (r) =>
      String(r.registration_id) === String(data.registration_id) &&
      String(r.academic_year || "").toLowerCase() === academicYear.toLowerCase(),
  );

  if (duplicate) {
    $("ministryRegMsg").textContent =
      "This student is already registered for that academic year.";
    return;
  }

  $("ministryRegMsg").textContent = "Saving registration...";

  try {
    let photoPath = null;
    const photo = form.elements.student_photo?.files?.[0];

    if (photo) {
      if (photo.type !== "image/jpeg") {
        throw new Error("Please upload a JPG or JPEG photo.");
      }
      photoPath = "ministry/" + crypto.randomUUID() + ".jpg";
      await db.photo(photoPath, photo);
    }

    await db.addMinistryReg({
      registration_id: data.registration_id,
      candidate_number: candidateNumber,
      exam_grade: data.exam_grade,
      academic_year: academicYear,
      exam_center: String(data.exam_center || "").trim() || null,
      student_photo_path: photoPath,
    });

    $("ministryRegMsg").textContent = "Candidate registered successfully.";
    form.reset();
    $("ministryStudentInfo").textContent = "";
    await loadMinistryRegs();
  } catch (error) {
    console.error(error);
    $("ministryRegMsg").textContent = error.message || "Registration failed.";
  }
};

// Edit or delete a Ministry Registration.
$("ministryRegList").onclick = async (e) => {
  const button = e.target.closest("button");
  if (!button) return;

  const editId = button.dataset.ministryEdit;
  const deleteId = button.dataset.ministryDelete;

  if (editId) {
    const r = ministryRegCache.find(
      (x) => String(x.id) === String(editId),
    );
    if (!r) return;

    const candidateNumber = prompt(
      "Candidate number:",
      r.candidate_number || "",
    );
    if (candidateNumber === null) return;

    const academicYear = prompt(
      "Academic year:",
      r.academic_year || "",
    );
    if (academicYear === null) return;

    const examCenter = prompt(
      "Examination center:",
      r.exam_center || "",
    );
    if (examCenter === null) return;

    const examGrade = prompt(
      "Examination grade (6 or 8):",
      String(r.exam_grade || ""),
    );
    if (examGrade === null) return;

    if (!candidateNumber.trim() || !academicYear.trim()) {
      alert("Candidate number and academic year are required.");
      return;
    }

    if (!["6", "8"].includes(examGrade.trim())) {
      alert("Examination grade must be 6 or 8.");
      return;
    }

    try {
      await db.updateMinistryReg(r.id, {
        candidate_number: candidateNumber.trim(),
        academic_year: academicYear.trim(),
        exam_center: examCenter.trim() || null,
        exam_grade: examGrade.trim(),
      });
      await loadMinistryRegs();
      alert("Ministry Registration updated successfully.");
    } catch (error) {
      console.error(error);
      alert(error.message || "Could not update Ministry Registration.");
    }
    return;
  }

  if (deleteId) {
    if (!confirm(
      "Permanently delete this Ministry Registration and its stored student photo?",
    )) return;

    try {
      await db.deleteMinistryReg(deleteId);
      await loadMinistryRegs();
      alert("Ministry Registration deleted successfully.");
    } catch (error) {
      console.error(error);
      alert(error.message || "Could not delete Ministry Registration.");
    }
  }
};

// Update candidate status.
$("ministryRegList").onchange = async (e) => {
  const id = e.target.dataset.ministryStatus;
  if (!id) return;

  const newStatus = e.target.value;

  try {
    await db.updateMinistryRegStatus(id, newStatus);
    ministryRegCache = ministryRegCache.map((r) =>
      String(r.id) === String(id) ? { ...r, status: newStatus } : r,
    );
    renderMinistryRegs();
  } catch (error) {
    console.error(error);
    alert("Could not update candidate status.");
    await loadMinistryRegs();
  }
};

// ----- AUTHENTICATION -----

bindAuthUI("admin", () => refreshAdmin());