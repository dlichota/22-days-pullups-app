const ACCESSORIES = [
  "Chinups",
  "Commando Pullups",
  "Scap Pull Hangs",
  "Mixed Grip Pullups",
  "Negative Pullups",
  "Dead Hangs"
];

const TIME_BASED_EXERCISES = new Set(["Scap Pull Hangs", "Dead Hangs"]);

const PERCENT_ROTATION = [0.4, 0.5, 0.6];

const state = {
  baselineMax: null,
  day1Amrap: null,
  completedDays: {}
};

// Service worker registration reference
let serviceWorkerRegistration = null;

function loadState() {
  const saved = localStorage.getItem("pullups22State");
  if (!saved) return;
  const parsed = JSON.parse(saved);
  state.baselineMax = parsed.baselineMax ?? null;
  state.day1Amrap = parsed.day1Amrap ?? null;
  state.completedDays = parsed.completedDays ?? {};
}

function saveState() {
  localStorage.setItem("pullups22State", JSON.stringify(state));
}

function roundReps(value) {
  return Math.round(value);
}

function getDay1Total() {
  if (state.baselineMax == null || state.day1Amrap == null) return null;
  return state.baselineMax + state.day1Amrap;
}

function getDayPlan(day, max) {
  if (day === 1) {
    const total = getDay1Total();
    return {
      title: "Testing Day",
      lines: [
        `Max pullups to failure`,
        `Rest 2 minutes`,
        `5-minute pullup AMRAP`,
        total != null
          ? `Day 1 total: ${total} reps (recorded for Day 21)`
          : `Record your Day 1 total for Day 21`
      ]
    };
  }

  if (day === 21) {
    const total = getDay1Total();
    return {
      title: "Final Test 1",
      lines: [
        `5-minute pullup AMRAP`,
        total != null
          ? `Goal: beat your Day 1 total of ${total} reps inside 5 minutes`
          : `Goal: beat your Day 1 test-day total inside 5 minutes`
      ]
    };
  }

  if (day === 22) {
    return {
      title: "Final Test 2",
      lines: [
        `New max pullups in 1 set`,
        `Goal: reach at least 1.5x your Day 1 max`
      ]
    };
  }

  // Handle days 2-20
  const isBlockOne = day <= 4;
  const accessoryIndex = isBlockOne ? day - 2 : (day - 5) % ACCESSORIES.length;
  const pctIndex = isBlockOne ? day - 2 : (day - 5) % PERCENT_ROTATION.length;
  const accessory = ACCESSORIES[accessoryIndex];
  const pct = PERCENT_ROTATION[pctIndex];
  const multiplier = 1 + pct;

  // Time-based exercises (no reps, just record time)
  const isTimeBased = TIME_BASED_EXERCISES.has(accessory);
  const accessoryLine = isTimeBased
    ? `${accessory}: hang for max time and note it`
    : `${accessory}: ${2 * max} total reps, rest/pause, not to failure`;

  return {
    title: "Non-testing Day",
    lines: [
      accessoryLine,
      `Rest 2 minutes`,
      `Pullups: ${roundReps(max * multiplier)} total reps, rest/pause, not to failure`
    ]
  };
}

function renderSummary() {
  const summary = document.getElementById("baselineSummary");
  const completedCount = Object.values(state.completedDays).filter(Boolean).length;
  document.getElementById("completedCount").textContent = `${completedCount} / 22`;

  let currentDay = 1;
  for (let i = 1; i <= 22; i++) {
    if (!state.completedDays[i]) {
      currentDay = i;
      break;
    }
    if (i === 22) currentDay = 22;
  }
  document.getElementById("currentDay").textContent = currentDay;

  if (!state.baselineMax) {
    summary.innerHTML = `<p>No baseline saved yet.</p>`;
    document.getElementById("todayWorkout").innerHTML = `<p>Save your baseline to generate today's workout.</p>`;
    return;
  }

  const total = getDay1Total();
  summary.innerHTML = `
    <p>Baseline max saved: <strong>${state.baselineMax}</strong> pullups.</p>
    ${state.day1Amrap != null ? `<p>Day 1 AMRAP: <strong>${state.day1Amrap}</strong> reps.</p>` : ""}
    ${total != null ? `<p>Day 1 total: <strong>${total}</strong> reps.</p>` : ""}
  `;
  const today = getDayPlan(currentDay, state.baselineMax);
  document.getElementById("todayWorkout").innerHTML = `
    <h3>Day ${currentDay}: ${today.title}</h3>
    <ul>
      ${today.lines.map(line => `<li>${line}</li>`).join("")}
    </ul>
  `;
}

function renderPlan() {
  const list = document.getElementById("planList");
  if (!state.baselineMax) {
    list.innerHTML = `<p>Enter your Day 1 max to generate the full plan.</p>`;
    return;
  }

  list.innerHTML = "";

  for (let day = 1; day <= 22; day++) {
    const workout = getDayPlan(day, state.baselineMax);
    const card = document.createElement("article");
    card.className = `day-card ${state.completedDays[day] ? "completed" : ""}`;
    card.innerHTML = `
      <h3>Day ${day}: ${workout.title}</h3>
      ${workout.lines.map(line => `<p>${line}</p>`).join("")}
      <div class="day-actions">
        <button data-day="${day}" aria-label="${state.completedDays[day] ? 'Mark Day ' + day + ' as incomplete' : 'Mark Day ' + day + ' as complete'}">
          ${state.completedDays[day] ? "Completed" : "Mark complete"}
        </button>
      </div>
    `;
    list.appendChild(card);
  }

  document.querySelectorAll("[data-day]").forEach(btn => {
    btn.addEventListener("click", () => {
      const day = Number(btn.dataset.day);
      state.completedDays[day] = !state.completedDays[day];
      saveState();
      renderSummary();
      renderPlan();
    });
  });
}

document.getElementById("saveMaxBtn").addEventListener("click", () => {
  const maxValue = Number(document.getElementById("maxPullups").value);
  if (!maxValue || maxValue < 1) {
    alert("Enter a valid Day 1 max.");
    return;
  }

  const amrapRaw = document.getElementById("day1Amrap").value;
  const amrapValue = Number(amrapRaw);
  if (amrapRaw === "" || Number.isNaN(amrapValue) || amrapValue < 0) {
    alert("Enter a valid Day 1 AMRAP rep count (0 or more).");
    return;
  }

  state.baselineMax = maxValue;
  state.day1Amrap = amrapValue;
  saveState();
  renderSummary();
  renderPlan();
});

document.getElementById("resetBtn").setAttribute('aria-label', 'Reset all progress and start over');
document.getElementById("resetBtn").addEventListener("click", () => {
  if (!confirm("Reset all saved progress?")) return;
  state.baselineMax = null;
  state.day1Amrap = null;
  state.completedDays = {};
  saveState();
  document.getElementById("maxPullups").value = "";
  document.getElementById("day1Amrap").value = "";
  renderSummary();
  renderPlan();
});

const installBtn = document.getElementById("installBtn");
if (installBtn) {
  installBtn.setAttribute('aria-label', 'Install this app to your device');
}

// Add update button to header for PWA users
const updateBtn = document.createElement("button");
updateBtn.id = "updateBtn";
updateBtn.className = "ghost-btn";
updateBtn.textContent = "Update";
updateBtn.setAttribute('aria-label', 'Check for app updates');
updateBtn.style.display = "none";
const headerActions = document.querySelector(".header-actions");
if (headerActions) {
  headerActions.prepend(updateBtn);
}

loadState();
if (state.baselineMax != null) {
  document.getElementById("maxPullups").value = state.baselineMax;
}
if (state.day1Amrap != null) {
  document.getElementById("day1Amrap").value = state.day1Amrap;
}
renderSummary();
renderPlan();

// ---- PWA: service worker registration ----
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("sw.js").then(reg => {
      serviceWorkerRegistration = reg;
      checkForUpdates(reg);
    }).catch(err => {
      console.error("Service worker registration failed:", err);
    });
  });
}

// Check for service worker updates and show update button if available
function checkForUpdates(registration) {
  if (!registration) return;

  registration.update().catch(() => {});

  registration.addEventListener("updatefound", () => {
    const newWorker = registration.installing;
    newWorker.addEventListener("statechange", () => {
      if (newWorker.state === "installed") {
        if (navigator.serviceWorker.controller) {
          // New update available
          updateBtn.style.display = "";
        }
      }
    });
  });

  // Check for updates periodically
  setInterval(() => {
    registration.update().catch(() => {});
  }, 1000 * 60 * 60); // Every hour
}

// Trigger update when button is clicked
updateBtn.addEventListener("click", () => {
  if (!serviceWorkerRegistration || !navigator.serviceWorker.controller) return;
  
  updateBtn.textContent = "Updating...";
  updateBtn.disabled = true;
  
  // Send skipWaiting message to the waiting service worker
  serviceWorkerRegistration.waiting?.postMessage({ type: "SKIP_WAITING" });
  
  // Reload the page to use the new service worker
  setTimeout(() => {
    window.location.reload();
  }, 1000);
});

// ---- PWA: install prompt ----
let deferredInstallPrompt = null;

window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  deferredInstallPrompt = event;
  if (installBtn) installBtn.hidden = false;
});

if (installBtn) {
  installBtn.addEventListener("click", async () => {
    if (!deferredInstallPrompt) return;
    installBtn.hidden = true;
    deferredInstallPrompt.prompt();
    await deferredInstallPrompt.userChoice;
    deferredInstallPrompt = null;
  });
}

window.addEventListener("appinstalled", () => {
  if (installBtn) installBtn.hidden = true;
  deferredInstallPrompt = null;
});
