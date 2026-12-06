/* "Hold Fn to talk" + On-Device AI Actions (Fn Press -> Waveform -> Typed Reply -> Safari -> Music) */

(() => {
  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  const stage = document.querySelector("[data-ai-stage]");
  if (!stage) return;

  const statePanels = Array.from(stage.querySelectorAll("[data-ai-notch-state]"));
  const stepButtons = Array.from(stage.querySelectorAll("[data-ai-step-btn]"));
  const fnKey = stage.querySelector("[data-ai-fn-key]");
  const replyTextEl = stage.querySelector("[data-ai-typed-reply]");
  const safariMock = stage.querySelector("[data-ai-safari-mock]");
  const musicMock = stage.querySelector("[data-ai-music-mock]");

  const fullReply = "It’s 3:15 PM — opening Safari and playing music.";
  const steps = ["voice", "safari", "music"];
  let currentIdx = 0;
  let cycleTimer = null;
  let typeTimer = null;
  let pressTimer = null;
  let isVisible = false;

  const stopTyping = () => {
    window.clearInterval(typeTimer);
    window.clearTimeout(pressTimer);
  };

  const typeReply = () => {
    stopTyping();
    if (!replyTextEl) return;

    if (prefersReducedMotion) {
      replyTextEl.textContent = fullReply;
      return;
    }

    if (fnKey) fnKey.classList.add("is-pressed");
    replyTextEl.textContent = "";
    let i = 0;

    pressTimer = window.setTimeout(() => {
      if (fnKey) fnKey.classList.remove("is-pressed");
      typeTimer = window.setInterval(() => {
        i += 1;
        replyTextEl.textContent = fullReply.slice(0, i);
        if (i >= fullReply.length) {
          window.clearInterval(typeTimer);
        }
      }, 26);
    }, 450);
  };

  const setAiStep = (stepName) => {
    currentIdx = Math.max(0, steps.indexOf(stepName));

    statePanels.forEach((panel) => {
      panel.classList.toggle("is-active", panel.dataset.aiNotchState === stepName);
    });

    stepButtons.forEach((btn) => {
      const active = btn.dataset.aiStepBtn === stepName;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });

    if (stepName === "voice") {
      typeReply();
    } else {
      stopTyping();
      if (fnKey) fnKey.classList.remove("is-pressed");
      if (replyTextEl && !replyTextEl.textContent) {
        replyTextEl.textContent = fullReply;
      }
    }

    if (safariMock) {
      safariMock.classList.toggle(
        "is-visible",
        stepName === "safari" || stepName === "music"
      );
    }

    if (musicMock) {
      musicMock.classList.toggle("is-visible", stepName === "music");
    }
  };

  const stopCycle = () => {
    if (cycleTimer) {
      window.clearInterval(cycleTimer);
      cycleTimer = null;
    }
    stopTyping();
  };

  const startCycle = () => {
    if (prefersReducedMotion || cycleTimer) return;
    cycleTimer = window.setInterval(() => {
      if (!isVisible) return;
      const nextStep = steps[(currentIdx + 1) % steps.length];
      setAiStep(nextStep);
    }, 3000);
  };

  stepButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      stopCycle();
      setAiStep(btn.dataset.aiStepBtn);
      startCycle();
    });
  });

  if (fnKey) {
    fnKey.addEventListener("click", () => {
      stopCycle();
      setAiStep("voice");
      startCycle();
    });
  }

  if (prefersReducedMotion) {
    setAiStep("music");
    if (replyTextEl) replyTextEl.textContent = fullReply;
    if (safariMock) safariMock.classList.add("is-visible");
    if (musicMock) musicMock.classList.add("is-visible");
    return;
  }

  setAiStep("voice");

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          isVisible = entry.isIntersecting;
          if (isVisible) {
            startCycle();
          } else {
            stopCycle();
          }
        });
      },
      { threshold: 0.15 }
    );
    observer.observe(stage);
  } else {
    isVisible = true;
    startCycle();
  }
})();
