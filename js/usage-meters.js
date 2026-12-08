/* AI Limits Highlight Section: Draining Claude Asterisk + Antigravity Meter */

(() => {
  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  const stage = document.querySelector("[data-usage-stage]");
  // Also support page when only surprise card or usage stage exists

  const liquidGroup = stage ? stage.querySelector("[data-claude-liquid]") : null;
  const claudePctEl = stage ? stage.querySelector("[data-claude-pct]") : null;
  const agFill = stage ? stage.querySelector("[data-ag-fill]") : null;
  const agPctEl = stage ? stage.querySelector("[data-ag-pct]") : null;
  const frontAppLabel = stage ? stage.querySelector("[data-usage-front-app]") : null;
  const replayBtn = stage ? stage.querySelector("[data-usage-replay]") : null;
  const appSwitchBtns = stage ? Array.from(stage.querySelectorAll("[data-usage-app-btn]")) : [];
  const claudeWrap = stage ? stage.querySelector("[data-claude-meter-wrap]") : null;
  const agWrap = stage ? stage.querySelector("[data-ag-meter-wrap]") : null;

  // Surprise Feature Card elements inside #features
  const surpriseCard = document.querySelector("[data-surprise-card]");
  const surpriseLiquid = surpriseCard ? surpriseCard.querySelector("[data-surprise-liquid]") : null;
  const surprisePctEl = surpriseCard ? surpriseCard.querySelector("[data-surprise-pct]") : null;
  const surpriseAgFill = surpriseCard ? surpriseCard.querySelector("[data-surprise-ag-fill]") : null;
  const surpriseAgPctEl = surpriseCard ? surpriseCard.querySelector("[data-surprise-ag-pct]") : null;
  const surpriseWrap = surpriseCard ? surpriseCard.querySelector("[data-surprise-meter-wrap]") : null;
  const surpriseAgWrap = surpriseCard ? surpriseCard.querySelector("[data-surprise-ag-wrap]") : null;

  if (!liquidGroup && !surpriseLiquid) return;

  let drainTl = null;
  let hasPlayed = false;

  // Map usage percentage (0..100 used) -> liquid Y offset inside 48x48 viewBox
  // 0% used = full glass (y=2), 100% used = drained (y=44)
  const setLevels = (claudeUsed, agUsed) => {
    const cPct = Math.max(0, Math.min(100, Math.round(claudeUsed)));
    const aPct = Math.max(0, Math.min(100, Math.round(agUsed)));
    const yOffset = 2 + (cPct / 100) * 41;

    if (liquidGroup) {
      liquidGroup.setAttribute("transform", `translate(0, ${yOffset.toFixed(2)})`);
    }
    if (claudePctEl) {
      claudePctEl.textContent = `Claude · ${cPct}% used`;
    }
    if (agFill) {
      agFill.style.width = `${aPct}%`;
    }
    if (agPctEl) {
      agPctEl.textContent = `Antigravity · ${aPct}% used`;
    }

    if (surpriseLiquid) {
      surpriseLiquid.setAttribute("transform", `translate(0, ${yOffset.toFixed(2)})`);
    }
    if (surprisePctEl) {
      surprisePctEl.textContent = `${Math.max(0, 100 - cPct)}% remaining`;
    }
    if (surpriseAgFill) {
      surpriseAgFill.style.width = `${Math.max(0, 100 - aPct)}%`;
    }
    if (surpriseAgPctEl) {
      surpriseAgPctEl.textContent = `${Math.max(0, 100 - aPct)}% remaining`;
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
  [claudeWrap, agWrap, surpriseWrap, surpriseAgWrap].forEach((wrap) => {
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
        const anyVisible = entries.some((entry) => entry.isIntersecting);
        if (anyVisible) {
          if (!hasPlayed) {
            hasPlayed = true;
            playDrainSequence();
          } else if (drainTl) {
            drainTl.play();
          }
        } else if (drainTl) {
          drainTl.pause();
        }
      },
      { threshold: 0.15 }
    );
    if (stage) observer.observe(stage);
    if (surpriseCard) observer.observe(surpriseCard);
  } else {
    playDrainSequence();
  }
})();
