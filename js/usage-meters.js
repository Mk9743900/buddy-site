/* AI Limits Highlight Section: Draining Claude Asterisk + Antigravity Meter */

(() => {
  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  const stage = document.querySelector("[data-usage-stage]");
  if (!stage) return;

  const liquidGroup = stage.querySelector("[data-claude-liquid]");
  const claudePctEl = stage.querySelector("[data-claude-pct]");
  const agFill = stage.querySelector("[data-ag-fill]");
  const agPctEl = stage.querySelector("[data-ag-pct]");
  const frontAppLabel = stage.querySelector("[data-usage-front-app]");
  const replayBtn = stage.querySelector("[data-usage-replay]");
  const appSwitchBtns = Array.from(stage.querySelectorAll("[data-usage-app-btn]"));
  const claudeWrap = stage.querySelector("[data-claude-meter-wrap]");
  const agWrap = stage.querySelector("[data-ag-meter-wrap]");

  if (!liquidGroup || !agFill) return;

  let drainTl = null;
  let hasPlayed = false;

  // Map usage percentage (0..100 used) -> liquid Y offset inside 48x48 viewBox
  // 0% used = full glass (y=2), 100% used = drained (y=44)
  const setLevels = (claudeUsed, agUsed) => {
    const cPct = Math.max(0, Math.min(100, Math.round(claudeUsed)));
    const aPct = Math.max(0, Math.min(100, Math.round(agUsed)));
    const yOffset = 2 + (cPct / 100) * 41;

    liquidGroup.setAttribute("transform", `translate(0, ${yOffset.toFixed(2)})`);
    if (claudePctEl) {
      claudePctEl.textContent = `Claude · ${cPct}% used`;
    }
    agFill.style.width = `${aPct}%`;
    if (agPctEl) {
      agPctEl.textContent = `Antigravity · ${aPct}% used`;
    }
  };

  const playDrainSequence = () => {
    if (prefersReducedMotion || !window.gsap) {
      setLevels(68, 42);
      return;
    }

    if (drainTl) drainTl.kill();
    const state = { claude: 12, ag: 18 };
    setLevels(state.claude, state.ag);

    drainTl = window.gsap.timeline({
      repeat: -1,
      repeatDelay: 1.4,
    });

    drainTl
      .to(state, {
        claude: 84,
        ag: 64,
        duration: 3.4,
        ease: "power1.inOut",
        onUpdate: () => setLevels(state.claude, state.ag),
      })
      .to({}, { duration: 1.6 })
      .to(state, {
        claude: 12,
        ag: 18,
        duration: 1.0,
        ease: "power2.out",
        onUpdate: () => setLevels(state.claude, state.ag),
      });
  };

  // Front-app context switcher (shows how meter spotlights active app)
  appSwitchBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.usageAppBtn;
      appSwitchBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-pressed", String(active));
      });
      if (frontAppLabel) {
        frontAppLabel.textContent =
          target === "claude"
            ? "Front app: Claude"
            : target === "antigravity"
            ? "Front app: Antigravity"
            : "Front app: Claude or Antigravity";
      }
      if (claudeWrap) claudeWrap.classList.toggle("is-dimmed", target === "antigravity");
      if (agWrap) agWrap.classList.toggle("is-dimmed", target === "claude");
    });
  });

  // Tap/click support on touch devices to show/pin percentage tooltip
  [claudeWrap, agWrap].forEach((wrap) => {
    if (!wrap) return;
    wrap.addEventListener("click", () => {
      wrap.classList.toggle("is-tooltip-pinned");
    });
  });

  if (replayBtn) {
    replayBtn.addEventListener("click", playDrainSequence);
  }

  if (prefersReducedMotion) {
    setLevels(68, 42);
    return;
  }

  setLevels(12, 18);

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            if (!hasPlayed) {
              hasPlayed = true;
              playDrainSequence();
            } else if (drainTl) {
              drainTl.play();
            }
          } else if (drainTl) {
            drainTl.pause();
          }
        });
      },
      { threshold: 0.2 }
    );
    observer.observe(stage);
  } else {
    playDrainSequence();
  }
})();
