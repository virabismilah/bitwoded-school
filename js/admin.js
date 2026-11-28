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
          <tr>
            <th>Name</th>
            <th>Role</th>
          </tr>
        </thead>
        <tbody>
          ${l
            .map(
              (x) => `
            <tr>
              <td>${esc(x.full_name || "(no name)")}</td>
              <td>${esc(x.role)}</td>
            </tr>
          `,
            )
            .join("")}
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
      (!year || String(r.academic_year).toLowerCase().includes(year)),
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
        ${list
          .map(
            (r) => `
          <tr>
            <td>${esc(r.registrations?.child_name || "Unknown")}</td>
            <td>${esc(r.registrations?.section || "-")}</td>
            <td>${esc(r.academic_year)}</td>
            <td>${esc(r.candidate_number || "-")}</td>
            <td>${esc(r.result_status)}</td>
            <td>
              ${
                (r.ministry_exam_subject_marks || [])
                  .map(
                    (m) =>
                      `${esc(m.subject_name)}: ${esc(m.mark ?? m.result_text ?? "-")}`,
                  )
                  .join("<br>") || "-"
              }
            </td>
          </tr>
        `,
          )
          .join("")}
      </tbody>
    </table>
  `;
}

// ----- SCHOOL REGISTRATIONS -----

$("fltGrade").innerHTML =
  `<option value="">All classes</option>` +
  allClasses.map((g) => `<option>${g}</option>`).join("");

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
            <th class="noprint"></th>
          </tr>
        </thead>

        <tbody>
          ${list
            .map(
              (r) => `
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
                  ${CFG.sections
                    .map(
                      (x) => `
                    <option ${r.section === x ? "selected" : ""}>${x}</option>
                  `,
                    )
                    .join("")}
                </select>
              </td>

              <td>
                ${esc(r.guardian)}
                <br>
                <a href="tel:${esc(r.phone)}">${esc(r.phone)}</a>
              </td>

              <td>
                <select data-st="${esc(r.id)}" aria-label="Status">
                  ${["pending", "approved", "rejected"]
                    .map(
                      (x) => `
                    <option ${r.status === x ? "selected" : ""}>${x}</option>
                  `,
                    )
                    .join("")}
                </select>
              </td>

              <td class="noprint">
                <button class="btn sm dark" data-view="${esc(r.id)}">View</button>
                <button class="btn sm" data-del="${esc(r.id)}">Delete</button>
              </td>
            </tr>
          `,
            )
            .join("")}
        </tbody>
      </table>
    `
    : "<p>No registrations match.</p>";
}

async function refreshAdmin() {
  try {
    regCache = await db.regs();
    renderRegs();

    const n = await db.news();

    $("newsAdmin").innerHTML = n
      .map(
        (x) => `
      <p>
        <b>${esc(x.title)}</b>
        <small>${fmt(x.created_at)}</small>
        <button class="btn sm" data-dn="${esc(x.id)}">Delete</button>
      </p>
    `,
      )
      .join("");
  } catch (err) {
    console.error(err);

    $("regTable").textContent =
      "Could not load data. Check your Supabase setup and that you signed in as admin.";
  }
}

$("regTable").onchange = async (e) => {
  const t = e.target;
  const id = t.dataset.st || t.dataset.sec;

  if (!id) return;

  const patch = t.dataset.st
    ? { status: t.value }
    : { section: t.value || null };

  try {
    await db.update(id, patch);

    regCache = regCache.map((r) => (r.id === id ? { ...r, ...patch } : r));

    renderRegs();
  } catch (err) {
    console.error(err);
    alert("Could not save the change.");
  }
};

$("regTable").onclick = async (e) => {
  const t = e.target;

  const r = regCache.find((x) => x.id === (t.dataset.view || t.dataset.del));

  if (!r) return;

  if (t.dataset.del) {
    if (confirm("Delete this registration and its photos for good?")) {
      try {
        await db.delReg(r);
        await refreshAdmin();
      } catch (err) {
        console.error(err);
        alert("Could not delete.");
      }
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
      ${rows
        .map(
          (x) => `
        <dt>${esc(x[0])}</dt>
        <dd>${esc(x[1])}</dd>
      `,
        )
        .join("")}
    </dl>
  `;

  $("dlg").showModal();

  [
    ["pc", r.child_photo],
    ["pp", r.parent_photo],
  ].forEach(async ([id, p]) => {
    const u = await db.photoUrl(p);

    if (u) {
      $(id).src = u;
    } else {
      $(id).classList.add("hidden");
    }
  });
};

$("dlgClose").onclick = () => $("dlg").close();

// ----- ANNOUNCEMENTS -----

$("newsAdmin").onclick = async (e) => {
  const id = e.target.dataset.dn;

  if (id && confirm("Delete this announcement?")) {
    await db.delNews(id);
    refreshAdmin();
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
    "created_at",
    "kind",
    "grade",
    "section",
    "child_name",
    "birth_date",
    "gender",
    "guardian",
    "relation",
    "phone",
    "phone2",
    "address",
    "prev_school",
    "exam_ref",
    "health",
    "pickup",
    "notes",
    "status",
  ];

  const cell = (v) => {
    let s = String(v ?? "");

    if (/^[=+\-@]/.test(s)) {
      s = "'" + s;
    }

    return '"' + s.replace(/"/g, '""') + '"';
  };

  const csv = [
    cols.join(","),
    ...regCache.map((r) => cols.map((c) => cell(r[c])).join(",")),
  ].join("\n");

  const a = document.createElement("a");

  a.href = URL.createObjectURL(
    new Blob(["\ufeff" + csv], {
      type: "text/csv",
    }),
  );

  a.download = "registrations.csv";
  a.click();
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
        r.status === "approved" && ["6", "8"].includes(getExamGrade(r.grade)),
    );

    $("ministryStudent").innerHTML =
      '<option value="">Choose a student</option>' +
      students
        .map(
          (r) => `
        <option value="${esc(r.id)}">
          ${esc(r.child_name)} - ${esc(r.grade)}
        </option>
      `,
        )
        .join("");

    ministryRegCache = await db.ministryRegs();

    renderMinistryRegs();
  } catch (error) {
    console.error(error);

    $("ministryRegList").textContent =
      "Could not load ministry registrations. Check your database setup.";
  }
}

// Show selected student's details.
$("ministryStudent").onchange = () => {
  const student = regCache.find((r) => r.id === $("ministryStudent").value);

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
        </tr>
      </thead>

      <tbody>
        ${ministryRegCache
          .map(
            (r) => `
          <tr>
            <td>${esc(r.candidate_number)}</td>

            <td>
              ${esc(r.registrations?.child_name || "Student")}
            </td>

            <td>Grade ${esc(r.exam_grade)}</td>

            <td>${esc(r.academic_year)}</td>

            <td>${esc(r.exam_center || "-")}</td>

            <td>
              <select data-ministry-status="${esc(r.id)}">
                ${["registered", "verified", "cancelled"]
                  .map(
                    (s) => `
                  <option value="${s}" ${r.status === s ? "selected" : ""}>
                    ${s}
                  </option>
                `,
                  )
                  .join("")}
              </select>
            </td>
          </tr>
        `,
          )
          .join("")}
      </tbody>
    </table>
  `;
}

// Save a new Ministry registration.
$("ministryRegForm").onsubmit = async (e) => {
  e.preventDefault();

  const form = e.target;
  const data = Object.fromEntries(new FormData(form));

  const student = regCache.find((r) => r.id === data.registration_id);

  if (!student) {
    $("ministryRegMsg").textContent = "Please select a student.";
    return;
  }

  if (getExamGrade(student.grade) !== data.exam_grade) {
    $("ministryRegMsg").textContent =
      "The examination grade must match the student's registered grade.";
    return;
  }

  const candidateNumber = data.candidate_number.trim();
  const academicYear = data.academic_year.trim();

  if (!candidateNumber || !academicYear) {
    $("ministryRegMsg").textContent =
      "Candidate number and academic year are required.";
    return;
  }

  const duplicate = ministryRegCache.some(
    (r) =>
      r.registration_id === data.registration_id &&
      r.academic_year.toLowerCase() === academicYear.toLowerCase(),
  );

  if (duplicate) {
    $("ministryRegMsg").textContent =
      "This student is already registered for that academic year.";
    return;
  }

  $("ministryRegMsg").textContent = "Saving registration...";

  try {
    let photoPath = null;

    const photo = form.elements.student_photo.files[0];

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
      exam_center: data.exam_center.trim() || null,
      student_photo_path: photoPath,
    });

    $("ministryRegMsg").textContent = "Candidate registered successfully.";

    form.reset();
    $("ministryStudentInfo").textContent = "";

    ministryRegCache = await db.ministryRegs();
    renderMinistryRegs();
  } catch (error) {
    console.error(error);

    $("ministryRegMsg").textContent = error.message || "Registration failed.";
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
      r.id === id ? { ...r, status: newStatus } : r,
    );

    renderMinistryRegs();
  } catch (error) {
    console.error(error);
    alert("Could not update candidate status.");
  }
};

// ----- AUTHENTICATION -----

bindAuthUI("admin", () => refreshAdmin());
