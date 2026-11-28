// ===== SCHOOL SETTINGS: edit this file to update the website =====
// Text shown in two languages is written as {en: "English", am: "አማርኛ"}.
const CFG = {
  // --- Contact ---
  phone: " ",
  email: "", // optional
  address: "", // e.g.
  mapEmbedUrl: "", // Google Maps > Share > Embed a map > copy the src="..." link
  hours: {
    en: "Monday to Friday, 8:00 am to 4:00 pm",
    am: "ሰኞ እስከ አርብ፣ ከጠዋቱ 2:00 እስከ ከሰዓት 10:00",
  },

  // --- Classes ---
  sections: ["A", "B"], // add "C" if a grade has more sections
  kg: ["KG1", "KG2", "KG3"],
  grades: [1, 2, 3, 4, 5, 6, 7, 8],
  examGrades: [6, 8], // ministry exam classes

  // --- Numbers on the front page (leave [] to hide the strip) ---
  stats: [
    // { n: 350, en: "Students", am: "ተማሪዎች" },
    // { n: 14,  en: "Teachers", am: "መምህራን" },
    // { n: 16,  en: "Classrooms", am: "የመማሪያ ክፍሎች" },
  ],

  // --- Message from the director (leave en and am empty to hide) ---
  director: { name: "", title: "", photo: "", en: "", am: "" },

  // --- Why families choose us (check these are true for your school, then edit freely) ---
  features: [
    {
      icon: "🤝",
      t: { en: "Caring teachers", am: "ተንከባካቢ መምህራን" },
      d: {
        en: "Every child is known by name and supported to learn.",
        am: "እያንዳንዱ ልጅ በስሙ ይታወቃል፣ ለመማርም ድጋፍ ያገኛል።",
      },
    },
    {
      icon: "🛡️",
      t: { en: "Safe campus", am: "ደህንነቱ የተጠበቀ ግቢ" },
      d: {
        en: "A supervised, respectful place for children to learn and play.",
        am: "ልጆች የሚማሩበትና የሚጫወቱበት በክትትል የሚመራ አክብሮት ያለበት ቦታ።",
      },
    },
    {
      icon: "🎯",
      t: { en: "Exam preparation", am: "የፈተና ዝግጅት" },
      d: {
        en: "Extra revision for Grades 6 and 8 before the ministry exams.",
        am: "ከሚኒስትሪ ፈተና በፊት ለ6ኛ እና 8ኛ ክፍል ተጨማሪ የክለሳ ትምህርት።",
      },
    },
    {
      icon: "📚",
      t: { en: "Strong foundations", am: "ጠንካራ መሠረት" },
      d: {
        en: "Reading, writing and mathematics from kindergarten up.",
        am: "ከመዋለ ሕጻናት ጀምሮ ንባብ፣ ጽሕፈትና ሂሳብ።",
      },
    },
    {
      icon: "⚽",
      t: { en: "Clubs and activities", am: "ክበባትና እንቅስቃሴዎች" },
      d: {
        en: "Reading, sports, music and culture after class.",
        am: "ከትምህርት በኋላ ንባብ፣ ስፖርት፣ ሙዚቃና ባህል።",
      },
    },
    {
      icon: "👪",
      t: { en: "Partnership with parents", am: "ከወላጆች ጋር ትብብር" },
      d: {
        en: "Families are welcome to talk with teachers about their child’s progress.",
        am: "ቤተሰቦች ስለ ልጃቸው እድገት ከመምህራን ጋር እንዲነጋገሩ ተቀባይነት አላቸው።",
      },
    },
  ],

  // --- School calendar (leave [] to hide) ---
  calendar: [
    // { date: { en: "Meskerem 1", am: "መስከረም 1" }, t: { en: "New school year begins", am: "አዲሱ የትምህርት ዘመን ይጀምራል" } },
  ],

  // --- Frequently asked questions ---
  faq: [
    {
      q: { en: "How do I register my child?", am: "ልጄን እንዴት አስመዘግባለሁ?" },
      a: {
        en: "Visit the school office with the documents listed above. Our registration staff will enter your child’s details and photos.",
        am: "ከላይ የተዘረዘሩትን ሰነዶች ይዘው ወደ ትምህርት ቤቱ ጽሕፈት ቤት ይምጡ። የምዝገባ ባለሙያዎቻችን የልጅዎን መረጃና ፎቶዎች ይመዘግባሉ።",
      },
    },
    {
      q: { en: "Which grades do you teach?", am: "የትኞቹን ክፍሎች ታስተምራላችሁ?" },
      a: {
        en: "Kindergarten (KG1 to KG3) and Grades 1 to 8.",
        am: "መዋለ ሕጻናት (KG1 እስከ KG3) እና ከ1ኛ እስከ 8ኛ ክፍል።",
      },
    },
    {
      q: {
        en: "How will I know my child’s section?",
        am: "የልጄን ምድብ እንዴት አውቃለሁ?",
      },
      a: {
        en: "After registration the school assigns a section (A or B) and the office will call you to confirm.",
        am: "ከምዝገባ በኋላ ትምህርት ቤቱ ምድብ (A ወይም B) ይመድባል፣ ጽሕፈት ቤቱም ለማረጋገጥ ይደውልልዎታል።",
      },
    },
    {
      q: {
        en: "What are the ministry exam classes?",
        am: "የሚኒስትሪ ፈተና ክፍሎች የትኞቹ ናቸው?",
      },
      a: {
        en: "Grades 6 and 8 sit national ministry exams and receive extra revision classes.",
        am: "6ኛ እና 8ኛ ክፍል ብሔራዊ የሚኒስትሪ ፈተና ይወስዳሉ፣ ተጨማሪ የክለሳ ትምህርትም ያገኛሉ።",
      },
    },
    {
      q: {
        en: "Is my child’s information kept private?",
        am: "የልጄ መረጃ ሚስጥራዊ ነው?",
      },
      a: {
        en: "Only authorized school staff can see registration details and photos.",
        am: "የምዝገባ መረጃና ፎቶዎችን ማየት የሚችሉት የተፈቀደላቸው የትምህርት ቤቱ ሠራተኞች ብቻ ናቸው።",
      },
    },
  ],

  // --- Past ministry exams for Grades 6 and 8 (shown on exams.html) ---
  // Put the PDF files in an "exams" folder next to index.html, or paste a Google Drive share link.
  // "year" is shown as written, e.g. "2016 E.C." Leave answers: "" if there is no answer file yet.

  exams: [
    {
      grade: 8,
      year: "2015 E.C.",
      subject: { en: "Amharic", am: "አማርኛ" },
      paper: "exams/amharic-2015.pdf",
      answers: "",
    },
    {
      grade: 8,
      year: "2015 E.C.",
      subject: { en: "Citizenship", am: "ዜግነት" },
      paper: "exams/citizenship-2015.pdf",
      answers: "",
    },
    {
      grade: 8,
      year: "2015 E.C.",
      subject: { en: "English", am: "እንግሊዝኛ" },
      paper: "exams/english-2015.pdf",
      answers: "",
    },
    {
      grade: 8,
      year: "2015 E.C.",
      subject: { en: "General Science", am: "አጠቃላይ ሳይንስ" },
      paper: "exams/general-science-2015.pdf",
      answers: "",
    },
    {
      grade: 8,
      year: "2015 E.C.",
      subject: { en: "Social Studies", am: "ማህበራዊ ጥናት" },
      paper: "exams/social-studies-2015.pdf",
      answers: "",
    },
    {
      grade: 8,
      year: "2016 E.C.",
      subject: { en: "Citizenship", am: "ዜግነት" },
      paper: "exams/cship-2016.pdf",
      answers: "",
    },
    {
      grade: 8,
      year: "2016 E.C.",
      subject: {
        en: "General Science and Social Studies",
        am: "አጠቃላይ ሳይንስ እና ማህበራዊ ጥናት",
      },
      paper: "exams/gs-ss-2016.pdf",
      answers: "",
    },
    {
      grade: 6,
      year: "2016 E.C.",
      subject: { en: "Amharic", am: "አማርኛ" },
      paper: "exams/grade-6/amharic-2016.pdf",
      answers: "",
    },
    {
      grade: 6,
      year: "2016 E.C.",
      subject: { en: "English", am: "እንግሊዝኛ" },
      paper: "exams/grade-6/english-2016.pdf",
      answers: "",
    },
    {
      grade: 6,
      year: "2016 E.C.",
      subject: { en: "Mathematics", am: "ሂሳብ" },
      paper: "exams/grade-6/mathematics-2016.pdf",
      answers: "",
    },
    {
      grade: 6,
      year: "2016 E.C.",
      subject: { en: "Science", am: "ሳይንስ" },
      paper: "exams/grade-6/science-2016.pdf",
      answers: "",
    },
  ],

  // --- Gallery and video (leave empty to hide) ---
  gallery: [], // e.g. [{src:"photos/gate.jpg", caption:"School gate"}]
  youtubeId: "", // the ID of an unlisted YouTube video
  videoFile: "", // or a small mp4 in this folder

  // --- Supabase (paste the two values you used before) ---
  supabaseUrl: "https://vgaznawcxlbdtkwfxjgf.supabase.co", // https://YOUR-PROJECT-ID.supabase.co
  supabaseKey: "sb_publishable_ycs7adRUfHgbzuk-nTLGqA_1a2nInG8", // the publishable key (sb_publishable_...)
};
