/* Interactive Buddy Mini-Demo (Click + Two-Finger / Touch Swipe + Interactive State) */

(() => {
  const demoPanel = document.querySelector("[data-demo-panel]");
  if (!demoPanel) return;

  const tabs = Array.from(demoPanel.querySelectorAll("[data-demo-tab]"));
  const views = Array.from(demoPanel.querySelectorAll("[data-demo-view]"));
  const tabOrder = ["workspace", "week", "clips"];
  let currentTab = "workspace";

  const activateTab = (tabName) => {
    if (!tabOrder.includes(tabName)) return;
    currentTab = tabName;
    tabs.forEach((t) => {
      const selected = t.dataset.demoTab === tabName;
      t.setAttribute("aria-selected", String(selected));
      t.tabIndex = selected ? 0 : -1;
    });
    views.forEach((v) => {
      v.classList.toggle("is-active", v.dataset.demoView === tabName);
    });
  };

  tabs.forEach((tab, idx) => {
    tab.addEventListener("click", () => activateTab(tab.dataset.demoTab));
    tab.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        e.preventDefault();
        const dir = e.key === "ArrowRight" ? 1 : -1;
        const next = tabs[(idx + dir + tabs.length) % tabs.length];
        next.focus();
        activateTab(next.dataset.demoTab);
      }
    });
  });

  // Two-finger trackpad horizontal swipe & touch swipe between tabs
  let wheelCooldown = false;
  demoPanel.addEventListener(
    "wheel",
    (e) => {
      if (Math.abs(e.deltaX) > 28 && Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
        e.preventDefault();
        if (wheelCooldown) return;
        wheelCooldown = true;
        const idx = tabOrder.indexOf(currentTab);
        const nextIdx =
          e.deltaX > 0
            ? Math.min(tabOrder.length - 1, idx + 1)
            : Math.max(0, idx - 1);
        activateTab(tabOrder[nextIdx]);
        window.setTimeout(() => {
          wheelCooldown = false;
        }, 360);
      }
    },
    { passive: false }
  );

  let touchStartX = 0;
  let touchStartY = 0;
  demoPanel.addEventListener(
    "touchstart",
    (e) => {
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
    },
    { passive: true }
  );

  demoPanel.addEventListener(
    "touchend",
    (e) => {
      const dx = e.changedTouches[0].clientX - touchStartX;
      const dy = e.changedTouches[0].clientY - touchStartY;
      if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.2) {
        const idx = tabOrder.indexOf(currentTab);
        const nextIdx =
          dx < 0
            ? Math.min(tabOrder.length - 1, idx + 1)
            : Math.max(0, idx - 1);
        activateTab(tabOrder[nextIdx]);
      }
    },
    { passive: true }
  );

  // Custom Card Colour Swatches
  const swatches = Array.from(document.querySelectorAll("[data-demo-swatch]"));
  swatches.forEach((btn) => {
    btn.addEventListener("click", () => {
      swatches.forEach((s) => s.classList.remove("is-selected"));
      btn.classList.add("is-selected");
      demoPanel.dataset.cardTheme = btn.dataset.demoSwatch;
    });
  });

  // Simulated Talk to Buddy (on-device voice prompt cycle)
  const voiceSamples = [
    {
      prompt: "“Remind me to call mom at 5 pm”",
      reply: "Added to Apple Reminders · 5:00 PM",
    },
    {
      prompt: "“Start 25 min focus with rain”",
      reply: "Focus timer running · Rain sound on",
    },
    {
      prompt: "“What’s next on my calendar?”",
      reply: "Design sync at 2:00 PM · Join ready",
    },
  ];
  let voiceIdx = 0;
  const talkBtn = demoPanel.querySelector("[data-demo-talk]");
  const talkPrompt = demoPanel.querySelector("[data-demo-talk-prompt]");
  const talkReply = demoPanel.querySelector("[data-demo-talk-reply]");

  if (talkBtn && talkPrompt && talkReply) {
    talkBtn.addEventListener("click", () => {
      voiceIdx = (voiceIdx + 1) % voiceSamples.length;
      talkPrompt.textContent = voiceSamples[voiceIdx].prompt;
      talkReply.textContent = voiceSamples[voiceIdx].reply;
    });
  }

  // Interactive Focus Timer & Sounds
  const timerReadout = demoPanel.querySelector("[data-demo-timer]");
  const timerToggle = demoPanel.querySelector("[data-demo-timer-toggle]");
  let timerSeconds = 25 * 60;
  let timerRunning = false;
  let timerInterval = null;

  const renderTimer = () => {
    if (!timerReadout) return;
    const m = Math.floor(timerSeconds / 60);
    const s = timerSeconds % 60;
    timerReadout.textContent = `${String(m).padStart(2, "0")}:${String(
      s
    ).padStart(2, "0")}`;
  };

  if (timerToggle) {
    timerToggle.addEventListener("click", () => {
      timerRunning = !timerRunning;
      timerToggle.textContent = timerRunning ? "Pause" : "Start";
      if (timerRunning) {
        timerInterval = window.setInterval(() => {
          timerSeconds = timerSeconds > 0 ? timerSeconds - 1 : 25 * 60;
          renderTimer();
        }, 1000);
      } else {
        window.clearInterval(timerInterval);
      }
    });
  }

  const soundPills = Array.from(demoPanel.querySelectorAll("[data-demo-sound]"));
  soundPills.forEach((pill) => {
    pill.addEventListener("click", () => {
      soundPills.forEach((p) => p.classList.remove("is-active"));
      pill.classList.add("is-active");
    });
  });

  // Plan your day / Wrap up routine presets in Daily Notepad
  const notepadInput = demoPanel.querySelector("[data-demo-notepad]");
  demoPanel.querySelectorAll("[data-demo-routine]").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (!notepadInput) return;
      notepadInput.value =
        btn.dataset.demoRoutine === "plan"
          ? "Plan your day: 1) Ship release notes 2) Call mom 5 pm"
          : "Wrap up: Saved 3 clips, cleared Reminders for tomorrow";
    });
  });

  // Week View Drag-and-Drop + Click-Move accessibility
  const weekCols = Array.from(demoPanel.querySelectorAll("[data-week-col]"));
  let draggedTask = null;

  demoPanel.querySelectorAll("[data-draggable-task]").forEach((task) => {
    task.addEventListener("dragstart", () => {
      draggedTask = task;
    });
    task.addEventListener("dragend", () => {
      draggedTask = null;
      weekCols.forEach((c) => c.classList.remove("is-drag-over"));
    });

    const moveBtn = task.querySelector("[data-move-next]");
    if (moveBtn) {
      moveBtn.addEventListener("click", () => {
        const currentCol = task.closest("[data-week-col]");
        const idx = weekCols.indexOf(currentCol);
        const nextCol = weekCols[(idx + 1) % weekCols.length];
        if (nextCol) nextCol.appendChild(task);
      });
    }
  });

  weekCols.forEach((col) => {
    col.addEventListener("dragover", (e) => {
      e.preventDefault();
      col.classList.add("is-drag-over");
    });
    col.addEventListener("dragleave", () => {
      col.classList.remove("is-drag-over");
    });
    col.addEventListener("drop", (e) => {
      e.preventDefault();
      col.classList.remove("is-drag-over");
      if (draggedTask) col.appendChild(draggedTask);
    });
  });

  // Clips Shelf interactive park action
  const parkClipBtn = demoPanel.querySelector("[data-demo-park-clip]");
  const clipsShelfList = demoPanel.querySelector("[data-demo-shelf-list]");
  if (parkClipBtn && clipsShelfList) {
    let clipCount = 1;
    parkClipBtn.addEventListener("click", () => {
      clipCount += 1;
      const item = document.createElement("div");
      item.className = "notepad-line";
      item.innerHTML = `<span class="notepad-check" aria-hidden="true"></span><span>Parked file #${clipCount} · Ready</span>`;
      clipsShelfList.prepend(item);
      if (clipsShelfList.children.length > 3) {
        clipsShelfList.lastElementChild?.remove();
      }
    });
  }

  // Calendar Join & Music Play toggles
  const joinBtn = demoPanel.querySelector("[data-demo-join]");
  if (joinBtn) {
    joinBtn.addEventListener("click", () => {
      const joined = joinBtn.dataset.joined === "true";
      joinBtn.dataset.joined = String(!joined);
      joinBtn.textContent = joined ? "Join 2:00 PM" : "Joined";
    });
  }

  const musicBtn = demoPanel.querySelector("[data-demo-music]");
  if (musicBtn) {
    musicBtn.addEventListener("click", () => {
      const playing = musicBtn.dataset.playing === "true";
      musicBtn.dataset.playing = String(!playing);
      musicBtn.textContent = playing ? "Play" : "Pause";
    });
  }

  // Double-click card header to open native Apple app (simulated feedback)
  const doubleClickToast = document.querySelector("[data-demo-dblclick-toast]");
  demoPanel.querySelectorAll("[data-demo-open-app]").forEach((head) => {
    head.addEventListener("dblclick", () => {
      if (!doubleClickToast) return;
      const appName = head.dataset.demoOpenApp;
      doubleClickToast.textContent = `Opening ${appName}…`;
      window.setTimeout(() => {
        doubleClickToast.textContent =
          "Tip: Double-click any card header to open Apple Reminders, Notes, or Calendar";
      }, 2200);
    });
  });
})();
