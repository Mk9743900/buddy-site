/* Pinned Scroll-Storytelling Feature Stage (Desktop ScrollTrigger, Mobile Stacked) */

(() => {
  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  const beats = Array.from(document.querySelectorAll("[data-story-beat]"));
  const scenes = Array.from(document.querySelectorAll("[data-story-scene]"));
  const storyNotch = document.querySelector("[data-story-notch]");
  const stageCaption = document.querySelector("[data-story-caption]");

  if (!beats.length || !scenes.length || !storyNotch) return;

  const captions = {
    talk: "On-device voice · Hold Fn or Right Option",
    circle: "Circle mode · Hold Fn + Control",
    clips: "Clips · Screenshots, downloads, clipboard & file shelf",
    reminders: "Apple Reminders · Synced across Mac, iPhone & Apple Watch",
    week: "Week view · Drag and drop, Daily notepad & routines",
    focus: "Focus timer · Countdown on the closed notch",
    glance: "Calendar, music & Claude / Antigravity usage on every monitor",
  };

  let activeBeat = "talk";
  let focusInterval = null;
  let focusSeconds = 24 * 60 + 58;

  const focusClockEl = document.querySelector("[data-story-focus-clock]");
  const formatClock = (total) => {
    const m = Math.floor(total / 60);
    const s = total % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  const setActiveBeat = (key) => {
    if (activeBeat === key) return;
    activeBeat = key;

    beats.forEach((b) =>
      b.classList.toggle("is-active", b.dataset.storyBeat === key)
    );
    scenes.forEach((s) =>
      s.classList.toggle("is-active", s.dataset.storyScene === key)
    );

    storyNotch.classList.toggle("is-compact", key === "focus");

    if (stageCaption && captions[key]) {
      stageCaption.textContent = captions[key];
    }

    if (key === "focus" && !prefersReducedMotion) {
      if (!focusInterval) {
        focusInterval = window.setInterval(() => {
          focusSeconds = focusSeconds > 60 ? focusSeconds - 1 : 25 * 60;
          if (focusClockEl) focusClockEl.textContent = formatClock(focusSeconds);
        }, 1000);
      }
    } else if (focusInterval) {
      window.clearInterval(focusInterval);
      focusInterval = null;
    }
  };

  // Click any story beat to inspect it immediately
  beats.forEach((beat) => {
    beat.addEventListener("click", () => {
      setActiveBeat(beat.dataset.storyBeat);
    });
  });

  // Due-task interactive Done / Snooze in Story scene
  const storyReminderLabel = document.querySelector(
    "[data-story-reminder-label]"
  );
  document.querySelectorAll("[data-story-reminder-btn]").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (!storyReminderLabel) return;
      storyReminderLabel.textContent =
        btn.dataset.storyReminderBtn === "done"
          ? "Completed · Synced to Reminders"
          : "Snoozed 15 minutes";
      window.setTimeout(() => {
        storyReminderLabel.textContent = "Call mom · 5:00 PM";
      }, 2200);
    });
  });

  // ScrollTrigger Beat Tracking on Desktop
  if (window.ScrollTrigger && !prefersReducedMotion) {
    const mm = window.gsap.matchMedia();
    mm.add("(min-width: 861px)", () => {
      beats.forEach((beat) => {
        window.ScrollTrigger.create({
          trigger: beat,
          start: "top 55%",
          end: "bottom 45%",
          onEnter: () => setActiveBeat(beat.dataset.storyBeat),
          onEnterBack: () => setActiveBeat(beat.dataset.storyBeat),
        });
      });
    });
  } else {
    // Reduced motion or no ScrollTrigger: keep first beat active and all readable
    beats.forEach((b) => b.classList.add("is-active"));
  }

  // Mobile Circle Mode SVG draw trigger on scroll into view
  const mobileCirclePreview = document.querySelector("[data-circle-preview]");
  if (mobileCirclePreview && !prefersReducedMotion && "IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            mobileCirclePreview.classList.add("circle-demo-visible");
            observer.disconnect();
          }
        });
      },
      { threshold: 0.35 }
    );
    observer.observe(mobileCirclePreview);
  }
})();
