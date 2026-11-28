// BITWODED Online Ministry Mock Examination
// These are original sample practice questions,
// not official Ministry examination questions.

const mockQuestionBank = {
  6: {
    Mathematics: [
      {
        q: "What is 125 + 275?",
        options: ["300", "350", "400", "450"],
        answer: 2,
        explain: "125 + 275 = 400.",
      },
      {
        q: "What is 3/4 of 20?",
        options: ["5", "10", "15", "18"],
        answer: 2,
        explain: "20 ÷ 4 × 3 = 15.",
      },
      {
        q: "A rectangle is 6 cm long and 4 cm wide. What is its area?",
        options: ["10 cm²", "20 cm²", "24 cm²", "30 cm²"],
        answer: 2,
        explain: "Area = length × width = 24 cm².",
      },
      {
        q: "Which number is a multiple of 9?",
        options: ["28", "36", "40", "50"],
        answer: 1,
        explain: "36 = 9 × 4.",
      },
    ],

    English: [
      {
        q: "Choose the correct plural of 'child'.",
        options: ["childs", "childes", "children", "childrens"],
        answer: 2,
        explain: "'Children' is the plural form.",
      },
      {
        q: "Which word is an adjective in 'The small bird sings'?",
        options: ["The", "small", "bird", "sings"],
        answer: 1,
        explain: "'Small' describes the bird.",
      },
      {
        q: "Choose the correct sentence.",
        options: [
          "She go to school.",
          "She goes to school.",
          "She going school.",
          "She gone school.",
        ],
        answer: 1,
        explain: "With 'she', the present simple verb is 'goes'.",
      },
      {
        q: "What is the opposite of 'ancient'?",
        options: ["Old", "Modern", "Historic", "Early"],
        answer: 1,
        explain: "'Modern' is the opposite of 'ancient'.",
      },
    ],

    Science: [
      {
        q: "Which part of a plant absorbs most water from soil?",
        options: ["Flower", "Leaf", "Root", "Fruit"],
        answer: 2,
        explain: "Roots absorb water and minerals.",
      },
      {
        q: "Which state of matter has a fixed shape and fixed volume?",
        options: ["Gas", "Liquid", "Solid", "Vapour"],
        answer: 2,
        explain: "A solid has a fixed shape and volume.",
      },
      {
        q: "Which organ pumps blood around the body?",
        options: ["Lung", "Heart", "Stomach", "Kidney"],
        answer: 1,
        explain: "The heart pumps blood.",
      },
      {
        q: "Which is a source of light?",
        options: ["Moon", "Mirror", "Sun", "Book"],
        answer: 2,
        explain: "The Sun produces its own light.",
      },
    ],
  },

  8: {
    Mathematics: [
      {
        q: "Solve: 3x + 5 = 20.",
        options: ["3", "5", "7", "15"],
        answer: 1,
        explain: "3x = 15, so x = 5.",
      },
      {
        q: "What is 15% of 200?",
        options: ["15", "20", "30", "45"],
        answer: 2,
        explain: "0.15 × 200 = 30.",
      },
      {
        q: "What is the sum of the interior angles of a triangle?",
        options: ["90°", "180°", "270°", "360°"],
        answer: 1,
        explain: "The interior angles of a triangle total 180°.",
      },
      {
        q: "Simplify the ratio 12:18.",
        options: ["2:3", "3:4", "4:5", "6:9"],
        answer: 0,
        explain: "Divide both terms by 6 to get 2:3.",
      },
    ],

    English: [
      {
        q: "Choose the correct passive form: 'The teacher marks the tests.'",
        options: [
          "The tests marked the teacher.",
          "The tests are marked by the teacher.",
          "The tests is marked by the teacher.",
          "The teacher is marked.",
        ],
        answer: 1,
        explain: "Present simple passive uses am/is/are + past participle.",
      },
      {
        q: "Which is a synonym of 'accurate'?",
        options: ["Correct", "Careless", "Unclear", "Late"],
        answer: 0,
        explain: "'Correct' is a synonym of 'accurate'.",
      },
      {
        q: "Choose the correctly punctuated sentence.",
        options: [
          "Where are you.",
          "Where are you?",
          "where are you?",
          "Where are you,",
        ],
        answer: 1,
        explain: "A direct question ends with a question mark.",
      },
      {
        q: "In 'Although it rained, we played', the word 'Although' is a:",
        options: ["Noun", "Conjunction", "Verb", "Adjective"],
        answer: 1,
        explain: "'Although' connects clauses.",
      },
    ],

    Science: [
      {
        q: "What is the chemical symbol for sodium?",
        options: ["S", "So", "Na", "N"],
        answer: 2,
        explain: "The chemical symbol for sodium is Na.",
      },
      {
        q: "Which process do green plants use to make food?",
        options: ["Respiration", "Photosynthesis", "Digestion", "Evaporation"],
        answer: 1,
        explain: "Plants make food through photosynthesis.",
      },
      {
        q: "What is the SI unit of force?",
        options: ["Joule", "Watt", "Newton", "Pascal"],
        answer: 2,
        explain: "Force is measured in newtons.",
      },
      {
        q: "Which particle has a negative electric charge?",
        options: ["Proton", "Neutron", "Electron", "Nucleus"],
        answer: 2,
        explain: "Electrons carry a negative electric charge.",
      },
    ],
  },
};

let activeMockQuestions = [];

$("startMock").onclick = () => {
  const grade = $("mockGrade").value;
  const subject = $("mockSubject").value;

  activeMockQuestions = mockQuestionBank[grade][subject];

  $("mockExamArea").innerHTML = `
    <form id="mockForm" class="card" style="margin-top:16px">
      <h3>Grade ${grade} — ${subject}</h3>

      <p class="small">
        Practice examination · ${activeMockQuestions.length} questions ·
        1 mark each
      </p>

      ${activeMockQuestions
        .map(
          (q, i) => `
        <fieldset style="
          border:1px solid var(--line);
          border-radius:10px;
          margin:12px 0;
          padding:14px
        ">
          <legend><b>${i + 1}. ${q.q}</b></legend>

          ${q.options
            .map(
              (option, j) => `
            <label class="chk">
              <input
                type="radio"
                name="q${i}"
                value="${j}"
                required
              >
              ${option}
            </label>
          `,
            )
            .join("")}
        </fieldset>
      `,
        )
        .join("")}

      <button class="btn dark" type="submit">
        Submit answers
      </button>
    </form>

    <div id="mockResult" aria-live="polite"></div>
  `;

  $("mockForm").onsubmit = (e) => {
    e.preventDefault();

    const data = new FormData(e.target);
    let score = 0;

    const review = activeMockQuestions
      .map((q, i) => {
        const chosen = Number(data.get("q" + i));
        const correct = chosen === q.answer;

        if (correct) score++;

        return `
        <li style="margin-bottom:16px">
          <b>${i + 1}. ${correct ? "Correct" : "Incorrect"}</b>

          <p>Your answer: ${q.options[chosen]}</p>

          <p>Correct answer: ${q.options[q.answer]}</p>

          <p><b>Explanation:</b> ${q.explain}</p>
        </li>
      `;
      })
      .join("");

    const percentage = Math.round((score / activeMockQuestions.length) * 100);

    $("mockResult").innerHTML = `
      <div class="card" style="margin-top:16px">
        <h3>Your examination result</h3>

        <h2>${score}/${activeMockQuestions.length}</h2>

        <p>Percentage: ${percentage}%</p>

        <h3>Answer review</h3>

        <ol>
          ${review}
        </ol>

        <button class="btn dark" type="button" id="retryMock">
          Try again
        </button>
      </div>
    `;

    $("mockForm").classList.add("hidden");

    $("retryMock").onclick = () => {
      $("startMock").click();
    };

    $("mockResult").scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };
};
