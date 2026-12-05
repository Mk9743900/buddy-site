/* Interactive /try Demo — Fullscreen API, Hover-to-Open Notch, Hover Tabs & Periodic Pop-ups */

(() => {
  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  const intro = document.querySelector("[data-try-intro]");
  const stage = document.querySelector("[data-try-stage]");
  const enterBtn = document.querySelector("[data-try-enter]");
  const previewNoFsBtn = document.querySelector("[data-try-preview-inline]");
  const exitBtn = document.querySelector("[data-try-exit]");
  const notchTrigger = document.querySelector("[data-try-notch]");
  const hoverZone = document.querySelector("[data-try-hover-zone]");
  const panel = document.querySelector("[data-try-panel]");
  const popup = document.querySelector("[data-try-popup]");
  const popupText = document.querySelector("[data-try-popup-text]");
  const canvasHint = document.querySelector("[data-try-hint]");
  const triggerPopupBtn = document.querySelector("[data-try-trigger-popup]");
  const pinBtn = document.querySelector("[data-try-pin]");
  const closedTimerEl = document.querySelector("[data-try-closed-timer]");

  if (!stage || !panel || !notchTrigger) return;

  let isStageActive = false;
  let isPanelOpen = false;
  let isPinned = false;
  let lastHoverOpenAt = 0;
  let closeDelayTimer = null;
  let popupInterval = null;
  let popupHideTimer = null;

  const getFullscreenEl = () =>
    document.fullscreenElement || document.webkitFullscreenElement || null;

  const enterStage = async (requestFs) => {
    isStageActive = true;
    if (intro) intro.classList.add("is-hidden");
    stage.classList.add("is-active");
    if (exitBtn) exitBtn.textContent = requestFs ? "Exit full screen" : "Exit demo";

    if (requestFs) {
      const root = document.documentElement;
      try {
        if (root.requestFullscreen) {
          await root.requestFullscreen();
        } else if (root.webkitRequestFullscreen) {
          root.webkitRequestFullscreen();
        }
      } catch {
        // Fullscreen blocked or unsupported (e.g. iOS Safari): stay cleanly in full-viewport demo
        if (exitBtn) exitBtn.textContent = "Exit demo";
      }
    }

    startPopupLoop();
  };

  const exitStage = async () => {
    const fsEl = getFullscreenEl();
    if (fsEl) {
      try {
        if (document.exitFullscreen) {
          await document.exitFullscreen();
        } else if (document.webkitExitFullscreen) {
          document.webkitExitFullscreen();
        }
      } catch {
        // Ignore
      }
    }
    isStageActive = false;
    isPinned = false;
    closePanel();
    stopPopupLoop();
    stage.classList.remove("is-active");
    if (intro) intro.classList.remove("is-hidden");
    if (exitBtn) exitBtn.textContent = "Back home";
  };

  const handleFsChange = () => {
    const fsEl = getFullscreenEl();
    if (!fsEl && isStageActive) {
      // Esc exited full screen -> return gracefully to entry or allow staying?
      // User rule: "Esc exits full screen." Return to entry screen cleanly.
      isStageActive = false;
      isPinned = false;
      closePanel();
      stopPopupLoop();
      stage.classList.remove("is-active");
      if (intro) intro.classList.remove("is-hidden");
      if (exitBtn) exitBtn.textContent = "Back home";
    }
  };

  document.addEventListener("fullscreenchange", handleFsChange);
  document.addEventListener("webkitfullscreenchange", handleFsChange);

  if (enterBtn) {
    enterBtn.addEventListener("click", () => enterStage(true));
  }
  if (previewNoFsBtn) {
    previewNoFsBtn.addEventListener("click", () => enterStage(false));
  }
  if (exitBtn) {
    exitBtn.addEventListener("click", () => {
      if (isStageActive) {
        exitStage();
      } else {
        window.location.href = "../index.html";
      }
    });
  }

  // -------------------------------------------------------
  // 1. Open / Close Panel with Spring Animation
  // -------------------------------------------------------
  const hidePopup = () => {
    if (!popup) return;
    popup.classList.remove("is-visible");
  };

  const openPanel = (fromHover = false) => {
    window.clearTimeout(closeDelayTimer);
    if (isPanelOpen) return;
    isPanelOpen = true;
    if (fromHover) lastHoverOpenAt = Date.now();
    hidePopup();
    notchTrigger.classList.add("is-open");
    notchTrigger.setAttribute("aria-expanded", "true");
    if (canvasHint) canvasHint.classList.add("is-muted");
    panel.classList.add("is-open");

    if (!prefersReducedMotion && window.gsap) {
      window.gsap.killTweensOf(panel);
      window.gsap.fromTo(
        panel,
        { opacity: 0, y: -18, scaleX: 0.42, scaleY: 0.2 },
        {
          opacity: 1,
          y: 0,
          scaleX: 1,
          scaleY: 1,
          duration: 0.46,
          ease: "back.out(1.18)",
        }
      );
    } else {
      panel.style.opacity = "1";
      panel.style.transform = "none";
    }
  };

  const closePanel = () => {
    if (!isPanelOpen) return;
    isPanelOpen = false;
    notchTrigger.classList.remove("is-open");
    notchTrigger.setAttribute("aria-expanded", "false");
    if (canvasHint) canvasHint.classList.remove("is-muted");

    if (!prefersReducedMotion && window.gsap) {
      window.gsap.killTweensOf(panel);
      window.gsap.to(panel, {
        opacity: 0,
        y: -14,
        scaleX: 0.5,
        scaleY: 0.25,
        duration: 0.22,
        ease: "power2.in",
        onComplete: () => {
          if (!isPanelOpen) panel.classList.remove("is-open");
        },
      });
    } else {
      panel.classList.remove("is-open");
    }
  };

  notchTrigger.addEventListener("pointerenter", (e) => {
    if (e.pointerType === "mouse") openPanel(true);
  });

  notchTrigger.addEventListener("click", () => {
    const openedJustNowByHover = Date.now() - lastHoverOpenAt < 400;
    if (isPanelOpen && isPinned && !openedJustNowByHover) {
      isPinned = false;
      if (pinBtn) {
        pinBtn.textContent = "Pin open";
        pinBtn.classList.remove("is-on");
      }
      closePanel();
    } else {
      isPinned = true;
      if (pinBtn) {
        pinBtn.textContent = "Pinned";
        pinBtn.classList.add("is-on");
      }
      if (!isPanelOpen) openPanel(false);
    }
  });

  if (hoverZone) {
    hoverZone.addEventListener("pointerenter", (e) => {
      if (e.pointerType === "mouse") window.clearTimeout(closeDelayTimer);
    });
    hoverZone.addEventListener("pointerleave", (e) => {
      if (e.pointerType === "mouse" && !isPinned) {
        closeDelayTimer = window.setTimeout(closePanel, 240);
      }
    });
  }

  if (pinBtn) {
    pinBtn.addEventListener("click", () => {
      isPinned = !isPinned;
      pinBtn.textContent = isPinned ? "Pinned" : "Pin open";
      pinBtn.classList.toggle("is-on", isPinned);
    });
  }

  // -------------------------------------------------------
  // 2. 5 Tabs: Now, Workspace, Clips, Week, Settings (Hover + Click + Swipe)
  // -------------------------------------------------------
  const tabOrder = ["now", "workspace", "clips", "week", "settings"];
  const tabs = Array.from(panel.querySelectorAll("[data-try-tab]"));
  const views = Array.from(panel.querySelectorAll("[data-try-view]"));
  let activeTab = "now";
  let hoverSwitchEnabled = true;

  const activateTab = (name) => {
    if (!tabOrder.includes(name)) return;
    activeTab = name;
    tabs.forEach((t) => {
      const selected = t.dataset.tryTab === name;
      t.setAttribute("aria-selected", String(selected));
      t.tabIndex = selected ? 0 : -1;
    });
    views.forEach((v) => {
      v.classList.toggle("is-active", v.dataset.tryView === name);
    });
  };

  tabs.forEach((tab, idx) => {
    tab.addEventListener("click", () => activateTab(tab.dataset.tryTab));
    tab.addEventListener("pointerenter", (e) => {
      if (e.pointerType === "mouse" && hoverSwitchEnabled) {
        activateTab(tab.dataset.tryTab);
      }
    });
    tab.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        e.preventDefault();
        const dir = e.key === "ArrowRight" ? 1 : -1;
        const next = tabs[(idx + dir + tabs.length) % tabs.length];
        next.focus();
        activateTab(next.dataset.tryTab);
      }
    });
  });

  // Two-finger / touch swipe between tabs
  let wheelLock = false;
  panel.addEventListener(
    "wheel",
    (e) => {
      if (Math.abs(e.deltaX) > 26 && Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
        e.preventDefault();
        if (wheelLock) return;
        wheelLock = true;
        const i = tabOrder.indexOf(activeTab);
        const nextIdx =
          e.deltaX > 0 ? Math.min(tabOrder.length - 1, i + 1) : Math.max(0, i - 1);
        activateTab(tabOrder[nextIdx]);
        window.setTimeout(() => {
          wheelLock = false;
        }, 320);
      }
    },
    { passive: false }
  );

  // -------------------------------------------------------
  // 3. Periodic Dynamic Island-Style Pop-Ups
  // -------------------------------------------------------
  const popupsList = [
    "Reminder: Stand-up in 5 min",
    "Reminder: Call mom at 5:00 PM",
    "Screenshot saved to Clips",
  ];
  let popupIdx = 0;

  const showPopup = () => {
    if (!popup || !isStageActive || isPanelOpen) return;
    if (popupText) popupText.textContent = popupsList[popupIdx];
    popupIdx = (popupIdx + 1) % popupsList.length;
    popup.classList.add("is-visible");

    if (!prefersReducedMotion && window.gsap) {
      window.gsap.killTweensOf(popup);
      window.gsap.fromTo(
        popup,
        { opacity: 0, y: -28, scaleX: 0.55, scaleY: 0.35 },
        { opacity: 1, y: 0, scaleX: 1, scaleY: 1, duration: 0.48, ease: "back.out(1.3)" }
      );
    } else {
      popup.style.opacity = "1";
      popup.style.transform = "none";
    }

    window.clearTimeout(popupHideTimer);
    popupHideTimer = window.setTimeout(() => {
      if (!prefersReducedMotion && window.gsap) {
        window.gsap.to(popup, {
          opacity: 0,
          y: -22,
          scaleX: 0.65,
          scaleY: 0.4,
          duration: 0.28,
          ease: "power2.in",
          onComplete: hidePopup,
        });
      } else {
        hidePopup();
      }
    }, 3200);
  };

  const startPopupLoop = () => {
    if (prefersReducedMotion) return;
    stopPopupLoop();
    window.setTimeout(() => {
      if (isStageActive && !isPanelOpen) showPopup();
    }, 1100);
    popupInterval = window.setInterval(showPopup, 5600);
  };

  const stopPopupLoop = () => {
    window.clearInterval(popupInterval);
    window.clearTimeout(popupHideTimer);
    popupInterval = null;
    hidePopup();
  };

  if (triggerPopupBtn) {
    triggerPopupBtn.addEventListener("click", () => {
      isPinned = false;
      if (pinBtn) {
        pinBtn.textContent = "Pin open";
        pinBtn.classList.remove("is-on");
      }
      closePanel();
      window.setTimeout(showPopup, 250);
    });
  }

  stage.querySelectorAll("[data-try-popup-action]").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (!popupText) return;
      popupText.textContent =
        btn.dataset.tryPopupAction === "done"
          ? "Done — synced to Reminders"
          : "Snoozed for 15 min";
      window.setTimeout(hidePopup, 900);
    });
  });

  // -------------------------------------------------------
  // 4. Demo Tab Interactivity (Music, Focus Timer, Tasks, Week, Clips, Settings)
  // -------------------------------------------------------
  // Music
  const tracks = [
    { title: "Midnight Focus", artist: "Sora Takahashi", app: "Apple Music" },
    { title: "Warm Tape Loop", artist: "Paper Lantern Club", app: "Spotify" },
    { title: "Rain on Cedar", artist: "Kestrel & Pine", app: "Apple Music" },
  ];
  let trackIdx = 0;
  let musicPlaying = true;
  const trackTitle = panel.querySelector("[data-try-track-title]");
  const trackArtist = panel.querySelector("[data-try-track-artist]");
  const trackApp = panel.querySelector("[data-try-track-app]");
  const playBtn = panel.querySelector("[data-try-music-play]");
  const nextBtn = panel.querySelector("[data-try-music-next]");

  if (playBtn) {
    playBtn.addEventListener("click", () => {
      musicPlaying = !musicPlaying;
      playBtn.textContent = musicPlaying ? "Pause" : "Play";
    });
  }
  if (nextBtn) {
    nextBtn.addEventListener("click", () => {
      trackIdx = (trackIdx + 1) % tracks.length;
      const t = tracks[trackIdx];
      if (trackTitle) trackTitle.textContent = t.title;
      if (trackArtist) trackArtist.textContent = t.artist;
      if (trackApp) trackApp.textContent = t.app;
    });
  }

  // Focus Timer
  let timerSeconds = 25 * 60;
  let timerRunning = false;
  let timerHandle = null;
  const focusDisplay = panel.querySelector("[data-try-focus-display]");
  const focusToggle = panel.querySelector("[data-try-focus-toggle]");

  const syncTimers = () => {
    const m = Math.floor(timerSeconds / 60);
    const s = timerSeconds % 60;
    const formatted = `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
    if (focusDisplay) focusDisplay.textContent = formatted;
    if (closedTimerEl) closedTimerEl.textContent = formatted;
  };

  if (focusToggle) {
    focusToggle.addEventListener("click", () => {
      timerRunning = !timerRunning;
      focusToggle.textContent = timerRunning ? "Pause" : "Start";
      if (timerRunning) {
        timerHandle = window.setInterval(() => {
          timerSeconds = timerSeconds > 0 ? timerSeconds - 1 : 25 * 60;
          syncTimers();
        }, 1000);
      } else {
        window.clearInterval(timerHandle);
      }
    });
  }

  const presetBtns = Array.from(panel.querySelectorAll("[data-try-preset]"));
  presetBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      presetBtns.forEach((b) => b.classList.remove("is-active"));
      btn.classList.add("is-active");
      timerSeconds = Number(btn.dataset.tryPreset) * 60;
      syncTimers();
    });
  });

  // Workspace Talk Simulation (no mic access)
  const talkPrompts = [
    "“Stand-up in 5 min — remind me”",
    "“Open Safari” → Opened Safari",
    "“Plan your day” → 3 tasks lined up",
  ];
  let talkIdx = 0;
  const talkBtn = panel.querySelector("[data-try-talk-btn]");
  const talkOut = panel.querySelector("[data-try-talk-out]");
  if (talkBtn && talkOut) {
    talkBtn.addEventListener("click", () => {
      talkIdx = (talkIdx + 1) % talkPrompts.length;
      talkOut.textContent = talkPrompts[talkIdx];
    });
  }

  // Week Task Move
  const weekCols = Array.from(panel.querySelectorAll("[data-try-week-col]"));
  panel.querySelectorAll("[data-try-move-task]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const task = btn.closest(".demo-draggable-task");
      const col = btn.closest("[data-try-week-col]");
      const next = weekCols[(weekCols.indexOf(col) + 1) % weekCols.length];
      if (task && next) next.appendChild(task);
    });
  });

  // Clips Park Sample
  const parkBtn = panel.querySelector("[data-try-park-btn]");
  const shelfList = panel.querySelector("[data-try-shelf]");
  if (parkBtn && shelfList) {
    let count = 1;
    parkBtn.addEventListener("click", () => {
      count += 1;
      const row = document.createElement("div");
      row.className = "notepad-line";
      row.innerHTML = `<span class="notepad-check" aria-hidden="true"></span><span>Sample-Clip-${count}.png</span>`;
      shelfList.prepend(row);
      if (shelfList.children.length > 4) shelfList.lastElementChild?.remove();
    });
  }

  // Settings Toggles
  const hoverToggleBtn = panel.querySelector("[data-try-setting-hover]");
  if (hoverToggleBtn) {
    hoverToggleBtn.addEventListener("click", () => {
      hoverSwitchEnabled = !hoverSwitchEnabled;
      hoverToggleBtn.classList.toggle("is-on", hoverSwitchEnabled);
      hoverToggleBtn.textContent = hoverSwitchEnabled ? "On" : "Off";
    });
  }

  panel.querySelectorAll("[data-try-setting-toggle]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const on = btn.classList.toggle("is-on");
      btn.textContent = on ? "On" : "Off";
    });
  });

  panel.querySelectorAll("[data-try-theme]").forEach((btn) => {
    btn.addEventListener("click", () => {
      panel.dataset.cardTheme = btn.dataset.tryTheme;
    });
  });
})();
