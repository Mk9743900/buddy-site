/* "Now" Tab Showcase Choreography:
   Closed Notch -> Cursor Hover -> Spring Open -> Staggered Cards -> Edit Mode Swap */

(() => {
  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  const stage = document.querySelector("[data-now-stage]");
  if (!stage) return;

  const closedNotch = stage.querySelector("[data-now-closed-notch]");
  const cursor = stage.querySelector("[data-now-cursor]");
  const panel = stage.querySelector("[data-now-panel]");
  const grid = stage.querySelector("[data-now-grid]");
  const editBadge = stage.querySelector("[data-now-edit-badge]");
  const replayBtn = stage.querySelector("[data-now-replay]");
  const triggerEditBtn = stage.querySelector("[data-now-trigger-edit]");

  if (!panel || !grid) return;

  // -------------------------------------------------------
  // 1. Tab Switching (Hover + Click + Two-Finger / Touch Swipe)
  // -------------------------------------------------------
  const tabOrder = ["now", "workspace", "clips", "week"];
  const tabs = Array.from(panel.querySelectorAll("[data-now-tab]"));
  const views = Array.from(panel.querySelectorAll("[data-now-view]"));
  let currentTab = "now";

  const activateTab = (tabName) => {
    if (!tabOrder.includes(tabName)) return;
    currentTab = tabName;
    tabs.forEach((t) => {
      const selected = t.dataset.nowTab === tabName;
      t.setAttribute("aria-selected", String(selected));
      t.tabIndex = selected ? 0 : -1;
    });
    views.forEach((v) => {
      v.classList.toggle("is-active", v.dataset.nowView === tabName);
    });
  };

  tabs.forEach((tab, idx) => {
    tab.addEventListener("click", () => activateTab(tab.dataset.nowTab));
    // Futuristic control: switch tabs simply by hovering once open
    tab.addEventListener("pointerenter", (e) => {
      if (e.pointerType === "mouse" && panel.classList.contains("is-interactive")) {
        activateTab(tab.dataset.nowTab);
      }
    });
    tab.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        e.preventDefault();
        const dir = e.key === "ArrowRight" ? 1 : -1;
        const next = tabs[(idx + dir + tabs.length) % tabs.length];
        next.focus();
        activateTab(next.dataset.nowTab);
      }
    });
  });

  // Two-finger trackpad swipe & touch swipe inside the Now mockup
  let wheelLock = false;
  panel.addEventListener(
    "wheel",
    (e) => {
      if (Math.abs(e.deltaX) > 28 && Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
        e.preventDefault();
        if (wheelLock) return;
        wheelLock = true;
        const idx = tabOrder.indexOf(currentTab);
        const nextIdx =
          e.deltaX > 0
            ? Math.min(tabOrder.length - 1, idx + 1)
            : Math.max(0, idx - 1);
        activateTab(tabOrder[nextIdx]);
        window.setTimeout(() => {
          wheelLock = false;
        }, 350);
      }
    },
    { passive: false }
  );

  let touchX = 0;
  let touchY = 0;
  panel.addEventListener(
    "touchstart",
    (e) => {
      touchX = e.touches[0].clientX;
      touchY = e.touches[0].clientY;
    },
    { passive: true }
  );

  panel.addEventListener(
    "touchend",
    (e) => {
      const dx = e.changedTouches[0].clientX - touchX;
      const dy = e.changedTouches[0].clientY - touchY;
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

  // -------------------------------------------------------
  // 2. Interactive Controls inside Now Cards
  // -------------------------------------------------------
  // Music track & play/pause (made-up artist names)
  const tracks = [
    { title: "Midnight Focus", artist: "Sora Takahashi", app: "Apple Music", prog: "58%" },
    { title: "Warm Tape Loop", artist: "Paper Lantern Club", app: "Spotify", prog: "36%" },
    { title: "Rain on Cedar", artist: "Kestrel & Pine", app: "Apple Music", prog: "74%" },
  ];
  let trackIdx = 0;
  let isPlaying = true;
  const trackTitle = panel.querySelector("[data-now-track-title]");
  const trackArtist = panel.querySelector("[data-now-track-artist]");
  const trackApp = panel.querySelector("[data-now-track-app]");
  const trackProg = panel.querySelector("[data-now-track-progress]");
  const playBtn = panel.querySelector("[data-now-music-play]");
  const nextBtn = panel.querySelector("[data-now-music-next]");

  const renderTrack = () => {
    const t = tracks[trackIdx];
    if (trackTitle) trackTitle.textContent = t.title;
    if (trackArtist) trackArtist.textContent = t.artist;
    if (trackApp) trackApp.textContent = t.app;
    if (trackProg) trackProg.style.width = t.prog;
  };

  if (playBtn) {
    playBtn.addEventListener("click", () => {
      isPlaying = !isPlaying;
      playBtn.setAttribute("aria-label", isPlaying ? "Pause music" : "Play music");
      playBtn.innerHTML = isPlaying
        ? '<svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true"><rect x="2" y="1.5" width="2.8" height="9" rx="1"/><rect x="7.2" y="1.5" width="2.8" height="9" rx="1"/></svg>'
        : '<svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true"><path d="M3 1.8l7.2 4.2L3 10.2V1.8z"/></svg>';
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener("click", () => {
      trackIdx = (trackIdx + 1) % tracks.length;
      renderTrack();
    });
  }

  // Calendar Join toggle
  const calJoinBtn = panel.querySelector("[data-now-cal-join]");
  if (calJoinBtn) {
    calJoinBtn.addEventListener("click", () => {
      const joined = calJoinBtn.dataset.joined === "true";
      calJoinBtn.dataset.joined = String(!joined);
      calJoinBtn.textContent = joined ? "Join" : "Joined";
    });
  }

  // Focus Ring Presets (syncs with closed notch countdown too)
  const ringProgress = panel.querySelector("[data-now-ring-progress]");
  const ringLabel = panel.querySelector("[data-now-ring-label]");
  const closedTimerEl = stage.querySelector("[data-now-closed-timer]");
  const presetBtns = Array.from(panel.querySelectorAll("[data-now-preset]"));

  presetBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const mins = Number(btn.dataset.nowPreset);
      presetBtns.forEach((b) => b.classList.remove("is-active"));
      btn.classList.add("is-active");
      if (ringLabel) ringLabel.textContent = `${mins}:00`;
      if (closedTimerEl) closedTimerEl.textContent = `${mins}:00`;
      if (ringProgress) {
        const offsets = { 15: 108, 25: 48, 45: 18 };
        ringProgress.style.strokeDashoffset = String(offsets[mins] ?? 48);
      }
    });
  });

  // Mirror Tap-Only Camera Check (NEVER turns on automatically)
  const mirrorBtn = panel.querySelector("[data-now-mirror-btn]");
  const mirrorStatus = panel.querySelector("[data-now-mirror-status]");
  const mirrorHint = panel.querySelector("[data-now-mirror-hint]");
  if (mirrorBtn) {
    mirrorBtn.addEventListener("click", () => {
      const live = mirrorBtn.classList.toggle("is-live");
      mirrorBtn.setAttribute("aria-pressed", String(live));
      if (mirrorStatus) {
        mirrorStatus.textContent = live ? "Camera active" : "Camera off";
      }
      if (mirrorHint) {
        mirrorHint.textContent = live
          ? "Preview live · stops the moment the notch closes"
          : "Tap to check camera · never starts automatically";
      }
    });
  }

  // -------------------------------------------------------
  // 3. Edit Mode Swap Helper (Music moves from left to right)
  // -------------------------------------------------------
  const musicCard = grid.querySelector('[data-now-card="music"]');
  const focusCard = grid.querySelector('[data-now-card="focus"]');
  const calendarCard = grid.querySelector('[data-now-card="calendar"]');
  const cards = Array.from(grid.querySelectorAll("[data-now-card]"));

  // Preserve original DOM order for clean replays
  const originalOrder = [...cards];
  let isSwapping = false;

  const resetCardOrder = () => {
    isSwapping = false;
    originalOrder.forEach((c) => {
      c.classList.remove("is-wiggling");
      if (window.gsap) window.gsap.set(c, { clearProps: "transform,opacity,zIndex" });
      grid.appendChild(c);
    });
    if (editBadge) {
      editBadge.classList.remove("is-editing");
      editBadge.textContent = "Customisable";
    }
  };

  const runEditModeSwap = () => {
    if (prefersReducedMotion || !window.gsap || !musicCard || !focusCard || isSwapping) {
      return;
    }

    const gsap = window.gsap;
    const isCurrentlyLeft = grid.firstElementChild === musicCard;
    const targetRightCard = isCurrentlyLeft ? focusCard : calendarCard;
    if (!targetRightCard || targetRightCard === musicCard) return;

    isSwapping = true;
    if (editBadge) {
      editBadge.classList.add("is-editing");
      editBadge.textContent = "Edit mode";
    }

    cards.forEach((c) => c.classList.add("is-wiggling"));

    // Wait two beats of wiggle, then FLIP-animate Music from left to right
    gsap.delayedCall(0.75, () => {
      const firstRect = musicCard.getBoundingClientRect();
      const targetRect = targetRightCard.getBoundingClientRect();
      const dx = targetRect.left - firstRect.left;
      const dy = targetRect.top - firstRect.top;

      // Animate swap visually before committing DOM order
      const tl = gsap.timeline({
        onComplete: () => {
          cards.forEach((c) => c.classList.remove("is-wiggling"));
          gsap.set([musicCard, targetRightCard], { x: 0, y: 0, zIndex: "" });

          // Swap DOM nodes cleanly so responsive layout stays exact
          const musicNext = musicCard.nextSibling;
          const targetNext = targetRightCard.nextSibling;
          if (musicNext === targetRightCard) {
            grid.insertBefore(targetRightCard, musicCard);
          } else if (targetNext === musicCard) {
            grid.insertBefore(musicCard, targetRightCard);
          } else {
            grid.insertBefore(musicCard, targetNext);
            grid.insertBefore(targetRightCard, musicNext);
          }

          if (editBadge) {
            editBadge.classList.remove("is-editing");
            editBadge.textContent = "Layout saved";
          }
          isSwapping = false;
        },
      });

      tl.set(musicCard, { zIndex: 5 })
        .to(
          musicCard,
          { x: dx, y: dy, duration: 0.65, ease: "power3.inOut" },
          0
        )
        .to(
          targetRightCard,
          { x: -dx, y: -dy, duration: 0.65, ease: "power3.inOut" },
          0
        );
    });
  };

  // -------------------------------------------------------
  // 4. Full Now Animation Sequence
  // -------------------------------------------------------
  let nowTl = null;
  let hasPlayed = false;

  const showStaticNow = () => {
    panel.classList.add("is-interactive");
    if (window.gsap) {
      window.gsap.set(panel, { opacity: 1, y: 0, scaleY: 1, scaleX: 1 });
      window.gsap.set(cards, { opacity: 1, y: 0, scale: 1 });
    } else {
      panel.style.opacity = "1";
    }
  };

  const playNowSequence = () => {
    if (prefersReducedMotion || !window.gsap) {
      showStaticNow();
      return;
    }

    if (nowTl) nowTl.kill();
    activateTab("now");
    resetCardOrder();
    panel.classList.remove("is-interactive");
    if (closedNotch) closedNotch.classList.remove("is-hovered");

    const gsap = window.gsap;

    gsap.set(panel, {
      opacity: 0,
      y: -24,
      scaleX: 0.34,
      scaleY: 0.14,
    });
    gsap.set(cards, { opacity: 0, y: 14, scale: 0.96 });
    if (cursor) {
      gsap.set(cursor, { opacity: 0, x: 96, y: 92 });
    }

    nowTl = gsap.timeline({
      defaults: { ease: "power3.out" },
    });

    // Step 1: Cursor glides to the closed notch and hovers
    if (cursor) {
      nowTl
        .to(cursor, { opacity: 1, duration: 0.2 })
        .to(cursor, {
          x: 6,
          y: 4,
          duration: 0.62,
          ease: "power2.inOut",
          onComplete: () => {
            if (closedNotch) closedNotch.classList.add("is-hovered");
          },
        })
        .to({}, { duration: 0.22 });
    }

    // Step 2: Panel springs open from the notch on Now
    nowTl
      .to(panel, {
        opacity: 1,
        y: 0,
        scaleX: 1,
        scaleY: 1,
        duration: 0.62,
        ease: "back.out(1.12)",
      })
      .to(cursor, { opacity: 0, duration: 0.25 }, "<+0.15")

      // Step 3: Sections appear one by one (ensure every card reaches full opacity: 1)
      .to(
        cards,
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.36,
          stagger: 0.06,
          ease: "power3.out",
          onComplete: () => {
            gsap.set(cards, { opacity: 1, clearProps: "opacity,transform" });
            panel.classList.add("is-interactive");
            if (closedNotch) closedNotch.classList.remove("is-hovered");
          },
        },
        "-=0.28"
      )

      // Step 4: Trigger Edit Mode wiggle + swap Music from left to right
      .add(() => {
        gsap.set(cards, { opacity: 1 });
        runEditModeSwap();
      }, "+=0.45")

      // Step 5: Demonstrate closing back into notch briefly, then reopen ready for interaction
      .to(
        panel,
        {
          opacity: 0,
          y: -18,
          scaleX: 0.42,
          scaleY: 0.18,
          duration: 0.35,
          ease: "power2.in",
        },
        "+=2.6"
      )
      .to(
        panel,
        {
          opacity: 1,
          y: 0,
          scaleX: 1,
          scaleY: 1,
          duration: 0.5,
          ease: "back.out(1.12)",
          onComplete: () => {
            panel.classList.add("is-interactive");
            gsap.set(cards, { opacity: 1, clearProps: "opacity,transform" });
          },
        },
        "+=0.35"
      );
  };

  if (prefersReducedMotion) {
    showStaticNow();
  } else if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !hasPlayed) {
            hasPlayed = true;
            playNowSequence();
            observer.disconnect();
          }
        });
      },
      { threshold: 0.12 }
    );
    observer.observe(stage);
  } else {
    playNowSequence();
  }

  if (replayBtn) {
    replayBtn.addEventListener("click", () => {
      hasPlayed = true;
      playNowSequence();
    });
  }

  if (triggerEditBtn) {
    triggerEditBtn.addEventListener("click", () => {
      activateTab("now");
      resetCardOrder();
      showStaticNow();
      runEditModeSwap();
    });
  }
})();
