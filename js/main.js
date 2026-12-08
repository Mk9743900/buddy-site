// LAUNCH SWITCH: true = Buddy is live
const BUDDY_LAUNCHED = true;

/* Global Navigation, Lenis Smooth Scroll, Cursor Light, Magnetic Buttons, Reveals & FAQ */

(() => {
  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  // -------------------------------------------------------
  // 0. Launch Switch CTA Updater (Get Buddy — $9 vs Notify me)
  // -------------------------------------------------------
  const GUMROAD_URL = "https://mohdisrahar.gumroad.com/l/buddy-mac";
  const NOTIFY_URL = "https://forms.gle/joZ3NUowuPsrV9Zj7";
  const ctaSelector = [
    "[data-launch-cta]",
    "a.mac-menubar__download",
    "a.try-corner-buy",
    `a[href="${GUMROAD_URL}"]`,
    `a[href="${NOTIFY_URL}"]`,
  ].join(", ");

  document.querySelectorAll(ctaSelector).forEach((btn) => {
    btn.textContent = BUDDY_LAUNCHED ? "Get Buddy — $9" : "Notify me";
    btn.setAttribute("href", BUDDY_LAUNCHED ? GUMROAD_URL : NOTIFY_URL);
    btn.setAttribute("target", "_blank");
    btn.setAttribute("rel", "noopener noreferrer");
    btn.setAttribute(
      "data-umami-event",
      BUDDY_LAUNCHED ? "buy-click" : "get-notified"
    );
  });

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

    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener("click", (e) => {
        const targetId = anchor.getAttribute("href");
        if (!targetId || targetId === "#") return;
        const el = document.querySelector(targetId);
        if (el) {
          e.preventDefault();
          lenis.scrollTo(el, { offset: -44 });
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
  // 5. Guaranteed Non-Blocking Section Reveals (Never stay stuck invisible)
  // -------------------------------------------------------
  const revealEls = Array.from(document.querySelectorAll("[data-reveal]"));
  const showEl = (el) => el.classList.add("is-revealed");

  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    revealEls.forEach(showEl);
  } else {
    document.documentElement.classList.add("reveal-ready");

    const revealVisibleOrPassed = () => {
      const limit = window.innerHeight + 100;
      revealEls.forEach((el) => {
        if (!el.classList.contains("is-revealed")) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= limit) showEl(el);
        }
      });
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            showEl(entry.target);
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "120px 0px", threshold: 0.01 }
    );

    revealEls.forEach((el) => observer.observe(el));
    revealVisibleOrPassed();
    window.addEventListener("scroll", revealVisibleOrPassed, { passive: true });
    window.addEventListener("hashchange", revealVisibleOrPassed);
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

      // Update Umami attribute after click bubbles so only opening fires "faq-open"
      window.setTimeout(() => {
        if (trigger.getAttribute("aria-expanded") === "true") {
          trigger.removeAttribute("data-umami-event");
        } else {
          trigger.setAttribute("data-umami-event", "faq-open");
        }
      }, 0);
    });
  });

  // Refresh ScrollTrigger measurements once everything settles
  if (window.ScrollTrigger) {
    window.addEventListener("load", () => {
      window.ScrollTrigger.refresh();
    });
  }

  // -------------------------------------------------------
  // 7. Pause CSS Looping Animations When Off-Screen
  // -------------------------------------------------------
  const loopContainers = Array.from(document.querySelectorAll("[data-anim-loop]"));
  if (loopContainers.length) {
    if (prefersReducedMotion) {
      loopContainers.forEach((el) => el.classList.remove("is-in-view"));
    } else if ("IntersectionObserver" in window) {
      const loopObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            entry.target.classList.toggle("is-in-view", entry.isIntersecting);
          });
        },
        { threshold: 0.05 }
      );
      loopContainers.forEach((el) => loopObserver.observe(el));
    } else {
      loopContainers.forEach((el) => el.classList.add("is-in-view"));
    }
  }
})();
