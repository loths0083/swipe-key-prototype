import { initializeApp } from "https://www.gstatic.com/firebasejs/11.0.1/firebase-app.js";
import {
  getFirestore,
  doc,
  setDoc,
} from "https://www.gstatic.com/firebasejs/11.0.1/firebase-firestore.js";
import { firebaseConfig } from "./firebase.js";

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

let threshold = 37.8;
let condition = "swipe";
let trialType = "prac";
let blockNumber = 1;
let currentPage = 1;
let activeField = null;
let internalClipboard = "";
let participantId = null;

const userData = {};

async function saveData(collectionName, data) {
  let docName = "";
  if (collectionName == "trial")
    docName =
      `${participantId}_b${data.block_no}${data.condition}` +
      `_tk${data.task}_${data.trial_type}_tr${data.trial_no}`;
  else docName = participantId.toString();
  try {
    await setDoc(doc(db, collectionName, docName), data);
    console.log("Data successfully saved to collection:", collectionName);
  } catch (e) {
    console.error("Error saving data: ", e);
  }
}

const taskState = {
  1: {
    running: false,
    timerButtonState: "start",
    startTime: null,
    elapsed: 0,
    trialStart: null,
    actionCount: 0,
    actionChain: [],
    completed: new Set(),
    lastActionTime: null,
  },
  2: {
    running: false,
    timerButtonState: "start",
    startTime: null,
    elapsed: 0,
    trialStart: null,
    actionCount: 0,
    actionChain: [],
    completed: new Set(),
    lastActionTime: null,
  },
};

const swipeKey = document.getElementById("swipe-trigger-key");
const swipeLabel = document.getElementById("swipe-label");

function resetScrollPosition() {
  if (currentPage === 6)
      return;
  if (window.scrollX !== 0 || window.scrollY !== 0) window.scrollTo(0, 0);
  if (document.body.scrollLeft !== 0 || document.body.scrollTop !== 0) {
    document.body.scrollLeft = 0;
    document.body.scrollTop = 0;
  }
}

function updateViewportLayout() {
  const viewport = window.visualViewport;
  if (!viewport) return;

  resetScrollPosition();

  const keyboardInset =
    window.innerHeight - viewport.height - viewport.offsetTop;
  const navigationGap = keyboardInset > 120 ? 0 : 58;
  swipeKey.style.top = `${viewport.offsetTop + viewport.height - swipeKey.offsetHeight - navigationGap}px`;
  swipeKey.style.bottom = "auto";
  swipeKey.style.left = `${viewport.offsetLeft + (document.body.classList.contains("left-handed") ? 18 : viewport.width - swipeKey.offsetWidth - 18)}px`;
  swipeKey.style.right = "auto";
}

if (window.visualViewport) {
  window.visualViewport.addEventListener("resize", updateViewportLayout);
  window.visualViewport.addEventListener("scroll", updateViewportLayout);
  window.addEventListener("resize", updateViewportLayout);
  updateViewportLayout();
}

window.addEventListener("scroll", resetScrollPosition);
document.body.addEventListener("scroll", resetScrollPosition);

let focusLayoutGeneration = 0;
function isTextEntry(element) {
  return (
    element instanceof HTMLTextAreaElement ||
    (element instanceof HTMLInputElement && element.type === "text")
  );
}

document.addEventListener("focusin", (event) => {
  if (!isTextEntry(event.target)) return;

  const generation = ++focusLayoutGeneration;
  updateViewportLayout();
  let frames = 0;
  function pollLayout() {
    if (
      generation !== focusLayoutGeneration ||
      !isTextEntry(document.activeElement)
    )
      return;
    resetScrollPosition();
    updateViewportLayout();
    frames += 1;
    if (frames < 30) requestAnimationFrame(pollLayout);
  }
  requestAnimationFrame(pollLayout);
});

document.addEventListener("focusout", () => {
  setTimeout(() => {
    if (!isTextEntry(document.activeElement)) {
      focusLayoutGeneration += 1;
      updateViewportLayout();
    }
  }, 200);
});

document.addEventListener("gesturestart", (event) => event.preventDefault());
document.addEventListener("gesturechange", (event) => event.preventDefault());

function showPage(pageNumber) {
  document
    .querySelectorAll(".page")
    .forEach((page) => page.classList.remove("active"));
  const page = document.querySelector(`[data-page="${pageNumber}"]`);
  if (page) page.classList.add("active");
  currentPage = pageNumber;
  syncTimerButtons();
  swipeKey.classList.toggle(
    "visible",
    condition !== "menu" &&
      (pageNumber === 3 || pageNumber === 4 || pageNumber === 5),
  );
  if (document.activeElement instanceof HTMLElement)
    document.activeElement.blur();
  updateViewportLayout();
}

document.querySelectorAll("[data-go]").forEach((button) => {
  button.addEventListener("click", () => showPage(Number(button.dataset.go)));
});

const susLabels = [
  "我想我會經常使用這個系統。",
  "我發現這個系統過於複雜。",
  "我認為這個系統使用起來很容易。",
  "我認為我需要技術人員的幫助才能使用這個系統。",
  "我發現這個系統很好地集成了各種功能。",
  "我認為這個系統中存在大量的不一致。",
  "我想大多數用戶能很快學會使用該系統。",
  "我發現這個系統使用起來很彆扭。",
  "我使用這個系統時, 感到很有信心。",
  "在使用這個系統之前, 我需要學習很多知識。",
];

const susContainer = document.getElementById("sus-questions");
susLabels.forEach((label, index) => {
  const question = document.createElement("div");
  question.className = "sus-question";
  question.innerHTML =
    `<p>${index + 1}. ${label}</p>` +
    [1, 2, 3, 4, 5]
      .map(
        (value) =>
          `<label><input type="radio" name="sus-${index}" value="${value}" required><span>${value}</span></label>`,
      )
      .join("");
  susContainer.appendChild(question);
});

document
  .getElementById("pre-questionnaire")
  .addEventListener("submit", (event) => {
    event.preventDefault();
    participantId = Date.now();
    userData.participant_id = participantId;
    userData.gender =
      document.querySelector('input[name="gender"]:checked')?.value || "";
    userData.age_group = document.getElementById("age-group").value;
    userData.handedness =
      document.querySelector('input[name="handedness"]:checked')?.value || "";
    userData.first_mobile = document.getElementById("first-mobile").value;
    userData.exp = document.getElementById("experience").value;
    userData.addon =
      document.querySelector('input[name="addon"]:checked')?.value || "";
    userData.addon_name = document.getElementById("addon-text").value;
    userData.text_time = document.getElementById("text-time").value;
    userData.start_time = new Date();
    document.body.classList.toggle(
      "left-handed",
      userData.handedness === "left",
    );
    showPage(3);
  });

function syncConditionButtons() {
  document
    .querySelectorAll("#condition-button, .condition-button")
    .forEach((button) => {
      button.textContent = condition;
    });
  swipeKey.classList.toggle(
    "visible",
    condition !== "menu" &&
      (currentPage === 3 || currentPage === 4 || currentPage === 5),
  );
  updateViewportLayout();
}

document
  .querySelectorAll("#condition-button, .condition-button")
  .forEach((button) => {
    button.addEventListener("click", () => {
      if (condition === "swipe") {
        condition = "menu";
      } else {
        condition = "swipe";
      }
      syncConditionButtons();
    });
  });

function syncTrialButtons() {
  document
    .querySelectorAll("#trial-button, .trial-button")
    .forEach((button) => {
      button.textContent = trialType === "prac" ? "練習" : "測試";
    });
}

document.querySelectorAll("#trial-button, .trial-button").forEach((button) => {
  button.addEventListener("click", () => {
    trialType = trialType === "prac" ? "test" : "prac";
    syncTrialButtons();
  });
});

function getTaskNumber() {
  return currentPage === 3 ? 1 : 2;
}

function syncBlockButtons() {
  document.querySelectorAll(".block-button").forEach((button) => {
    button.textContent = `區塊 ${blockNumber}`;
    button.setAttribute("aria-label", `切換區塊編號，目前區塊 ${blockNumber}`);
  });
}

document.querySelectorAll(".block-button").forEach((button) => {
  button.addEventListener("click", () => {
    blockNumber = blockNumber === 1 ? 2 : 1;
    syncBlockButtons();
  });
});

function resetTask(taskNumber) {
  const state = taskState[taskNumber];
  state.running = false;
  state.timerButtonState = "start";
  state.startTime = null;
  state.elapsed = 0;
  state.trialStart = null;
  state.actionCount = 0;
  state.actionChain = [];
  state.completed.clear();
  state.lastActionTime = null;

  document
    .querySelectorAll(
      `.answer-field[data-task="${taskNumber}"], .paste-field[data-task="${taskNumber}"]`,
    )
    .forEach((field) => {
      if (taskNumber === 1) {
        field.value = ["供求", "天才", "功過"][Number(field.dataset.row)];
      } else {
        field.value = "";
      }
      field.readOnly = true;
    });
  document
    .querySelectorAll(taskNumber === 1 ? "#timer-task1" : ".timer-task2")
    .forEach((display) => {
      display.textContent = "00:00.0";
    });
  syncTimerButtons();
}

function startTask(taskNumber) {
  const state = taskState[taskNumber];
  const now = Date.now();
  state.running = true;
  state.timerButtonState = "stop";
  state.startTime = now;
  state.trialStart = now;
  state.lastActionTime = now;
  document
    .querySelectorAll(
      `.answer-field[data-task="${taskNumber}"], .paste-field[data-task="${taskNumber}"], .copy-source`,
    )
    .forEach((field) => {
      field.readOnly = false;
    });
  syncTimerButtons();
}

function stopTask(taskNumber) {
  const state = taskState[taskNumber];
  if (!state.running) return;

  state.elapsed += Date.now() - state.startTime;
  state.running = false;
  state.timerButtonState = "reset";
  state.startTime = null;

  document
    .querySelectorAll(
      `.answer-field[data-task="${taskNumber}"], .paste-field[data-task="${taskNumber}"], .copy-source`,
    )
    .forEach((field) => {
      field.readOnly = true;
    });

  updateTimerDisplay(taskNumber);
  syncTimerButtons();
}

function syncTimerButtons() {
  document
    .querySelectorAll("#timer-button, .timer-button")
    .forEach((button) => {
      const pageNumber = Number(button.closest(".page").dataset.page);
      const taskNumber = pageNumber === 3 ? 1 : 2;
      const state = taskState[taskNumber];
      const labels = { start: "開始", stop: "停止", reset: "重置" };
      button.textContent = labels[state.timerButtonState];
      button.classList.remove("timer-start", "timer-stop", "timer-reset");
      button.classList.add(`timer-${state.timerButtonState}`);
    });
}

document.querySelectorAll("#timer-button, .timer-button").forEach((button) => {
  button.addEventListener("click", () => {
    const taskNumber = getTaskNumber();
    const state = taskState[taskNumber];
    if (state.timerButtonState === "start") {
      startTask(taskNumber);
    } else if (state.timerButtonState === "stop") {
      stopTask(taskNumber);
    } else {
      resetTask(taskNumber);
    }
  });
});

function updateTimerDisplay(taskNumber) {
  const state = taskState[taskNumber];
  const elapsed =
    state.elapsed + (state.running ? Date.now() - state.startTime : 0);
  const minutes = Math.floor(elapsed / 60000);
  const seconds = Math.floor((elapsed % 60000) / 1000);
  const tenths = Math.floor((elapsed % 1000) / 100);
  const text = `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}.${tenths}`;
  document
    .querySelectorAll(taskNumber === 1 ? "#timer-task1" : ".timer-task2")
    .forEach((display) => {
      display.textContent = text;
    });
}

setInterval(() => {
  [1, 2].forEach(updateTimerDisplay);
}, 100);

let pointerStartX = 0;
let pointerStartY = 0;
let pointerMoved = false;
let currentAction = null;

swipeKey.addEventListener("pointerdown", (event) => {
  if (condition === "menu") return;
  pointerStartX = event.clientX;
  pointerStartY = event.clientY;
  pointerMoved = false;
  currentAction = null;
  swipeKey.setPointerCapture(event.pointerId);
});

swipeKey.addEventListener("pointermove", (event) => {
  if (condition === "menu" || (!pointerStartX && !pointerStartY)) return;
  const deltaX = event.clientX - pointerStartX;
  const deltaY = event.clientY - pointerStartY;
  const distance = Math.hypot(deltaX, deltaY);
  if (distance > 2) pointerMoved = true;
  swipeKey.classList.remove("swiping-top", "swiping-bottom", "swiping-left");
  swipeLabel.textContent = "Swipe";
  currentAction = null;
  if (distance <= threshold) return;
  const angle = Math.atan2(deltaY, deltaX) * (180 / Math.PI);
  if (angle > -150 && angle < -30) {
    currentAction = "copy";
    swipeLabel.textContent = "複製";
    swipeKey.classList.add("swiping-top");
  } else if (angle > 30 && angle < 150) {
    currentAction = "paste";
    swipeLabel.textContent = "貼上";
    swipeKey.classList.add("swiping-bottom");
  } else {
    currentAction = "selectAll";
    swipeLabel.textContent = "全選";
    swipeKey.classList.add("swiping-left");
  }
});

swipeKey.addEventListener("pointerup", () => {
  if (condition !== "menu" && pointerMoved) {
    const taskNumber = getTaskNumber();
    taskState[taskNumber].actionCount += 1;
  }
  if (currentAction) executeAction(currentAction);
  pointerStartX = 0;
  pointerStartY = 0;
  pointerMoved = false;
  currentAction = null;
  swipeKey.classList.remove("swiping-top", "swiping-bottom", "swiping-left");
  setTimeout(() => {
    swipeLabel.textContent = "Swipe";
  }, 500);
});

function logAction(actionType, taskNumber = getTaskNumber()) {
  const state = taskState[taskNumber];
  const now = Date.now();
  const timeTaken = now - state.lastActionTime;
  state.actionChain.push({
    action_type: actionType,
    time_taken_ms: timeTaken,
    timestamp: new Date(now),
  });
  state.lastActionTime = now;
}

function executeAction(action) {
  if (!activeField) {
    activeField = document.querySelector(
      ".page.active textarea:not([readonly])",
    );
  }
  if (!activeField) return;

  if (action === "selectAll") {
    activeField.focus();
    activeField.select();
  } else if (action === "copy") {
    let selected = "";
    if (activeField) {
      const start = activeField.selectionStart;
      const end = activeField.selectionEnd;
      if (
        typeof start === "number" &&
        typeof end === "number" &&
        start !== end
      ) {
        selected = activeField.value.substring(start, end);
      }
    }
    if (!selected) {
      selected = window.getSelection()?.toString() || "";
    }
    if (selected) {
      internalClipboard = selected;
      navigator.clipboard?.writeText(selected).catch(() => {});
    }
  } else if (action === "paste") {
    activeField.focus();
    const start = activeField.selectionStart;
    const end = activeField.selectionEnd;
    activeField.setRangeText(internalClipboard, start, end, "end");
    activeField.dispatchEvent(new Event("input", { bubbles: true }));
  }
  logAction(action);
  swipeLabel.textContent =
    action === "copy" ? "複製" : action === "paste" ? "貼上" : "全選";
}

function isTaskTextField(field) {
  return (
    field instanceof HTMLTextAreaElement &&
    field.matches(".answer-field, .paste-field, .copy-source")
  );
}

function getTaskNumberForField(field) {
  if (field.matches(".answer-field, .paste-field"))
    return Number(field.dataset.task);
  return 2;
}

function recordNativeMenuAction(actionType, taskNumber) {
  if (condition !== "menu") return;
  const state = taskState[taskNumber];
  if (!state.running) return;
  state.actionCount += 1;
  logAction(actionType, taskNumber);
}

const fullySelectedFields = new WeakSet();
let lastSelectionField = null;
document
  .querySelectorAll(".answer-field, .paste-field, .copy-source")
  .forEach((field) => {
    field.addEventListener("focus", () => {
      activeField = field;
    });
    field.addEventListener("blur", () => {
      fullySelectedFields.delete(field);
      if (lastSelectionField === field) lastSelectionField = null;
    });
    field.addEventListener("copy", () => {
      recordNativeMenuAction("copy", getTaskNumberForField(field));
    });
    if (!field.classList.contains("copy-source")) {
      field.addEventListener("paste", () => {
        recordNativeMenuAction("paste", getTaskNumberForField(field));
      });
    }
    field.addEventListener("input", () => checkCompletion(field));
  });

document.addEventListener("copy", (event) => {
  if (isTaskTextField(event.target)) return;
  const selection = window.getSelection();
  const anchor = selection?.anchorNode;
  const anchorElement =
    anchor instanceof Element ? anchor : anchor?.parentElement;
  if (!selection || selection.isCollapsed || !anchorElement?.closest(".source"))
    return;
  recordNativeMenuAction("copy", getTaskNumber());
});

document.addEventListener("selectionchange", () => {
  if (condition !== "menu") {
    if (lastSelectionField) fullySelectedFields.delete(lastSelectionField);
    lastSelectionField = null;
    return;
  }

  const field = document.activeElement;
  if (lastSelectionField && lastSelectionField !== field) {
    fullySelectedFields.delete(lastSelectionField);
  }
  if (!isTaskTextField(field)) {
    lastSelectionField = null;
    return;
  }
  lastSelectionField = field;

  const isFullySelected =
    field.value.length > 0 &&
    field.selectionStart === 0 &&
    field.selectionEnd === field.value.length;
  if (!isFullySelected) {
    fullySelectedFields.delete(field);
    return;
  }
  if (fullySelectedFields.has(field)) return;

  fullySelectedFields.add(field);
  recordNativeMenuAction("selectAll", getTaskNumberForField(field));
});

function checkCompletion(field) {
  if (!field.dataset.task) return;
  const taskNumber = Number(field.dataset.task);
  const state = taskState[taskNumber];
  if (!state.running) return;
  const rowIndex = Number(field.dataset.row);
  let expected;

  if (taskNumber === 1) {
    expected = field.dataset.answer;
  } else {
    const sourceFields = [...document.querySelectorAll(".copy-source")];
    expected = sourceFields[rowIndex]?.value || "";
  }

  if (field.value !== expected || state.completed.has(rowIndex)) return;
  state.completed.add(rowIndex);
  const endTime = Date.now();
  const startTime = state.trialStart;
  const duration = endTime - startTime;
  const stage = `trial${rowIndex + 1}`;

  const taskDescription =
    taskNumber === 1
      ? "複製左側的文字，並貼在右側的文字的中間，使左側成為完整的四字成語。"
      : "從第四頁複製一個文字方塊中的文字，並貼上至第五頁中相應位置的文字方塊。";
  const denominator = taskNumber === 1 ? 2 : 3;

  const trialRecord = {
    participant_id: participantId,
    technique: "SwipeKey",
    condition: condition,
    trial_no: rowIndex + 1,
    block_no: blockNumber,
    task_description: taskDescription,
    user_response: field.value,
    trial_start_time: new Date(startTime),
    trial_end_time: new Date(endTime),
    trial_duration_ms: duration,
    accuracy: state.actionCount === 0 ? 0 : denominator / state.actionCount,
    action_count: state.actionCount,
    action_chain: [...state.actionChain],
    task: taskNumber,
    trial_type: trialType,
  };

  saveData("trial", trialRecord);
  state.trialStart = endTime;
  state.lastActionTime = endTime;
  if (state.completed.size === 3) stopTask(taskNumber);
  state.actionCount = 0;
  state.actionChain = [];
}

document
  .getElementById("post-questionnaire")
  .addEventListener("submit", (event) => {
    event.preventDefault();
    const values = susLabels.map((_, index) => {
      return Number(
        document.querySelector(`input[name="sus-${index}"]:checked`)?.value,
      );
    });
    if (values.some((value) => !value)) {
      alert("請完成所有 SUS 題目。");
      return;
    }
    let susRaw = 0;
    values.forEach((value, index) => {
      susRaw += index % 2 === 0 ? value - 1 : 5 - value;
      userData[`sus_q${index + 1}`] = value;
    });
    userData.sus_score = susRaw * 2.5;
    userData.qa1 = document.getElementById("qa1").value || "";
    userData.qa2 = document.getElementById("qa2").value || "";
    userData.end_time = new Date();
    saveData("participant", { ...userData });
    showPage(7);
  });

// const copySource = [
//   "Lorem ipsum dolor sit amet, consectetur adipiscing elit.",
//   "Suspendisse potenti. Vestibulum ante ipsum primis in faucibus orci luctus et ultrices posuere cubilia curae.",
//   "Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.",
// ];

const copySource = [];
document.querySelectorAll(".copy-source").forEach((field) => {
  copySource.push(field.value);
});

document.querySelectorAll(".copy-source").forEach((field, index) => {
  field.addEventListener("input", () => {
    field.value = copySource[index];
  });
});
