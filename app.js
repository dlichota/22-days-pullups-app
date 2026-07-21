// Accessory exercises for each day in a block (Days 2-4)
const BLOCK_ACCESSORIES = [
  "Chinups",           // Day 2 of each block
  "Commando Pullups", // Day 3 of each block
  "Scap Pull Hangs"    // Day 4 of each block
];

// Percentages for pull-up volume on non-test days (Days 2-4)
const BLOCK_PERCENTS = [0.4, 0.5, 0.6]; // 40%, 50%, 60%

// Time-based exercises (no reps, just record time)
const TIME_BASED_EXERCISES = new Set(["Scap Pull Hangs", "Dead Hangs"]);

// Test days are the first day of each block: Days 1, 5, 9, 13, 17
const TEST_DAYS = [1, 5, 9, 13, 17];
// Final test days
const FINAL_TEST_DAYS = [21, 22];

const state = {
  // Store max for each test day (Days 1, 5, 9, 13, 17)
  testDayMaxes: {},
  // Store AMRAP for each test day
  testDayAmraps: {},
  // Store Day 1 total for Day 21 goal
  day1Total: null,
  // Track completed days
  completedDays: {},
  // Track scap pull hang times for each occurrence
  scapHangTimes: {}
};

// Service worker registration reference
let serviceWorkerRegistration = null;

function loadState() {
  const saved = localStorage.getItem("pullups22State");
  if (!saved) return;
  const parsed = JSON.parse(saved);
  state.testDayMaxes = parsed.testDayMaxes ?? {};
  state.testDayAmraps = parsed.testDayAmraps ?? {};
  state.day1Total = parsed.day1Total ?? null;
  state.completedDays = parsed.completedDays ?? {};
  state.scapHangTimes = parsed.scapHangTimes ?? {};
}

function saveState() {
  localStorage.setItem("pullups22State", JSON.stringify(state));
}

function roundReps(value) {
  return Math.round(value);
}

// Get the most recent test day max for a given day
function getLatestTestMax(day) {
  // Test days are: 1, 5, 9, 13, 17
  // For any day, find the most recent test day that has a recorded max
  const testDays = [17, 13, 9, 5, 1]; // Ordered from most recent to earliest
  for (const testDay of testDays) {
    if (testDay <= day && state.testDayMaxes[testDay] != null) {
      return state.testDayMaxes[testDay];
    }
  }
  return null; // No test day max recorded yet
}

// Get the most recent test day AMRAP for a given day
function getLatestTestAmrap(day) {
  const testDays = [17, 13, 9, 5, 1];
  for (const testDay of testDays) {
    if (testDay <= day && state.testDayAmraps[testDay] != null) {
      return state.testDayAmraps[testDay];
    }
  }
  return null;
}

// Get the current block number (1-5) for a given day
function getBlockNumber(day) {
  if (day <= 4) return 1;
  if (day <= 8) return 2;
  if (day <= 12) return 3;
  if (day <= 16) return 4;
  if (day <= 20) return 5;
  return null; // Days 21-22 are final tests
}

// Get the day within the current block (1-4)
function getDayInBlock(day) {
  const block = getBlockNumber(day);
  if (block === null) return null;
  return day - ((block - 1) * 4);
}

// Check if a day is a test day
function isTestDay(day) {
  return TEST_DAYS.includes(day) || FINAL_TEST_DAYS.includes(day);
}

// Check if a day is a final test day
function isFinalTestDay(day) {
  return FINAL_TEST_DAYS.includes(day);
}

// Check if a day is a regular test day (not final)
function isRegularTestDay(day) {
  return TEST_DAYS.includes(day);
}

function getDayPlan(day, max) {
  // For test days, we need to use the actual max from that test day
  const actualMax = isTestDay(day) && state.testDayMaxes[day] != null 
    ? state.testDayMaxes[day] 
    : max;
  
  // Day 1: Initial test day
  if (day === 1) {
    const amrap = state.testDayAmraps[1] ?? state.day1Amrap;
    const total = (actualMax != null && amrap != null) ? actualMax + amrap : null;
    return {
      title: "Testing Day",
      lines: [
        `Max pullups to failure (record this for Block 1)`,
        `Rest 2 minutes`,
        `5-minute pullup AMRAP (record total reps)`,
        total != null
          ? `Day 1 total: ${total} reps (goal for Day 21)`
          : `Record your results to see your Day 1 total`
      ]
    };
  }

  // Test days (Days 5, 9, 13, 17): Fresh max test for each new block
  if ([5, 9, 13, 17].includes(day)) {
    const block = getBlockNumber(day);
    const amrap = state.testDayAmraps[day];
    const displayAmrap = amrap != null ? ` + ${amrap} AMRAP` : "";
    return {
      title: "Testing Day",
      lines: [
        `Max pullups to failure (new baseline for Block ${block})`,
        `Rest 2 minutes`,
        `5-minute pullup AMRAP`,
        actualMax != null
          ? `Current max: ${actualMax}${displayAmrap}`
          : `Record your results to set your Block ${block} baseline`
      ]
    };
  }

  // Final Test Day 21: 5-minute AMRAP challenge
  if (day === 21) {
    return {
      title: "Final Test 1",
      lines: [
        `5-minute pullup AMRAP`,
        state.day1Total != null
          ? `Goal: Complete ${state.day1Total} reps within 5 minutes (no extra rest)`
          : `Goal: Beat your Day 1 total within 5 minutes`
      ]
    };
  }

  // Final Test Day 22: New max challenge
  if (day === 22) {
    const day1Max = state.testDayMaxes[1] || max;
    return {
      title: "Final Test 2",
      lines: [
        `New max pullups in 1 set`,
        day1Max != null
          ? `Goal: Reach at least ${roundReps(day1Max * 1.5)} reps (1.5x your Day 1 max)`
          : `Goal: Reach at least 1.5x your Day 1 max`
      ]
    };
  }

  // Non-test days (Days 2-4, 6-8, 10-12, 14-16, 18-20)
  const block = getBlockNumber(day);
  const dayInBlock = getDayInBlock(day); // 2, 3, or 4
  const latestMax = getLatestTestMax(day);
  
  if (latestMax == null) {
    return {
      title: "Non-testing Day",
      lines: [
        `Save your baseline from the most recent test day to generate this workout.`
      ]
    };
  }

  // Get the accessory and percentage for this day in the block
  const accessory = BLOCK_ACCESSORIES[dayInBlock - 2]; // 0, 1, or 2
  const pct = BLOCK_PERCENTS[dayInBlock - 2]; // 0.4, 0.5, or 0.6
  const multiplier = 1 + pct;

  // Time-based exercises (no reps, just record time)
  const isTimeBased = TIME_BASED_EXERCISES.has(accessory);
  
  // For scap pull hangs, show the previous time if available
  const scapHangKey = `day${day}`;
  const previousTime = state.scapHangTimes[scapHangKey];
  const scapHangLine = isTimeBased && accessory === "Scap Pull Hangs"
    ? previousTime
      ? `Scap pull hangs: hang for max time (previous: ${previousTime}s, aim for +5s)`
      : `Scap pull hangs: hang for max time and note it (aim for +5s each session)`
    : `${accessory}: ${2 * latestMax} total reps, rest/pause, not to failure`;

  return {
    title: "Non-testing Day",
    lines: [
      scapHangLine,
      `Rest 2 minutes`,
      `Pullups: ${roundReps(latestMax * multiplier)} total reps, rest/pause, not to failure`
    ]
  };
}

function renderSummary() {
  const summary = document.getElementById("baselineSummary");
  const completedCount = Object.values(state.completedDays).filter(Boolean).length;
  document.getElementById("completedCount").textContent = `${completedCount} / 22`;

  // Find current day
  let currentDay = 1;
  for (let i = 1; i <= 22; i++) {
    if (!state.completedDays[i]) {
      currentDay = i;
      break;
    }
    if (i === 22) currentDay = 22;
  }
  document.getElementById("currentDay").textContent = currentDay;

  // Get the latest max for the current day
  const latestMax = getLatestTestMax(currentDay);

  if (!latestMax && currentDay > 1) {
    summary.innerHTML = `<p>No baseline saved yet. Complete your most recent test day to generate workouts.</p>`;
    document.getElementById("todayWorkout").innerHTML = `<p>Save your baseline from the most recent test day to generate today's workout.</p>`;
    return;
  }

  if (!latestMax) {
    summary.innerHTML = `<p>No baseline saved yet.</p>`;
    document.getElementById("todayWorkout").innerHTML = `<p>Save your baseline to generate today's workout.</p>`;
    return;
  }

  // Build summary with all test day maxes
  let summaryHTML = `<p>Latest max: <strong>${latestMax}</strong> pullups.</p>`;
  
  // Show Day 1 total if available
  if (state.day1Total != null) {
    summaryHTML += `<p>Day 1 total: <strong>${state.day1Total}</strong> reps (goal for Day 21).</p>`;
  }
  
  // Show all recorded test day maxes
  const recordedMaxes = TEST_DAYS.filter(d => state.testDayMaxes[d] != null);
  if (recordedMaxes.length > 0) {
    summaryHTML += `<p>Test day maxes: `;
    summaryHTML += TEST_DAYS.map(d => state.testDayMaxes[d] ? `<strong>Day ${d}: ${state.testDayMaxes[d]}</strong>` : null).filter(Boolean).join(", ");
    summaryHTML += `</p>`;
  }

  summary.innerHTML = summaryHTML;
  
  const today = getDayPlan(currentDay, latestMax);
  document.getElementById("todayWorkout").innerHTML = `
    <h3>Day ${currentDay}: ${today.title}</h3>
    <ul>
      ${today.lines.map(line => `<li>${line}</li>`).join("")}
    </ul>
  `;
}

function renderPlan() {
  const list = document.getElementById("planList");
  
  // Check if we have any test day max
  const hasAnyMax = Object.values(state.testDayMaxes).some(v => v != null);
  
  if (!hasAnyMax) {
    list.innerHTML = `<p>Enter your Day 1 max to generate the full plan.</p>`;
    return;
  }

  list.innerHTML = "";

  for (let day = 1; day <= 22; day++) {
    const latestMax = getLatestTestMax(day);
    const workout = getDayPlan(day, latestMax);
    const card = document.createElement("div");
    card.className = `day-card ${state.completedDays[day] ? "completed" : ""}`;
    
    // For test days, show the recorded max if available
    const testMaxDisplay = isRegularTestDay(day) && state.testDayMaxes[day]
      ? ` (Max: ${state.testDayMaxes[day]})`
      : "";
    
    // For test days, also show AMRAP if available
    const testAmrapDisplay = isRegularTestDay(day) && state.testDayAmraps[day]
      ? ` (AMRAP: ${state.testDayAmraps[day]})`
      : "";
    
    card.innerHTML = `
      <h3>Day ${day}: ${workout.title}${testMaxDisplay}${testAmrapDisplay}</h3>
      ${workout.lines.map(line => `<p>${line}</p>`).join("")}
      <div class="day-actions">
        <button data-day="${day}" aria-label="${state.completedDays[day] ? 'Mark Day ' + day + ' as incomplete' : 'Mark Day ' + day + ' as complete'}">
          ${state.completedDays[day] ? "Completed" : "Mark complete"}
        </button>
      </div>
    `;
    list.appendChild(card);
  }

  // Add event listeners for marking days complete
  document.querySelectorAll("[data-day]").forEach(btn => {
    btn.addEventListener("click", () => {
      const day = Number(btn.dataset.day);
      state.completedDays[day] = !state.completedDays[day];
      saveState();
      renderSummary();
      renderPlan();
      checkTestDay();
    });
  });
}

// Function to show/hide test day input based on current day
function checkTestDay() {
  const currentDay = parseInt(document.getElementById("currentDay").textContent);
  const testDayInput = document.getElementById("testDayInput");
  
  if (!testDayInput) return;
  
  // Show test day input if current day is a regular test day (1, 5, 9, 13, 17)
  // and we don't have a max recorded for it yet
  if (isRegularTestDay(currentDay) && !state.testDayMaxes[currentDay]) {
    testDayInput.style.display = "block";
    document.getElementById("testDayNumber").textContent = `Day ${currentDay}`;
    document.getElementById("testDayMaxInput").value = "";
    document.getElementById("testDayAmrapInput").value = "";
    document.getElementById("testDayMaxInput").focus();
  } else {
    testDayInput.style.display = "none";
  }
}

document.getElementById("saveMaxBtn").addEventListener("click", () => {
  const maxValue = Number(document.getElementById("maxPullups").value);
  if (!maxValue || maxValue < 1) {
    alert("Enter a valid max pullups count.");
    return;
  }

  const amrapRaw = document.getElementById("day1Amrap").value;
  const amrapValue = Number(amrapRaw);
  if (amrapRaw === "" || Number.isNaN(amrapValue) || amrapValue < 0) {
    alert("Enter a valid Day 1 AMRAP rep count (0 or more).");
    return;
  }

  // Save Day 1 data
  state.testDayMaxes[1] = maxValue;
  state.testDayAmraps[1] = amrapValue;
  state.day1Total = maxValue + amrapValue;
  saveState();
  renderSummary();
  renderPlan();
  checkTestDay();
});

// Add test day input section for recording results on test days
const testDayHTML = `
  <div id="testDayInput" style="display: none; margin-top: 1rem; padding: 1rem; background: #f8f9fa; border: 1px solid #dee2e6; border-radius: 0.25rem;">
    <h3 id="testDayNumber">Day X</h3>
    <p>Record your test day results:</p>
    <div class="form-group">
      <label for="testDayMaxInput">Max pullups to failure</label>
      <input id="testDayMaxInput" type="number" min="1" max="100" placeholder="e.g. 12" aria-label="Max pullups to failure" />
    </div>
    <div class="form-group">
      <label for="testDayAmrapInput">5-minute AMRAP reps</label>
      <input id="testDayAmrapInput" type="number" min="0" max="300" placeholder="e.g. 15" aria-label="5-minute AMRAP reps" />
    </div>
    <button id="saveTestDayBtn" aria-label="Save test day results">Save Results</button>
    <button id="cancelTestDayBtn" aria-label="Cancel" style="margin-left: 0.5rem;">Cancel</button>
  </div>
`;

// Insert test day input after the setup section
const setupSection = document.getElementById("setup-section");
if (setupSection) {
  setupSection.insertAdjacentHTML('afterend', testDayHTML);
}

// Save test day results
document.getElementById("saveTestDayBtn").addEventListener("click", () => {
  const currentDay = parseInt(document.getElementById("currentDay").textContent);
  const maxValue = Number(document.getElementById("testDayMaxInput").value);
  const amrapValue = Number(document.getElementById("testDayAmrapInput").value);

  if (!maxValue || maxValue < 1) {
    alert("Enter a valid max pullups count.");
    return;
  }

  if (Number.isNaN(amrapValue) || amrapValue < 0) {
    alert("Enter a valid AMRAP rep count (0 or more).");
    return;
  }

  // Save the test day results
  state.testDayMaxes[currentDay] = maxValue;
  state.testDayAmraps[currentDay] = amrapValue;
  
  // If this is Day 1, also update day1Total
  if (currentDay === 1) {
    state.day1Total = maxValue + amrapValue;
  }
  
  saveState();
  
  // Hide the input and clear values
  document.getElementById("testDayInput").style.display = "none";
  document.getElementById("testDayMaxInput").value = "";
  document.getElementById("testDayAmrapInput").value = "";
  
  renderSummary();
  renderPlan();
});

document.getElementById("cancelTestDayBtn").addEventListener("click", () => {
  document.getElementById("testDayInput").style.display = "none";
  document.getElementById("testDayMaxInput").value = "";
  document.getElementById("testDayAmrapInput").value = "";
});

document.getElementById("resetBtn").setAttribute('aria-label', 'Reset all progress and start over');
document.getElementById("resetBtn").addEventListener("click", () => {
  if (!confirm("Reset all saved progress?")) return;
  state.testDayMaxes = {};
  state.testDayAmraps = {};
  state.day1Total = null;
  state.completedDays = {};
  state.scapHangTimes = {};
  saveState();
  document.getElementById("maxPullups").value = "";
  document.getElementById("day1Amrap").value = "";
  document.getElementById("testDayInput").style.display = "none";
  document.getElementById("testDayMaxInput").value = "";
  document.getElementById("testDayAmrapInput").value = "";
  renderSummary();
  renderPlan();
});

const installBtn = document.getElementById("installBtn");
if (installBtn) {
  installBtn.setAttribute('aria-label', 'Install this app to your device');
}

// Add update button to header for PWA users
const updateBtn = document.getElementById("updateBtn");

// Add update button to header for PWA users
const headerActions = document.querySelector(".header-actions");
if (headerActions && !document.getElementById("updateBtn")) {
  const newUpdateBtn = document.createElement("button");
  newUpdateBtn.id = "updateBtn";
  newUpdateBtn.textContent = "Update";
  newUpdateBtn.setAttribute('aria-label', 'Check for app updates');
  newUpdateBtn.style.display = "none";
  headerActions.prepend(newUpdateBtn);
}

loadState();
if (state.testDayMaxes[1] != null) {
  document.getElementById("maxPullups").value = state.testDayMaxes[1];
}
if (state.testDayAmraps[1] != null) {
  document.getElementById("day1Amrap").value = state.testDayAmraps[1];
}
renderSummary();
renderPlan();
checkTestDay();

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
          const btn = document.getElementById("updateBtn");
          if (btn) btn.style.display = "";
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
if (updateBtn) {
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
}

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
