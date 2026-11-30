const STORAGE_KEY = "bloomwell_dashboard_v1";

const DEFAULT_HABITS = [
  { id: "h1", text: "Used a reusable bottle all day", category: "both", done: true },
  { id: "h2", text: "Walked or biked instead of a short drive", category: "both", done: true },
  { id: "h3", text: "Ate a colorful plant-rich meal", category: "both", done: true },
  { id: "h4", text: "15-min outdoor sunlight & fresh air break", category: "health", done: false },
  { id: "h5", text: "Unplugged chargers & screens before sleep", category: "eco", done: false },
];

const ECO_HEALTH_FACTS = [
  "Walking 3 km instead of driving saves ~0.6 kg CO₂ and boosts mood endorphins!",
  "Using a reusable bottle prevents ~150+ single-use plastic bottles a year.",
  "Swapping just 2 meals a week to plant-forward bowls lowers food emissions and adds fiber.",
  "15 minutes in green parks lowers cortisol (stress) levels noticeably.",
  "Air-drying laundry saves household energy and keeps your favorite clothes lasting longer.",
];

const MOOD_NOTES = {
  blooming: "Blooming energy! Great moment for a sunny walk or watering your plants.",
  calm: "Calm and steady like warm matcha. Keep sipping water gently today.",
  cozy: "Cozy mode activated! Try 5 minutes of slow breathing or herbal tea.",
  sleepy: "Feeling sleepy? Dim screens early tonight and let your mind rest.",
};

const TIMEFRAME_DATA = {
  today: {
    title: "Weekly Eco & Health Rhythm",
    labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    eco: [65, 72, 68, 80, 75, 86, 78],
    health: [70, 74, 79, 76, 82, 88, 82],
    multiplier: 1,
    waterLabel: "today",
    carbonLabel: "today",
  },
  week: {
    title: "This Week's Eco & Health Rhythm",
    labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    eco: [68, 75, 74, 83, 79, 90, 84],
    health: [72, 78, 81, 79, 85, 91, 86],
    multiplier: 7,
    waterLabel: "this week",
    carbonLabel: "this week",
  },
  month: {
    title: "Monthly Eco & Health Progress",
    labels: ["Wk 1", "Wk 2", "Wk 3", "Wk 4"],
    eco: [64, 73, 81, 87],
    health: [69, 76, 82, 88],
    multiplier: 30,
    waterLabel: "this month",
    carbonLabel: "this month",
  },
};

function createDefaultState() {
  return {
    name: "Friend",
    waterCups: 6,
    plantMeals: 1,
    steps: 6500,
    mindfulMinutes: 20,
    mood: "blooming",
    timeframe: "today",
    activeView: "overview",
    factIndex: 0,
    habits: DEFAULT_HABITS.map((item) => ({ ...item })),
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultState();
    const parsed = JSON.parse(raw);
    const base = createDefaultState();
    return {
      ...base,
      ...parsed,
      habits: Array.isArray(parsed.habits) && parsed.habits.length > 0
        ? parsed.habits
        : base.habits,
    };
  } catch {
    return createDefaultState();
  }
}

function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota or private-mode restrictions
  }
}

let state = loadState();

// DOM References
const sidebar = document.querySelector("#sidebar");
const sidebarBackdrop = document.querySelector("#sidebar-backdrop");
const menuToggle = document.querySelector("#menu-toggle");
const sidebarClose = document.querySelector("#sidebar-close");
const navLinks = document.querySelectorAll(".nav-link");

const greetingTitle = document.querySelector("#greeting-title");
const todayDateEl = document.querySelector("#today-date");
const profileNameInput = document.querySelector("#profile-name-input");
const nameForm = document.querySelector("#name-form");

const mascotSpeech = document.querySelector("#mascot-speech");
const mascotMouth = document.querySelector("#mascot-mouth");
const ecoScoreLabel = document.querySelector("#eco-score-label");
const ecoScoreBar = document.querySelector("#eco-score-bar");
const healthScoreLabel = document.querySelector("#health-score-label");
const healthScoreBar = document.querySelector("#health-score-bar");
const bloomScoreValue = document.querySelector("#bloom-score-value");
const bloomRingCircle = document.querySelector("#bloom-ring-circle");

const statWater = document.querySelector("#stat-water");
const statWaterSub = document.querySelector("#stat-water-sub");
const statCarbon = document.querySelector("#stat-carbon");
const statCarbonSub = document.querySelector("#stat-carbon-sub");
const statSteps = document.querySelector("#stat-steps");
const statStepsSub = document.querySelector("#stat-steps-sub");
const statMindful = document.querySelector("#stat-mindful");

const rhythmChart = document.querySelector("#rhythm-chart");
const trendChartTitle = document.querySelector("#trend-chart-title");
const chartTooltip = document.querySelector("#chart-tooltip");
const impactDonut = document.querySelector("#impact-donut");
const donutTotal = document.querySelector("#donut-total");
const donutLegend = document.querySelector("#donut-legend");

const habitList = document.querySelector("#habit-list");
const habitsProgressText = document.querySelector("#habits-progress-text");
const habitForm = document.querySelector("#habit-form");
const newHabitInput = document.querySelector("#new-habit-input");
const newHabitCategory = document.querySelector("#new-habit-category");

const moodButtons = document.querySelectorAll(".mood-btn");
const moodNote = document.querySelector("#mood-note");
const timeframeButtons = document.querySelectorAll(".timeframe-btn");
const sidebarFact = document.querySelector("#sidebar-fact");
const btnNextFact = document.querySelector("#btn-next-fact");

// Calculations
function computeScores() {
  const ecoHabits = state.habits.filter((h) => h.category === "eco" || h.category === "both");
  const ecoDone = ecoHabits.filter((h) => h.done).length;
  const ecoHabitRatio = ecoHabits.length ? ecoDone / ecoHabits.length : 0.5;

  const healthHabits = state.habits.filter((h) => h.category === "health" || h.category === "both");
  const healthDone = healthHabits.filter((h) => h.done).length;
  const healthHabitRatio = healthHabits.length ? healthDone / healthHabits.length : 0.5;

  const stepCarbon = (state.steps / 1000) * 0.16; // ~0.16 kg CO2 per 1k car-free steps
  const mealCarbon = state.plantMeals * 0.9;
  const bottleCarbon = state.waterCups * 0.04;
  const habitCarbon = ecoDone * 0.15;
  const dailyCarbonKg = Number((stepCarbon + mealCarbon + bottleCarbon + habitCarbon).toFixed(1));

  const ecoScore = Math.min(
    100,
    Math.round(35 + ecoHabitRatio * 35 + Math.min(state.plantMeals, 3) * 8 + Math.min(state.steps / 10000, 1) * 14)
  );

  const healthScore = Math.min(
    100,
    Math.round(
      25 +
        healthHabitRatio * 25 +
        Math.min(state.waterCups / 8, 1) * 20 +
        Math.min(state.steps / 8000, 1) * 18 +
        Math.min(state.mindfulMinutes / 30, 1) * 12
    )
  );

  const bloomScore = Math.round((ecoScore + healthScore) / 2);

  return { ecoScore, healthScore, bloomScore, dailyCarbonKg, stepCarbon, mealCarbon, bottleCarbon, habitCarbon };
}

function getGreetingPrefix() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good Morning";
  if (hour < 18) return "Good Afternoon";
  return "Good Evening";
}

function formatTodayDate() {
  return new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
  });
}

function renderHeaderAndHero(scores) {
  const safeName = state.name.trim() || "Friend";
  greetingTitle.textContent = `${getGreetingPrefix()}, ${safeName}!`;
  todayDateEl.textContent = `${formatTodayDate()} • Kind to your body, gentle on Earth`;
  if (document.activeElement !== profileNameInput) {
    profileNameInput.value = state.name === "Friend" ? "" : state.name;
  }

  ecoScoreLabel.textContent = `${scores.ecoScore}%`;
  ecoScoreBar.style.width = `${scores.ecoScore}%`;
  healthScoreLabel.textContent = `${scores.healthScore}%`;
  healthScoreBar.style.width = `${scores.healthScore}%`;

  bloomScoreValue.textContent = scores.bloomScore;
  const circumference = 2 * Math.PI * 50; // r = 50 -> 314.16
  const offset = circumference * (1 - scores.bloomScore / 100);
  bloomRingCircle.style.strokeDashoffset = offset.toFixed(2);

  if (scores.bloomScore >= 85) {
    mascotSpeech.textContent = "Woohoo! Full bloom eco-health glow!";
    mascotMouth.setAttribute("d", "M61 81Q70 91 79 81");
  } else if (scores.bloomScore >= 65) {
    mascotSpeech.textContent = "Lovely progress! Keep growing gently!";
    mascotMouth.setAttribute("d", "M63 82Q70 89 77 82");
  } else {
    mascotSpeech.textContent = "Sip some water & take a cozy stretch!";
    mascotMouth.setAttribute("d", "M65 84Q70 86 75 84");
  }
}

function renderStatCards(scores) {
  const tf = TIMEFRAME_DATA[state.timeframe];
  const m = tf.multiplier;

  if (state.timeframe === "today") {
    statWater.textContent = `${state.waterCups} / 8 cups`;
    const bottlesSaved = Math.max(1, Math.round(state.waterCups / 2));
    statWaterSub.textContent = `Saved ${bottlesSaved} plastic bottle${bottlesSaved === 1 ? "" : "s"} today`;
  } else {
    const totalCups = state.waterCups * m;
    statWater.textContent = `${totalCups} cups`;
    statWaterSub.textContent = `Saved ~${Math.round(totalCups / 2)} plastic bottles ${tf.waterLabel}`;
  }

  const totalCarbon = (scores.dailyCarbonKg * m).toFixed(1);
  statCarbon.textContent = `${totalCarbon} kg`;
  const treeEquiv = (Number(totalCarbon) / 20).toFixed(2);
  statCarbonSub.textContent = `Like ${treeEquiv} cozy tree-years of absorption`;

  const totalSteps = state.steps * m;
  statSteps.textContent = totalSteps.toLocaleString("en-US");
  const kmWalked = ((totalSteps * 0.00075)).toFixed(1);
  statStepsSub.textContent = `${kmWalked} km car-free movement ${tf.carbonLabel}`;

  const totalMindful = state.mindfulMinutes * m;
  statMindful.textContent = `${totalMindful} min`;
}

function createSvgEl(tag, attrs = {}) {
  const el = document.createElementNS("http://www.w3.org/2000/svg", tag);
  Object.entries(attrs).forEach(([key, value]) => {
    el.setAttribute(key, String(value));
  });
  return el;
}

function renderRhythmChart(scores) {
  const tf = TIMEFRAME_DATA[state.timeframe];
  trendChartTitle.textContent = tf.title;
  rhythmChart.textContent = "";

  const labels = tf.labels;
  const ecoSeries = [...tf.eco];
  const healthSeries = [...tf.health];
  // Reflect live interactive today score on the last bar
  ecoSeries[ecoSeries.length - 1] = scores.ecoScore;
  healthSeries[healthSeries.length - 1] = scores.healthScore;

  const width = 600;
  const height = 240;
  const padLeft = 36;
  const padBottom = 32;
  const padTop = 18;
  const chartHeight = height - padTop - padBottom;
  const chartWidth = width - padLeft - 16;

  // Horizontal guide lines
  [25, 50, 75, 100].forEach((val) => {
    const y = padTop + chartHeight * (1 - val / 100);
    rhythmChart.appendChild(
      createSvgEl("line", {
        x1: padLeft,
        y1: y,
        x2: width - 16,
        y2: y,
        stroke: "#E6EFE3",
        "stroke-dasharray": "4 4",
        "stroke-width": 1.2,
      })
    );
    const label = createSvgEl("text", {
      x: padLeft - 8,
      y: y + 4,
      "text-anchor": "end",
      fill: "#7D9184",
      "font-size": 11,
      "font-weight": 700,
    });
    label.textContent = val;
    rhythmChart.appendChild(label);
  });

  const groupWidth = chartWidth / labels.length;
  const barWidth = Math.min(20, groupWidth * 0.28);
  const gap = 5;

  labels.forEach((day, idx) => {
    const centerX = padLeft + groupWidth * idx + groupWidth / 2;
    const ecoVal = ecoSeries[idx];
    const healthVal = healthSeries[idx];

    const ecoH = (ecoVal / 100) * chartHeight;
    const healthH = (healthVal / 100) * chartHeight;

    const ecoRect = createSvgEl("rect", {
      x: centerX - barWidth - gap / 2,
      y: padTop + chartHeight - ecoH,
      width: barWidth,
      height: ecoH,
      rx: 7,
      fill: "#52B788",
      style: "cursor: pointer; transition: opacity 0.2s ease;",
    });

    const healthRect = createSvgEl("rect", {
      x: centerX + gap / 2,
      y: padTop + chartHeight - healthH,
      width: barWidth,
      height: healthH,
      rx: 7,
      fill: "#FF8A7A",
      style: "cursor: pointer; transition: opacity 0.2s ease;",
    });

    const showTip = () => {
      chartTooltip.textContent = `${day}: Eco ${ecoVal}% • Health ${healthVal}%`;
      chartTooltip.hidden = false;
    };
    const hideTip = () => {
      chartTooltip.hidden = true;
    };

    [ecoRect, healthRect].forEach((bar) => {
      bar.addEventListener("mouseenter", showTip);
      bar.addEventListener("mouseleave", hideTip);
      bar.addEventListener("click", showTip);
    });

    rhythmChart.appendChild(ecoRect);
    rhythmChart.appendChild(healthRect);

    const dayLabel = createSvgEl("text", {
      x: centerX,
      y: height - 10,
      "text-anchor": "middle",
      fill: "#5E7365",
      "font-size": 12,
      "font-weight": 700,
    });
    dayLabel.textContent = day;
    rhythmChart.appendChild(dayLabel);
  });
}

function renderImpactDonut(scores) {
  const tf = TIMEFRAME_DATA[state.timeframe];
  const m = tf.multiplier;

  const segments = [
    { label: "Green Commute", value: Number((scores.stepCarbon * m).toFixed(1)), color: "#4CA973" },
    { label: "Plant Meals", value: Number((scores.mealCarbon * m).toFixed(1)), color: "#F4B942" },
    { label: "Reusable Bottle", value: Number((scores.bottleCarbon * m).toFixed(1)), color: "#4EAED3" },
    { label: "Eco Habits", value: Number((scores.habitCarbon * m).toFixed(1)), color: "#FF8474" },
  ];

  const total = segments.reduce((acc, s) => acc + s.value, 0) || 1;
  donutTotal.textContent = `${total.toFixed(1)} kg`;

  impactDonut.textContent = "";
  donutLegend.textContent = "";

  const radius = 64;
  const circumference = 2 * Math.PI * radius;
  let accumulated = 0;

  segments.forEach((seg) => {
    const fraction = seg.value / total;
    const dash = fraction * circumference;

    const circle = createSvgEl("circle", {
      cx: 90,
      cy: 90,
      r: radius,
      fill: "none",
      stroke: seg.color,
      "stroke-width": 24,
      "stroke-dasharray": `${dash.toFixed(2)} ${(circumference - dash).toFixed(2)}`,
      "stroke-dashoffset": (-accumulated * circumference).toFixed(2),
    });
    impactDonut.appendChild(circle);
    accumulated += fraction;

    const li = document.createElement("li");
    li.className = "donut-legend-item";

    const left = document.createElement("span");
    left.className = "donut-legend-left";

    const swatch = document.createElement("span");
    swatch.className = "donut-swatch";
    swatch.style.backgroundColor = seg.color;

    const name = document.createElement("span");
    name.textContent = seg.label;

    left.appendChild(swatch);
    left.appendChild(name);

    const val = document.createElement("strong");
    val.textContent = `${seg.value.toFixed(1)} kg`;

    li.appendChild(left);
    li.appendChild(val);
    donutLegend.appendChild(li);
  });
}

function renderHabits() {
  habitList.textContent = "";
  const completedCount = state.habits.filter((h) => h.done).length;
  habitsProgressText.textContent = `${completedCount} of ${state.habits.length} gentle habits completed today`;

  const categoryLabels = {
    both: "🌿 Eco + Health",
    eco: "🌍 Eco",
    health: "💗 Health",
  };

  state.habits.forEach((habit) => {
    const li = document.createElement("li");
    li.className = `habit-item${habit.done ? " completed" : ""}`;

    const label = document.createElement("label");
    label.className = "habit-label";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "habit-checkbox";
    checkbox.checked = habit.done;
    checkbox.addEventListener("change", () => {
      habit.done = checkbox.checked;
      saveState(state);
      renderAll();
    });

    const textSpan = document.createElement("span");
    textSpan.className = "habit-text";
    textSpan.textContent = habit.text;

    label.appendChild(checkbox);
    label.appendChild(textSpan);

    const meta = document.createElement("div");
    meta.className = "habit-meta";

    const badge = document.createElement("span");
    badge.className = "habit-badge";
    badge.textContent = categoryLabels[habit.category] || "✨ Habit";

    const delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.className = "habit-delete";
    delBtn.setAttribute("aria-label", `Remove ${habit.text}`);
    delBtn.textContent = "✕";
    delBtn.addEventListener("click", () => {
      state.habits = state.habits.filter((item) => item.id !== habit.id);
      saveState(state);
      renderAll();
    });

    meta.appendChild(badge);
    meta.appendChild(delBtn);

    li.appendChild(label);
    li.appendChild(meta);
    habitList.appendChild(li);
  });
}

function renderMoodAndFacts() {
  moodButtons.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.mood === state.mood);
  });
  moodNote.textContent = MOOD_NOTES[state.mood] || MOOD_NOTES.blooming;

  timeframeButtons.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.range === state.timeframe);
  });

  sidebarFact.textContent = ECO_HEALTH_FACTS[state.factIndex % ECO_HEALTH_FACTS.length];
}

function applyViewFilter() {
  navLinks.forEach((link) => {
    link.classList.toggle("active", link.dataset.view === state.activeView);
  });

  const categorizedItems = document.querySelectorAll("[data-category]");
  categorizedItems.forEach((el) => {
    if (state.activeView === "overview") {
      el.classList.remove("hidden-by-filter");
      return;
    }
    const categories = el.dataset.category.split(" ");
    const shouldShow = categories.includes(state.activeView);
    el.classList.toggle("hidden-by-filter", !shouldShow);
  });
}

function renderAll() {
  const scores = computeScores();
  renderHeaderAndHero(scores);
  renderStatCards(scores);
  renderRhythmChart(scores);
  renderImpactDonut(scores);
  renderHabits();
  renderMoodAndFacts();
  applyViewFilter();
}

// Sidebar mobile drawer helpers
function closeMobileSidebar() {
  sidebar.classList.remove("sidebar-open");
  sidebarBackdrop.hidden = true;
  menuToggle.setAttribute("aria-expanded", "false");
}

menuToggle.addEventListener("click", () => {
  const isOpen = sidebar.classList.toggle("sidebar-open");
  sidebarBackdrop.hidden = !isOpen;
  menuToggle.setAttribute("aria-expanded", String(isOpen));
});

sidebarClose.addEventListener("click", closeMobileSidebar);
sidebarBackdrop.addEventListener("click", closeMobileSidebar);

navLinks.forEach((link) => {
  link.addEventListener("click", (event) => {
    event.preventDefault();
    state.activeView = link.dataset.view || "overview";
    saveState(state);
    applyViewFilter();
    closeMobileSidebar();
  });
});

// Interactive Controls
nameForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const nextName = profileNameInput.value.trim();
  state.name = nextName || "Friend";
  saveState(state);
  renderAll();
});

document.querySelector("#btn-water-plus").addEventListener("click", () => {
  state.waterCups = Math.min(16, state.waterCups + 1);
  saveState(state);
  renderAll();
});

document.querySelector("#btn-water-minus").addEventListener("click", () => {
  state.waterCups = Math.max(0, state.waterCups - 1);
  saveState(state);
  renderAll();
});

document.querySelector("#btn-plant-meal").addEventListener("click", () => {
  state.plantMeals = Math.min(6, state.plantMeals + 1);
  saveState(state);
  renderAll();
});

document.querySelector("#btn-add-steps").addEventListener("click", () => {
  state.steps = Math.min(30000, state.steps + 500);
  saveState(state);
  renderAll();
});

document.querySelector("#btn-add-mindful").addEventListener("click", () => {
  state.mindfulMinutes = Math.min(180, state.mindfulMinutes + 5);
  saveState(state);
  renderAll();
});

habitForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = newHabitInput.value.trim();
  if (!text) return;

  state.habits.push({
    id: `h-${Date.now()}`,
    text,
    category: newHabitCategory.value,
    done: false,
  });
  newHabitInput.value = "";
  saveState(state);
  renderAll();
});

moodButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    state.mood = btn.dataset.mood || "blooming";
    saveState(state);
    renderMoodAndFacts();
  });
});

timeframeButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    state.timeframe = btn.dataset.range || "today";
    saveState(state);
    renderAll();
  });
});

btnNextFact.addEventListener("click", () => {
  state.factIndex = (state.factIndex + 1) % ECO_HEALTH_FACTS.length;
  saveState(state);
  renderMoodAndFacts();
});

document.querySelector("#btn-reset-day").addEventListener("click", () => {
  const keepName = state.name;
  state = createDefaultState();
  state.name = keepName;
  saveState(state);
  renderAll();
});

// Initial render
renderAll();