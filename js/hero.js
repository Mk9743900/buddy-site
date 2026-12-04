/* Hero MacBook Notch Drop -> Dynamic Island -> Buddy Panel Choreography */

(() => {
  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;
  const isMobile = () => window.matchMedia("(max-width: 720px)").matches;

  const notch = document.querySelector("[data-hero-notch]");
  const breathHalo = document.querySelector(".notch-breath-halo");
  const islandPill = document.querySelector(".notch-island-pill");
  const panelShell = document.querySelector(".notch-panel-shell");
  const heroCopy = document.querySelector(".hero-copy");
  const replayBtn = document.querySelector("[data-replay-hero]");

  if (!notch || !panelShell || !heroCopy) return;

  // Interactive Tabs in Hero Panel
  const tabs = Array.from(document.querySelectorAll("[data-hero-tab]"));
  const views = Array.from(document.querySelectorAll("[data-hero-view]"));

  const activateTab = (tabName) => {
    tabs.forEach((t) => {
      const selected = t.dataset.heroTab === tabName;
      t.setAttribute("aria-selected", String(selected));
      t.tabIndex = selected ? 0 : -1;
    });
    views.forEach((v) => {
      v.classList.toggle("is-active", v.dataset.heroView === tabName);
    });
    if (notch.classList.contains("is-expanded") && isMobile()) {
      notch.style.height = "auto";
    }
  };

  tabs.forEach((tab, idx) => {
    tab.addEventListener("click", () => activateTab(tab.dataset.heroTab));
    tab.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        e.preventDefault();
        const dir = e.key === "ArrowRight" ? 1 : -1;
        const next = tabs[(idx + dir + tabs.length) % tabs.length];
        next.focus();
        activateTab(next.dataset.heroTab);
      }
    });
  });

  // Hero Reminder Done / Snooze micro-feedback
  const reminderStatus = document.querySelector("[data-hero-reminder-text]");
  document.querySelectorAll("[data-hero-reminder-action]").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (!reminderStatus) return;
      const action = btn.dataset.heroReminderAction;
      reminderStatus.textContent =
        action === "done"
          ? "Done — synced to Apple Reminders"
          : "Snoozed for 15 min";
      window.setTimeout(() => {
        reminderStatus.textContent = "Call mom · 5:00 PM";
      }, 2400);
    });
  });

  let heroTl = null;

  const measurePanelHeight = () => {
    const prevWidth = notch.style.width;
    const prevHeight = notch.style.height;
    const prevOpacity = panelShell.style.opacity;

    notch.style.width = isMobile() ? "100%" : "720px";
    notch.style.height = "auto";
    panelShell.style.opacity = "1";
    const measured = Math.max(264, notch.scrollHeight);

    notch.style.width = prevWidth;
    notch.style.height = prevHeight;
    panelShell.style.opacity = prevOpacity;
    return measured;
  };

  const showFinalHeroState = () => {
    notch.classList.add("is-expanded");
    notch.style.width = isMobile() ? "100%" : "720px";
    notch.style.height = "auto";
    notch.style.borderRadius = "28px";
    notch.style.transform = `translateY(${isMobile() ? 44 : 50}px)`;
    notch.style.boxShadow = "var(--panel-shadow)";
    if (islandPill) islandPill.style.opacity = "0";
    if (breathHalo) breathHalo.style.opacity = "0";
    panelShell.style.opacity = "1";
    heroCopy.style.opacity = "1";
    heroCopy.style.transform = "none";
  };

  const playHeroSequence = () => {
    if (prefersReducedMotion || !window.gsap) {
      showFinalHeroState();
      return;
    }

    if (heroTl) heroTl.kill();

    activateTab("workspace");
    notch.classList.remove("is-expanded");

    const startW = isMobile() ? 126 : 174;
    const startH = isMobile() ? 34 : 36;
    const dropY = isMobile() ? 44 : 50;
    const islandW = isMobile() ? 248 : 310;
    const islandH = isMobile() ? 44 : 48;
    const stageWidth =
      notch.parentElement?.clientWidth || Math.min(720, window.innerWidth - 32);
    const targetW = isMobile() ? stageWidth : Math.min(720, stageWidth);
    const targetH = measurePanelHeight();

    const gsap = window.gsap;

    gsap.set(notch, {
      width: startW,
      height: startH,
      y: 0,
      borderRadius: isMobile() ? "0px 0px 14px 14px" : "0px 0px 16px 16px",
      boxShadow: "0 0 0 0 rgba(79,140,255,0)",
    });
    if (breathHalo) gsap.set(breathHalo, { opacity: 0, scale: 0.9 });
    if (islandPill) gsap.set(islandPill, { opacity: 0, scale: 0.94 });
    gsap.set(panelShell, { opacity: 0, y: 8 });
    gsap.set(heroCopy, { opacity: 0, y: 22 });

    heroTl = gsap.timeline({
      defaults: { ease: "power3.out" },
      onComplete: () => {
        notch.classList.add("is-expanded");
        notch.style.height = "auto";
        if (isMobile()) {
          notch.style.width = "100%";
        }
      },
    });

    // Phase 1: Black MacBook notch gently breathes at top-center
    heroTl
      .to(breathHalo, {
        opacity: 0.95,
        scale: 1.08,
        duration: 0.42,
        ease: "sine.inOut",
      })
      .to(breathHalo, {
        opacity: 0.35,
        scale: 0.95,
        duration: 0.3,
        ease: "sine.inOut",
      })

      // Phase 2: Drops down out of the menu bar notch like Dynamic Island
      .to(
        notch,
        {
          y: dropY,
          width: islandW,
          height: islandH,
          borderRadius: 26,
          boxShadow:
            "0 20px 50px rgba(0, 0, 0, 0.85), 0 0 32px rgba(79, 140, 255, 0.24)",
          duration: 0.48,
          ease: "back.out(1.2)",
        },
        "-=0.04"
      )
      .to(
        islandPill,
        { opacity: 1, scale: 1, duration: 0.22, ease: "power2.out" },
        "<+0.14"
      )
      .to(breathHalo, { opacity: 0, duration: 0.28 }, "<")

      .to(islandPill, { opacity: 0, duration: 0.16 }, "+=0.26")

      // Phase 3: Morphs cleanly into Buddy's 3-tab panel
      .to(
        notch,
        {
          width: targetW,
          height: targetH,
          borderRadius: 28,
          boxShadow:
            "0 30px 90px rgba(0, 0, 0, 0.9), 0 12px 44px rgba(79, 140, 255, 0.11)",
          duration: 0.54,
          ease: "power4.out",
        },
        "-=0.06"
      )
      .to(
        panelShell,
        {
          opacity: 1,
          y: 0,
          duration: 0.34,
          ease: "power2.out",
        },
        "-=0.28"
      )

      // Phase 4: Headline & CTA buttons fade up
      .to(
        heroCopy,
        {
          opacity: 1,
          y: 0,
          duration: 0.52,
          ease: "power3.out",
        },
        "-=0.16"
      );
  };

  playHeroSequence();

  if (replayBtn) {
    replayBtn.addEventListener("click", playHeroSequence);
  }
})();
