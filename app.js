// FutureVerse - Local rule-based guidance
// No ChatGPT or external AI API.

const BACKEND_URL = "";

const $ = id => document.getElementById(id);

let currentStep = 0;
let interests = [];
let strengths = [];
let goal = "impact";

const toast = msg => {
  const t = $("toast");
  if (!t) return;
  t.textContent = msg;
  t.classList.add("show");
  setTimeout(() => t.classList.remove("show"), 2600);
};

// Guest mode
if ($("userLabel")) $("userLabel").textContent = "Guest mode";

function showStep(n) {
  currentStep = n;

  document.querySelectorAll(".form-step").forEach((el, i) => {
    el.classList.toggle("active", i === n);
  });

  document.querySelectorAll(".step").forEach((el, i) => {
    el.classList.toggle("active", i === n);
    el.classList.toggle("done", i < n);
  });

  if ($("progressText")) $("progressText").textContent = `STEP ${n + 1} OF 4`;
  if ($("progressPct")) $("progressPct").textContent = `${(n + 1) * 25}%`;
  if ($("progressBar")) $("progressBar").style.width = `${(n + 1) * 25}%`;

  if ($("backBtn")) $("backBtn").disabled = n === 0;

  if ($("nextBtn")) {
    $("nextBtn").innerHTML = n === 3
      ? 'Create my roadmap <span>✦</span>'
      : 'Continue <span>→</span>';
  }
}

function bindMulti(id, list, max = 8) {
  document.querySelectorAll(`#${id} .choice`).forEach(btn => {
    btn.addEventListener("click", () => {
      const val = btn.dataset.value;
      const arr = list === interests ? interests : strengths;

      if (arr.includes(val)) {
        arr.splice(arr.indexOf(val), 1);
        btn.classList.remove("selected");
      } else {
        if (arr.length >= max) {
          toast(`Choose up to ${max} options.`);
          return;
        }
        arr.push(val);
        btn.classList.add("selected");
      }

      if (list === interests && $("selectionCount")) {
        $("selectionCount").textContent = `${interests.length} / ${max} selected`;
      }
    });
  });
}

bindMulti("interestChoices", interests, 4);
bindMulti("strengthChoices", strengths, 5);

document.querySelectorAll("#goalChoices .direction").forEach(btn => {
  btn.onclick = () => {
    document.querySelectorAll("#goalChoices .direction").forEach(item => {
      item.classList.remove("selected");
    });
    btn.classList.add("selected");
    goal = btn.dataset.value;
  };
});

// Continue button
if ($("nextBtn")) {
  $("nextBtn").addEventListener("click", event => {
    event.preventDefault();

    if (currentStep === 0) {
      if (
        !$("studentName")?.value.trim() ||
        !$("age")?.value ||
        !$("education")?.value
      ) {
        toast("Please complete the three fields first.");
        return;
      }
    }

    if (currentStep === 1 && interests.length === 0) {
      toast("Choose at least one interest.");
      return;
    }

    if (currentStep < 3) {
      showStep(currentStep + 1);
    } else {
      generateRoadmap();
    }
  });
}

if ($("backBtn")) {
  $("backBtn").onclick = () => {
    if (currentStep > 0) showStep(currentStep - 1);
  };
}

// Career catalogue
const catalog = {
  technology: [
    ["Software developer", "Build websites, apps and tools that solve real problems.", "Coding · logic · teamwork", "⌘"],
    ["Cybersecurity analyst", "Help protect digital systems and information.", "Networks · security · careful thinking", "◈"],
    ["Data analyst", "Find patterns in information and explain what they mean.", "Maths · data · communication", "▥"]
  ],
  science: [
    ["Research scientist", "Investigate questions and develop evidence-based knowledge.", "Scientific method · maths · patience", "⚛"],
    ["Biotechnologist", "Explore how biology can support health, food and the environment.", "Biology · lab skills · research", "❋"],
    ["Science communicator", "Make complex discoveries understandable to others.", "Science · writing · creativity", "✧"]
  ],
  business: [
    ["Entrepreneur", "Spot a problem and develop a useful product or service.", "Planning · finance · communication", "↗"],
    ["Product manager", "Help teams shape products around people's needs.", "Leadership · research · organisation", "◫"],
    ["Financial analyst", "Study financial information to support decisions.", "Maths · analysis · ethics", "▤"]
  ],
  creative: [
    ["UX/UI designer", "Design digital experiences that are useful and intuitive.", "Visual thinking · empathy · prototyping", "✳"],
    ["Animator / digital artist", "Tell stories and communicate ideas through visuals.", "Art · storytelling · digital tools", "✦"],
    ["Content strategist", "Plan clear, engaging information for different audiences.", "Writing · research · creativity", "▧"]
  ],
  health: [
    ["Healthcare professional", "Support people's health through a suitable clinical pathway.", "Biology · empathy · steady learning", "♡"],
    ["Public health specialist", "Help communities improve health through education and research.", "Science · communication · statistics", "✚"],
    ["Biomedical engineer", "Connect engineering and health technology.", "Physics · design · problem-solving", "⌁"]
  ],
  people: [
    ["Teacher / educator", "Help others understand ideas and build confidence.", "Communication · patience · subject knowledge", "◎"],
    ["Psychology researcher", "Study how people think, learn and behave.", "Research · listening · statistics", "◉"],
    ["Social impact professional", "Work with communities on social challenges.", "Empathy · organisation · communication", "♡"]
  ],
  engineering: [
    ["Mechanical engineer", "Design and improve machines, products and systems.", "Physics · design · maths", "⌁"],
    ["Robotics engineer", "Combine hardware and software to build robotic systems.", "Coding · electronics · problem-solving", "⚙"],
    ["Civil engineer", "Plan and develop infrastructure and public spaces.", "Maths · physics · teamwork", "⌂"]
  ],
  environment: [
    ["Environmental scientist", "Study ecosystems and help address environmental challenges.", "Biology · data · field research", "❋"],
    ["Renewable energy engineer", "Explore cleaner ways to produce and use energy.", "Physics · engineering · systems thinking", "☼"],
    ["Conservation specialist", "Support biodiversity and sustainable natural resource use.", "Ecology · research · communication", "♧"]
  ]
};

// Roadmaps
const roadmaps = {
  impact: [
    ["Explore a real-world issue", "Choose one issue you care about. Read two reliable introductions and write down what you still want to know."],
    ["Build people-centred skills", "Practise listening, clear communication and evidence-based thinking through a school or community activity."],
    ["Try a small contribution", "Join a club, volunteer appropriately or create a small awareness or research project with guidance."],
    ["Review possible pathways", "Compare relevant courses, entry requirements and career experiences from trusted institutions."]
  ],
  innovation: [
    ["Choose a problem to solve", "Notice a small everyday problem and describe who experiences it and why it matters."],
    ["Learn a maker skill", "Try beginner coding, design, electronics, writing or prototyping based on your interests."],
    ["Create a mini-project", "Make a simple prototype, presentation, artwork or demonstration and ask for constructive feedback."],
    ["Build a portfolio", "Keep examples of projects, what you learned and how you improved them."]
  ],
  independence: [
    ["Set a learning target", "Choose one useful skill and define a realistic weekly practice goal."],
    ["Practise consistently", "Use free, reputable learning resources and record your progress."],
    ["Create proof of skill", "Complete a small project that demonstrates what you can do."],
    ["Explore opportunities", "Research courses, scholarships, internships or supervised experiences appropriate to your age and stage."]
  ],
  mastery: [
    ["Go deeper into one topic", "Choose a topic you enjoy and make a list of questions to investigate."],
    ["Learn the foundations", "Study the basics using textbooks, courses and trusted educational resources."],
    ["Practise and explain", "Solve problems or create a short explanation that teaches the idea to someone else."],
    ["Find expert perspectives", "Explore university course pages, talks, books or mentors with a trusted adult's support."]
  ]
};

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[char]));
}

function profileLabel() {
  if (interests.includes("technology") || interests.includes("engineering")) return "The Builder";
  if (interests.includes("creative")) return "The Creator";
  if (interests.includes("people") || interests.includes("health")) return "The Connector";
  if (interests.includes("science") || interests.includes("environment")) return "The Explorer";
  return "The Opportunity Seeker";
}

function generateRoadmap() {
  const name = $("studentName").value.trim();

  $("resultTitle").innerHTML =
    `Your possibilities, <span class="gradient-text">${escapeHtml(name)}.</span>`;

  $("resultIntro").textContent =
    `A starting roadmap based on your interests in ${interests.map(item => item.replace("-", " ")).join(", ")}. Explore these options and adjust as you learn.`;

  const matched = interests.flatMap(item => catalog[item] || []).slice(0, 4);

  $("careerCards").innerHTML = matched.map(career => `
    <article class="career-card">
      <div class="career-icon">${career[3]}</div>
      <h3>${escapeHtml(career[0])}</h3>
      <p>${escapeHtml(career[1])}</p>
      <small>SKILLS TO EXPLORE: ${escapeHtml(career[2])}</small>
    </article>
  `).join("");

  $("roadmap").innerHTML = (roadmaps[goal] || roadmaps.impact).map((step, index) => `
    <div class="road-step">
      <div class="road-number">${String(index + 1).padStart(2, "0")}</div>
      <div>
        <h4>${escapeHtml(step[0])}</h4>
        <p>${escapeHtml(step[1])}</p>
      </div>
    </div>
  `).join("");

  $("profileName").textContent = profileLabel();
  $("profileSummary").textContent =
    `${name}, your selected interests and strengths suggest several directions to explore. Your current education stage is ${$("education").value}. These are possibilities, not a fixed prediction or assessment.`;

  $("profileTags").innerHTML = [...interests, ...strengths.slice(0, 3)]
    .map(item => `<span class="tag">${escapeHtml(item.replaceAll("-", " "))}</span>`)
    .join("");

  $("results").classList.remove("hidden");
  $("results").scrollIntoView({ behavior: "smooth" });
  toast("Your roadmap is ready!");
}

// Restart and print
if ($("restartBtn")) {
  $("restartBtn").onclick = () => {
    $("results").classList.add("hidden");
    interests = [];
    strengths = [];

    document.querySelectorAll(".choice.selected, .direction.selected").forEach(item => {
      item.classList.remove("selected");
    });

    if ($("selectionCount")) $("selectionCount").textContent = "0 / 4 selected";

    showStep(0);
    $("discover").scrollIntoView({ behavior: "smooth" });
  };
}

if ($("printBtn")) {
  $("printBtn").onclick = () => window.print();
}

// Verse Coach
const coachReply = question => {
  const s = question.toLowerCase();

  if (/study plan|schedule|timetable/.test(s)) {
    return "Here’s a simple starter plan: (1) Pick one topic and one clear goal. (2) Study for 25 minutes. (3) Take a 5-minute break. (4) Practise 3–5 questions. (5) Spend 5 minutes recalling what you learned. Tell me your subject and available study time to shape it.";
  }

  if (/quiz|test me|practice question/.test(s)) {
    return "Quick learning challenge: Explain the main idea of the topic in two sentences, then give one real-life example. If you tell me your subject and chapter, I can create a short topic-specific practice set.";
  }

  if (/explain|understand|difficult|confused/.test(s)) {
    return "Let’s make it easier. First, write the topic in one sentence. Then split it into: (1) key words, (2) the main rule or idea, and (3) one worked example. Send me the subject and exact topic, and I’ll guide you through those steps.";
  }

  if (/career|future|job|roadmap/.test(s)) {
    return "Start by comparing a career's everyday tasks, required education, useful skills and work environment. Try a small project related to it before deciding. Your interests can change, so keep more than one option open.";
  }

  if (/hello|hi\b|hey/.test(s)) {
    return "Hey! What are you learning today? I can help you structure a study session, break down a topic or practise recalling key ideas.";
  }

  return "Good question. I’m the starter FutureVerse learning assistant, powered by built-in guidance rules rather than a connected large language model. I can help with study planning, topic breakdowns, practice routines and career exploration. Try asking: “Make a study plan”, “Explain a topic” or “Quiz me”.";
};

function addBubble(message, type) {
  const body = $("chatBody");
  if (!body) return;

  const bubble = document.createElement("div");
  bubble.className = `bubble ${type}`;
  bubble.textContent = message;
  body.appendChild(bubble);
  body.scrollTop = body.scrollHeight;
}

if ($("chatForm")) {
  $("chatForm").onsubmit = event => {
    event.preventDefault();

    const question = $("chatInput").value.trim();
    if (!question) return;

    addBubble(question, "user");
    $("chatInput").value = "";

    setTimeout(() => addBubble(coachReply(question), "bot"), 350);
  };
}

document.querySelectorAll(".quick-prompts button").forEach(button => {
  button.onclick = () => {
    if (!$("chatInput") || !$("chatForm")) return;
    $("chatInput").value = button.textContent;
    $("chatForm").requestSubmit();
  };
});

// Feedback form
if ($("feedbackForm")) {
  $("feedbackForm").onsubmit = async event => {
    event.preventDefault();

    const payload = {
      name: $("feedbackName").value.trim(),
      email: $("feedbackEmail").value.trim(),
      message: $("feedbackMessage").value.trim()
    };

    if (!BACKEND_URL) {
      $("feedbackStatus").textContent =
        "Feedback form is ready, but email delivery is not active yet. Deploy the backend and set BACKEND_URL in app.js to send messages.";
      toast("Backend setup needed to send feedback.");
      return;
    }

    const button = $("feedbackForm").querySelector("button");
    button.disabled = true;
    button.textContent = "Sending…";

    try {
      const response = await fetch(`${BACKEND_URL}/api/feedback`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (!response.ok) throw new Error("Unable to send");

      $("feedbackStatus").textContent = "Thanks! Your feedback has been sent.";
      $("feedbackForm").reset();
      toast("Feedback sent!");
    } catch (error) {
      $("feedbackStatus").textContent =
        "Could not send right now. Please try again later.";
      toast("Message could not be sent.");
    } finally {
      button.disabled = false;
      button.innerHTML = 'Send feedback <span>↗</span>';
    }
  };
}

// Start website
showStep(0);

