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

const demo = {
  get(k) {
    try {
      return JSON.parse(localStorage.getItem("sch_" + k)) || [];
    } catch (e) {
      return [];
    }
  },

  set(k, v) {
    try {
      localStorage.setItem("sch_" + k, JSON.stringify(v));
    } catch (e) {
      throw new Error("Browser storage is full.");
    }
  },
};

const uid = () =>
  crypto.randomUUID
    ? crypto.randomUUID()
    : String(Date.now()) + Math.random().toString(16).slice(2);

const toDataUrl = (blob) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("Could not read the photo."));
    reader.readAsDataURL(blob);
  });

const db = {
  // ----- ANNOUNCEMENTS -----

  async news() {
    if (sb) {
      const { data, error } = await sb
        .from("announcements")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data;
    }

    return demo.get("news").slice().reverse();
  },

  async addNews(r) {
    if (sb) {
      const { error } = await sb.from("announcements").insert(r);
      if (error) throw error;
      return;
    }

    demo.set("news", [
      ...demo.get("news"),
      {
        id: uid(),
        created_at: new Date().toISOString(),
        ...r,
      },
    ]);
  },

  async delNews(id) {
    if (sb) {
      const { error } = await sb.from("announcements").delete().eq("id", id);

      if (error) throw error;
      return;
    }

    demo.set(
      "news",
      demo.get("news").filter((x) => x.id !== id),
    );
  },

  // ----- PHOTOS -----

  async photo(path, blob) {
    if (sb) {
      const { error } = await sb.storage.from("photos").upload(path, blob, {
        contentType: "image/jpeg",
      });

      if (error) throw error;
      return;
    }

    localStorage.setItem("sch_ph_" + path, await toDataUrl(blob));
  },

  async photoUrl(path) {
    if (!path) return "";

    if (sb) {
      const { data, error } = await sb.storage
        .from("photos")
        .createSignedUrl(path, 300);

      if (error) throw error;
      return data ? data.signedUrl : "";
    }

    return localStorage.getItem("sch_ph_" + path) || "";
  },

  // ----- SCHOOL REGISTRATIONS -----

  async addReg(r) {
    if (sb) {
      const { error } = await sb.from("registrations").insert(r);

      if (error) throw error;
      return;
    }

    demo.set("regs", [
      ...demo.get("regs"),
      {
        id: uid(),
        created_at: new Date().toISOString(),
        status: "pending",
        section: null,
        ...r,
      },
    ]);
  },

  async staffList() {
    if (sb) {
      const { data, error } = await sb.from("staff").select("*");

      if (error) throw error;
      return data;
    }

    return [
      {
        user_id: "demo",
        role: "admin",
        full_name: "Demo admin",
      },
    ];
  },

  async regs() {
    if (sb) {
      const { data, error } = await sb
        .from("registrations")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data;
    }

    return demo.get("regs").slice().reverse();
  },

  async update(id, patch) {
    if (sb) {
      const { error } = await sb
        .from("registrations")
        .update(patch)
        .eq("id", id);

      if (error) throw error;
      return;
    }

    demo.set(
      "regs",
      demo.get("regs").map((x) => (x.id === id ? { ...x, ...patch } : x)),
    );
  },

  async delReg(r) {
    if (sb) {
      const paths = [r.child_photo, r.parent_photo].filter(Boolean);

      if (paths.length) {
        const { error: photoError } = await sb.storage
          .from("photos")
          .remove(paths);

        if (photoError) throw photoError;
      }

      const { error } = await sb.from("registrations").delete().eq("id", r.id);

      if (error) throw error;
      return;
    }

    [r.child_photo, r.parent_photo].forEach((p) => {
      if (p) localStorage.removeItem("sch_ph_" + p);
    });

    demo.set(
      "regs",
      demo.get("regs").filter((x) => x.id !== r.id),
    );
  },

  // ----- MINISTRY EXAMINATION RESULTS -----

  async examResults() {
    if (sb) {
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
        `,
        )
        .order("academic_year", { ascending: false });

      if (error) throw error;
      return data;
    }

    return demo.get("examResults");
  },

  async saveExamResult(r) {
    if (sb) {
      const { data, error } = await sb
        .from("ministry_exam_results")
        .upsert(r, {
          onConflict: "registration_id,academic_year",
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    }

    const items = demo.get("examResults");

    const old = items.find(
      (x) =>
        x.registration_id === r.registration_id &&
        x.academic_year === r.academic_year,
    );

    const saved = {
      ...old,
      ...r,
      id: old?.id || uid(),
    };

    demo.set(
      "examResults",
      old ? items.map((x) => (x.id === old.id ? saved : x)) : [...items, saved],
    );

    return saved;
  },

  async saveSubjectMarks(marks) {
    if (sb) {
      const { error } = await sb
        .from("ministry_exam_subject_marks")
        .upsert(marks, {
          onConflict: "result_id,subject_name",
        });

      if (error) throw error;
      return;
    }

    const items = demo.get("subjectMarks");

    marks.forEach((m) => {
      const old = items.find(
        (x) => x.result_id === m.result_id && x.subject_name === m.subject_name,
      );

      if (old) {
        Object.assign(old, m);
      } else {
        items.push({
          ...m,
          id: uid(),
        });
      }
    });

    demo.set("subjectMarks", items);
  },

  async deleteExamResult(id) {
    if (sb) {
      const { error } = await sb
        .from("ministry_exam_results")
        .delete()
        .eq("id", id);

      if (error) throw error;
      return;
    }

    demo.set(
      "examResults",
      demo.get("examResults").filter((x) => x.id !== id),
    );

    demo.set(
      "subjectMarks",
      demo.get("subjectMarks").filter((x) => x.result_id !== id),
    );
  },

  // ----- MINISTRY EXAMINATION REGISTRATION -----

  async ministryRegs() {
    if (sb) {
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
        `,
        )
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data;
    }

    return demo.get("ministryRegs").slice().reverse();
  },

  async addMinistryReg(r) {
    if (sb) {
      const { data, error } = await sb
        .from("ministry_exam_registrations")
        .insert(r)
        .select()
        .single();

      if (error) throw error;
      return data;
    }

    const items = demo.get("ministryRegs");

    const duplicate = items.some(
      (x) =>
        x.registration_id === r.registration_id &&
        x.academic_year === r.academic_year,
    );

    if (duplicate) {
      throw new Error(
        "This student is already registered for that academic year.",
      );
    }

    const candidateExists = items.some(
      (x) =>
        x.candidate_number === r.candidate_number &&
        x.academic_year === r.academic_year,
    );

    if (candidateExists) {
      throw new Error(
        "That candidate number is already being used in this academic year.",
      );
    }

    demo.set("ministryRegs", [
      ...items,
      {
        id: uid(),
        status: "registered",
        created_at: new Date().toISOString(),
        ...r,
      },
    ]);
  },

  async updateMinistryRegStatus(id, status) {
    if (sb) {
      const { error } = await sb
        .from("ministry_exam_registrations")
        .update({
          status,
          updated_at: new Date().toISOString(),
        })
        .eq("id", id);

      if (error) throw error;
      return;
    }

    demo.set(
      "ministryRegs",
      demo.get("ministryRegs").map((x) => (x.id === id ? { ...x, status } : x)),
    );
  },
};
