/* Dedicated On-Device AI Section Animation (Waveform -> Opening Safari -> Playing music) */

(() => {
  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  const stage = document.querySelector("[data-ai-stage]");
  if (!stage) return;

  const statePanels = Array.from(stage.querySelectorAll("[data-ai-notch-state]"));
  const stepButtons = Array.from(stage.querySelectorAll("[data-ai-step-btn]"));
  const safariMock = stage.querySelector("[data-ai-safari-mock]");
  const musicMock = stage.querySelector("[data-ai-music-mock]");

  const steps = ["voice", "safari", "music"];
  let currentIdx = 0;
  let cycleTimer = null;
  let isVisible = false;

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
  };

  const startCycle = () => {
    if (prefersReducedMotion || cycleTimer) return;
    cycleTimer = window.setInterval(() => {
      if (!isVisible) return;
      const nextStep = steps[(currentIdx + 1) % steps.length];
      setAiStep(nextStep);
    }, 2400);
  };

  stepButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      stopCycle();
      setAiStep(btn.dataset.aiStepBtn);
      startCycle();
    });
  });

  if (prefersReducedMotion) {
    // Show complete static state immediately for reduced motion
    setAiStep("music");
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
      { threshold: 0.25 }
    );
    observer.observe(stage);
  } else {
    isVisible = true;
    startCycle();
  }
})();
