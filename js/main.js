/* Global Navigation, Lenis Smooth Scroll, Cursor Light, Magnetic Buttons, Reveals & FAQ */

(() => {
  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  // -------------------------------------------------------
  // 1. Mobile Menu Drawer
  // -------------------------------------------------------
  const toggleBtn = document.querySelector("[data-menu-toggle]");
  const drawer = document.querySelector("[data-mobile-drawer]");
  if (toggleBtn && drawer) {
    const closeDrawer = () => {
      drawer.classList.remove("is-open");
      toggleBtn.setAttribute("aria-expanded", "false");
    };

    toggleBtn.addEventListener("click", () => {
      const open = drawer.classList.toggle("is-open");
      toggleBtn.setAttribute("aria-expanded", String(open));
    });

    drawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeDrawer);
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeDrawer();
    });
  }

  // -------------------------------------------------------
  // 2. Lenis Smooth Scroll + GSAP ScrollTrigger Sync
  // -------------------------------------------------------
  if (window.gsap && window.ScrollTrigger) {
    window.gsap.registerPlugin(window.ScrollTrigger);
  }

  let lenis = null;
  if (window.Lenis && !prefersReducedMotion) {
    lenis = new window.Lenis({
      duration: 1.15,
      smoothWheel: true,
      touchMultiplier: 1.4,
    });

    if (window.ScrollTrigger) {
      lenis.on("scroll", window.ScrollTrigger.update);
    }

    if (window.gsap) {
      window.gsap.ticker.add((time) => {
        lenis.raf(time * 1000);
      });
      window.gsap.ticker.lagSmoothing(0);
    } else {
      const raf = (time) => {
        lenis.raf(time);
        requestAnimationFrame(raf);
      };
      requestAnimationFrame(raf);
    }

    // Smooth anchor navigation via Lenis
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener("click", (e) => {
        const targetId = anchor.getAttribute("href");
        if (!targetId || targetId === "#") return;
        const el = document.querySelector(targetId);
        if (el) {
          e.preventDefault();
          lenis.scrollTo(el, { offset: -48 });
        }
      });
    });
  }

  // -------------------------------------------------------
  // 3. Subtle Cursor-Following Spotlight (Desktop Fine Pointer)
  // -------------------------------------------------------
  const spotlight = document.querySelector(".cursor-spotlight");
  if (
    spotlight &&
    !prefersReducedMotion &&
    window.matchMedia("(hover: hover) and (pointer: fine)").matches
  ) {
    let targetX = -999;
    let targetY = -999;
    let currentX = -999;
    let currentY = -999;
    let active = false;

    window.addEventListener(
      "pointermove",
      (e) => {
        targetX = e.clientX - 270;
        targetY = e.clientY - 270;
        if (!active) {
          active = true;
          currentX = targetX;
          currentY = targetY;
          spotlight.classList.add("is-active");
        }
      },
      { passive: true }
    );

    const tickSpotlight = () => {
      if (active) {
        currentX += (targetX - currentX) * 0.14;
        currentY += (targetY - currentY) * 0.14;
        spotlight.style.transform = `translate3d(${currentX.toFixed(
          1
        )}px, ${currentY.toFixed(1)}px, 0)`;
      }
      requestAnimationFrame(tickSpotlight);
    };
    requestAnimationFrame(tickSpotlight);
  }

  // -------------------------------------------------------
  // 4. Magnetic Hover Pull on Primary & Secondary CTAs
  // -------------------------------------------------------
  if (
    !prefersReducedMotion &&
    window.matchMedia("(hover: hover) and (pointer: fine)").matches
  ) {
    document.querySelectorAll("[data-magnetic]").forEach((btn) => {
      btn.addEventListener("pointermove", (e) => {
        const rect = btn.getBoundingClientRect();
        const relX = e.clientX - rect.left - rect.width / 2;
        const relY = e.clientY - rect.top - rect.height / 2;
        btn.style.transform = `translate3d(${(relX * 0.16).toFixed(1)}px, ${(
          relY * 0.2
        ).toFixed(1)}px, 0)`;
      });
      btn.addEventListener("pointerleave", () => {
        btn.style.transform = "";
      });
    });
  }

  // -------------------------------------------------------
  // 5. Gentle Scroll Section Reveals (Non-blocking)
  // -------------------------------------------------------
  if (!prefersReducedMotion && window.gsap && window.ScrollTrigger) {
    document.querySelectorAll("[data-reveal]").forEach((el) => {
      window.gsap.fromTo(
        el,
        { opacity: 0, y: 24 },
        {
          opacity: 1,
          y: 0,
          duration: 0.65,
          ease: "power3.out",
          scrollTrigger: {
            trigger: el,
            start: "top 86%",
            once: true,
          },
        }
      );
    });
  }

  // -------------------------------------------------------
  // 6. Accessible FAQ Accordion
  // -------------------------------------------------------
  document.querySelectorAll("[data-faq-trigger]").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const item = trigger.closest(".faq-item");
      const expanded = trigger.getAttribute("aria-expanded") === "true";
      trigger.setAttribute("aria-expanded", String(!expanded));
      if (item) item.classList.toggle("is-open", !expanded);
    });
  });
})();
