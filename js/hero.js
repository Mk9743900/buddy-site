/* Hero Cycling Dynamic Island Pop-ups (Reminder, Focus Ring, Music, Voice, File Shelf) */

(() => {
  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  const screen = document.querySelector("[data-hero-screen]");
  const card = document.querySelector("[data-hero-popup-card]");
  const items = Array.from(document.querySelectorAll("[data-hero-popup]"));
  const selectorBtns = Array.from(
    document.querySelectorAll("[data-hero-popup-btn]")
  );

  if (!screen || !card || !items.length) return;

  const order = ["reminder", "focus", "music", "voice", "file"];
  let currentIdx = 0;
  let cycleTimer = null;
  let retractTimer = null;
  let focusInterval = null;
  let voiceReplyTimer = null;
  let isInView = true;

  // Timer countdown readout inside Focus pop-up
  const focusTimerEl = card.querySelector("[data-hero-focus-clock]");
  let focusSecs = 24 * 60 + 59;

  // Voice listening -> reply transition
  const voiceStatusEl = card.querySelector("[data-hero-voice-text]");
  const voiceSubEl = card.querySelector("[data-hero-voice-sub]");

  // Reminder interactive Done / Snooze
  const reminderTitleEl = card.querySelector("[data-hero-reminder-title]");
  card.querySelectorAll("[data-hero-reminder-btn]").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (!reminderTitleEl) return;
      reminderTitleEl.textContent =
        btn.dataset.heroReminderBtn === "done"
          ? "Done — synced to Reminders"
          : "Snoozed 15 min";
      window.setTimeout(() => {
        reminderTitleEl.textContent = "Call the client · 3:00 PM";
      }, 2200);
    });
  });

  const showPopup = (key, animate = true) => {
    currentIdx = Math.max(0, order.indexOf(key));

    items.forEach((el) => {
      el.classList.toggle("is-active", el.dataset.heroPopup === key);
    });
    selectorBtns.forEach((btn) => {
      const active = btn.dataset.heroPopupBtn === key;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });

    // Reset Focus timer tick
    window.clearInterval(focusInterval);
    if (key === "focus") {
      focusSecs = 24 * 60 + 59;
      if (focusTimerEl) focusTimerEl.textContent = "Focus · 24:59";
      if (!prefersReducedMotion) {
        focusInterval = window.setInterval(() => {
          focusSecs = Math.max(24 * 60 + 50, focusSecs - 1);
          const m = Math.floor(focusSecs / 60);
          const s = focusSecs % 60;
          if (focusTimerEl) {
            focusTimerEl.textContent = `Focus · ${String(m).padStart(
              2,
              "0"
            )}:${String(s).padStart(2, "0")}`;
          }
        }, 1000);
      }
    }

    // Reset Voice waveform -> reply transition
    window.clearTimeout(voiceReplyTimer);
    if (key === "voice") {
      if (prefersReducedMotion) {
        if (voiceStatusEl) voiceStatusEl.textContent = "It's 3:15 PM";
        if (voiceSubEl) voiceSubEl.textContent = "Answered on-device";
      } else {
        if (voiceStatusEl) voiceStatusEl.textContent = "Listening…";
        if (voiceSubEl) voiceSubEl.textContent = "Speak locally on your Mac";
        voiceReplyTimer = window.setTimeout(() => {
          if (voiceStatusEl) voiceStatusEl.textContent = "“It's 3:15 PM”";
          if (voiceSubEl) voiceSubEl.textContent = "Buddy spoke out loud";
        }, 1150);
      }
    }

    if (prefersReducedMotion || !window.gsap || !animate) {
      if (window.gsap) {
        window.gsap.set(card, { opacity: 1, y: 0, scaleX: 1, scaleY: 1 });
      } else {
        card.style.opacity = "1";
        card.style.transform = "none";
      }
      return;
    }

    const gsap = window.gsap;
    gsap.killTweensOf(card);
    gsap.fromTo(
      card,
      { opacity: 0, y: -32, scaleX: 0.45, scaleY: 0.25 },
      {
        opacity: 1,
        y: 0,
        scaleX: 1,
        scaleY: 1,
        duration: 0.52,
        ease: "back.out(1.25)",
      }
    );
  };

  const cycleNext = () => {
    if (prefersReducedMotion || !isInView) return;
    const nextKey = order[(currentIdx + 1) % order.length];

    if (window.gsap) {
      window.gsap.to(card, {
        opacity: 0,
        y: -28,
        scaleX: 0.48,
        scaleY: 0.25,
        duration: 0.28,
        ease: "power2.in",
        onComplete: () => showPopup(nextKey, true),
      });
    } else {
      showPopup(nextKey, false);
    }
  };

  const stopCycle = () => {
    window.clearInterval(cycleTimer);
    window.clearTimeout(retractTimer);
    cycleTimer = null;
  };

  const startCycle = () => {
    if (prefersReducedMotion || cycleTimer) return;
    cycleTimer = window.setInterval(cycleNext, 3400);
  };

  selectorBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      stopCycle();
      showPopup(btn.dataset.heroPopupBtn, !prefersReducedMotion);
      startCycle();
    });
  });

  showPopup("reminder", !prefersReducedMotion);

  if (!prefersReducedMotion) {
    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            isInView = entry.isIntersecting;
            if (isInView) {
              startCycle();
            } else {
              stopCycle();
              window.clearInterval(focusInterval);
            }
          });
        },
        { threshold: 0.1 }
      );
      observer.observe(screen);
    } else {
      startCycle();
    }
  }
})();
