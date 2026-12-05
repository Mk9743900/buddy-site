/* "Pop-ups that drop from the notch" Highlight Animation */

(() => {
  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  const stage = document.querySelector("[data-popup-stage]");
  if (!stage) return;

  const pill = stage.querySelector("[data-popup-pill]");
  const reminderCard = stage.querySelector('[data-popup-variant="reminder"]');
  const clipsCard = stage.querySelector('[data-popup-variant="clips"]');
  const statusEl = stage.querySelector("[data-popup-reminder-status]");
  const triggerReminderBtn = stage.querySelector('[data-popup-trigger="reminder"]');
  const triggerClipsBtn = stage.querySelector('[data-popup-trigger="clips"]');

  if (!pill) return;

  let activeMode = "reminder";
  let loopTimer = null;
  let popupTl = null;
  let isVisible = false;

  const showVariant = (mode) => {
    activeMode = mode;
    if (reminderCard) reminderCard.classList.toggle("is-active", mode === "reminder");
    if (clipsCard) clipsCard.classList.toggle("is-active", mode === "clips");
    if (triggerReminderBtn) triggerReminderBtn.classList.toggle("is-active", mode === "reminder");
    if (triggerClipsBtn) triggerClipsBtn.classList.toggle("is-active", mode === "clips");
  };

  const dropAndRetract = (mode) => {
    showVariant(mode);

    if (prefersReducedMotion || !window.gsap) {
      if (window.gsap) {
        window.gsap.set(pill, { opacity: 1, y: 0, scaleY: 1, scaleX: 1 });
      } else {
        pill.style.opacity = "1";
        pill.style.transform = "none";
      }
      return;
    }

    if (popupTl) popupTl.kill();
    const gsap = window.gsap;

    gsap.set(pill, {
      opacity: 0,
      y: -38,
      scaleX: 0.42,
      scaleY: 0.28,
    });

    popupTl = gsap.timeline();
    popupTl
      // Spring drop down out of the notch like Dynamic Island
      .to(pill, {
        opacity: 1,
        y: 0,
        scaleX: 1,
        scaleY: 1,
        duration: 0.58,
        ease: "back.out(1.38)",
      })
      // Hold visible so visitor can read or tap Done / Snooze
      .to({}, { duration: 2.35 })
      // Slide smoothly back up into the notch
      .to(pill, {
        opacity: 0,
        y: -38,
        scaleX: 0.42,
        scaleY: 0.28,
        duration: 0.42,
        ease: "power3.in",
      });
  };

  // Interactive Done / Snooze inside the Pop-up
  stage.querySelectorAll("[data-popup-action]").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (!statusEl) return;
      const action = btn.dataset.popupAction;
      statusEl.textContent =
        action === "done"
          ? "Done — synced to Apple Reminders"
          : "Snoozed for 15 minutes";
      window.setTimeout(() => {
        statusEl.textContent = "Call mom · 5:00 PM";
      }, 2200);
    });
  });

  if (triggerReminderBtn) {
    triggerReminderBtn.addEventListener("click", () => {
      stopLoop();
      dropAndRetract("reminder");
      startLoop();
    });
  }

  if (triggerClipsBtn) {
    triggerClipsBtn.addEventListener("click", () => {
      stopLoop();
      dropAndRetract("clips");
      startLoop();
    });
  }

  const startLoop = () => {
    if (prefersReducedMotion || loopTimer) return;
    loopTimer = window.setInterval(() => {
      if (!isVisible) return;
      const next = activeMode === "reminder" ? "clips" : "reminder";
      dropAndRetract(next);
    }, 3900);
  };

  const stopLoop = () => {
    if (loopTimer) {
      window.clearInterval(loopTimer);
      loopTimer = null;
    }
  };

  if (prefersReducedMotion) {
    dropAndRetract("reminder");
    return;
  }

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          isVisible = entry.isIntersecting;
          if (isVisible) {
            dropAndRetract(activeMode);
            startLoop();
          } else {
            stopLoop();
          }
        });
      },
      { threshold: 0.2 }
    );
    observer.observe(stage);
  } else {
    isVisible = true;
    dropAndRetract("reminder");
    startLoop();
  }
})();
