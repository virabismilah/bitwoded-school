// Database layer: talks to Supabase, or uses browser "demo mode" when no keys are set in js/config.js
// Database layer: Supabase or browser demo storage.

const sb =
  CFG.supabaseUrl && CFG.supabaseKey && window.supabase
    ? window.supabase.createClient(CFG.supabaseUrl, CFG.supabaseKey, {
        auth: {
          storage: window.sessionStorage,
        },
      })
    : null;

const offline = !!(CFG.supabaseUrl && CFG.supabaseKey) && !sb;

const requireSupabase = () => {
  if (!sb) {
    throw new Error(
      "Supabase is unavailable. Demo mode is disabled. Check your connection and configuration."
    );
  }
};

const db = {
  // ----- ANNOUNCEMENTS -----

  async news() {
    requireSupabase();

    const { data, error } = await sb
      .from("announcements")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw error;
    return data;
  },

  async addNews(r) {
    requireSupabase();

    const { error } = await sb.from("announcements").insert(r);
    if (error) throw error;
  },

  async delNews(id) {
    requireSupabase();

    const { error } = await sb
      .from("announcements")
      .delete()
      .eq("id", id);

    if (error) throw error;
  },

  // ----- PHOTOS -----

  async photo(path, blob) {
    requireSupabase();

    const { error } = await sb.storage.from("photos").upload(path, blob, {
      contentType: "image/jpeg",
    });

    if (error) throw error;
  },

  async photoUrl(path) {
    if (!path) return "";

    requireSupabase();

    const { data, error } = await sb.storage
      .from("photos")
      .createSignedUrl(path, 300);

    if (error) throw error;
    return data ? data.signedUrl : "";
  },

  // ----- SCHOOL REGISTRATIONS -----

  async addReg(r) {
    requireSupabase();

    const { error } = await sb.from("registrations").insert(r);
    if (error) throw error;
  },

  async staffList() {
    requireSupabase();

    const { data, error } = await sb.from("staff").select("*");

    if (error) throw error;
    return data;
  },

  async regs() {
    requireSupabase();

    const { data, error } = await sb
      .from("registrations")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw error;
    return data;
  },

  async update(id, patch) {
    requireSupabase();

    const { error } = await sb
      .from("registrations")
      .update(patch)
      .eq("id", id);

    if (error) throw error;
  },

  async delReg(r) {
  requireSupabase();

  // Do not delete a student who already has official Ministry Results.
  const { data: results, error: resultsError } = await sb
    .from("ministry_exam_results")
    .select("id")
    .eq("registration_id", r.id);

  if (resultsError) throw resultsError;

  if (results && results.length) {
    throw new Error(
      "This student has official Ministry Results. Remove or transfer those records through an authorized process before deleting the student."
    );
  }

  // Find linked Ministry Registrations and their photos.
  const { data: ministryRecords, error: ministryError } = await sb
    .from("ministry_exam_registrations")
    .select("id,student_photo_path")
    .eq("registration_id", r.id);

  if (ministryError) throw ministryError;

  // Delete linked Ministry Registrations first.
  if (ministryRecords && ministryRecords.length) {
    const { error } = await sb
      .from("ministry_exam_registrations")
      .delete()
      .eq("registration_id", r.id);

    if (error) throw error;
  }

  // Delete the student's photos.
  const paths = [
    r.child_photo,
    r.parent_photo,
    ...(ministryRecords || []).map(x => x.student_photo_path),
  ].filter(Boolean);

  if (paths.length) {
    const { error } = await sb.storage.from("photos").remove(paths);
    if (error) throw error;
  }

  const { error } = await sb
    .from("registrations")
    .delete()
    .eq("id", r.id);

  if (error) throw error;
},

  // ----- MINISTRY EXAMINATION RESULTS -----

  async examResults() {
    requireSupabase();

    const { data, error } = await sb
      .from("ministry_exam_results")
      .select(
        `
        *,
        registrations!ministry_exam_results_registration_id_fkey(
          id,
          child_name,
          grade,
          section
        ),
        ministry_exam_subject_marks(*)
      `
      )
      .order("academic_year", { ascending: false });

    if (error) throw error;
    return data;
  },

  async saveExamResult(r) {
    requireSupabase();

    const { data, error } = await sb
      .from("ministry_exam_results")
      .upsert(r, {
        onConflict: "registration_id,academic_year",
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async saveSubjectMarks(marks) {
    requireSupabase();

    const { error } = await sb
      .from("ministry_exam_subject_marks")
      .upsert(marks, {
        onConflict: "result_id,subject_name",
      });

    if (error) throw error;
  },

  async deleteExamResult(id) {
    requireSupabase();

    const { error } = await sb
      .from("ministry_exam_results")
      .delete()
      .eq("id", id);

    if (error) throw error;
  },

  // ----- MINISTRY EXAMINATION REGISTRATION -----

  async ministryRegs() {
    requireSupabase();

    const { data, error } = await sb
      .from("ministry_exam_registrations")
      .select(
        `
        *,
        registrations(
          id,
          child_name,
          grade,
          section
        )
      `
      )
      .order("created_at", { ascending: false });

    if (error) throw error;
    return data;
  },

  async addMinistryReg(r) {
    requireSupabase();

    const { data, error } = await sb
      .from("ministry_exam_registrations")
      .insert(r)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async updateMinistryReg(id, patch) {
  requireSupabase();

  const { error } = await sb
    .from("ministry_exam_registrations")
    .update({
      ...patch,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);

  if (error) throw error;
},

async deleteMinistryReg(id) {
  requireSupabase();

  // Get the photo path before deleting the record.
  const { data, error: readError } = await sb
    .from("ministry_exam_registrations")
    .select("student_photo_path")
    .eq("id", id)
    .single();

  if (readError) throw readError;

  const { error } = await sb
    .from("ministry_exam_registrations")
    .delete()
    .eq("id", id);

  if (error) throw error;

  if (data?.student_photo_path) {
    const { error: photoError } = await sb.storage
      .from("photos")
      .remove([data.student_photo_path]);

    if (photoError) throw photoError;
  }
},

  async updateMinistryRegStatus(id, status) {
    requireSupabase();

    const { error } = await sb
      .from("ministry_exam_registrations")
      .update({
        status,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id);

    if (error) throw error;
  },
};
