/* Launch Countdown to Thursday 10 Dec 2026, 10:00 IST (2026-12-10T04:30:00Z) */

(() => {
  const TARGET_ISO = "2026-12-10T04:30:00Z";
  const targetMs = Date.parse(TARGET_ISO);
  if (Number.isNaN(targetMs)) return;

  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  const heroWrap = document.querySelector("[data-countdown-hero]");
  const navWrap = document.querySelector("[data-countdown-nav]");
  const localTimeEl = document.querySelector("[data-countdown-localtime]");

  if (!heroWrap && !navWrap) return;

  const heroGridEl = heroWrap
    ? heroWrap.querySelector("[data-countdown-grid]")
    : null;
  const heroLiveEl = heroWrap
    ? heroWrap.querySelector("[data-countdown-live]")
    : null;
  const navTextEl = navWrap
    ? navWrap.querySelector("[data-countdown-nav-text]")
    : null;
  const navLiveEl = navWrap
    ? navWrap.querySelector("[data-countdown-live]")
    : null;

  const unitEls = {
    days: Array.from(document.querySelectorAll('[data-cd-unit="days"]')),
    hours: Array.from(document.querySelectorAll('[data-cd-unit="hours"]')),
    minutes: Array.from(document.querySelectorAll('[data-cd-unit="minutes"]')),
    seconds: Array.from(document.querySelectorAll('[data-cd-unit="seconds"]')),
  };

  // Show launch time in the visitor's own time zone via Intl.DateTimeFormat
  if (localTimeEl && typeof Intl !== "undefined" && Intl.DateTimeFormat) {
    try {
      const targetDate = new Date(targetMs);
      const parts = new Intl.DateTimeFormat(undefined, {
        weekday: "short",
        day: "numeric",
        month: "short",
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      }).formatToParts(targetDate);

      const part = (type) => parts.find((p) => p.type === type)?.value || "";
      const weekday = part("weekday");
      const day = part("day");
      const month = part("month");
      const hour = part("hour");
      const minute = part("minute");
      const dayPeriod = part("dayPeriod");

      if (weekday && day && month && hour && minute) {
        const period = dayPeriod ? ` ${dayPeriod.toUpperCase()}` : "";
        localTimeEl.textContent = `${weekday} ${day} ${month}, ${hour}:${minute}${period} your time`;
      } else {
        localTimeEl.textContent = `${new Intl.DateTimeFormat(undefined, {
          dateStyle: "medium",
          timeStyle: "short",
        }).format(targetDate)} your time`;
      }
    } catch {
      localTimeEl.textContent = "Thu 10 Dec, 10:00 AM IST";
    }
  }

  const prevValues = { days: null, hours: null, minutes: null, seconds: null };
  let timerId = null;

  const pad = (value) => String(Math.max(0, value)).padStart(2, "0");

  const triggerTick = (el) => {
    if (prefersReducedMotion) return;
    el.classList.remove("is-ticking");
    void el.offsetWidth;
    el.classList.add("is-ticking");
  };

  const applyLiveState = () => {
    if (heroGridEl) heroGridEl.hidden = true;
    if (heroLiveEl) heroLiveEl.hidden = false;
    if (localTimeEl) localTimeEl.hidden = true;

    if (navTextEl) navTextEl.hidden = true;
    if (navLiveEl) navLiveEl.hidden = false;

    if (timerId !== null) {
      window.clearInterval(timerId);
      timerId = null;
    }
  };

  const tick = () => {
    const remainingMs = targetMs - Date.now();
    if (remainingMs <= 0) {
      applyLiveState();
      return false;
    }

    const totalSeconds = Math.floor(remainingMs / 1000);
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    const next = {
      days: pad(days),
      hours: pad(hours),
      minutes: pad(minutes),
      seconds: pad(seconds),
    };

    Object.keys(next).forEach((key) => {
      const value = next[key];
      const changed = prevValues[key] !== null && prevValues[key] !== value;
      unitEls[key].forEach((el) => {
        el.textContent = value;
        if (changed) triggerTick(el);
      });
      prevValues[key] = value;
    });

    if (navTextEl) {
      navTextEl.textContent = `${next.days}d ${next.hours}h ${next.minutes}m ${next.seconds}s`;
    }

    return true;
  };

  if (tick()) {
    timerId = window.setInterval(tick, 1000);
  }

  // Track Umami "countdown-view" once per visit when the hero countdown enters view
  if (heroWrap) {
    const SESSION_KEY = "buddy_countdown_view_sent";
    let alreadySent = false;

    try {
      alreadySent = window.sessionStorage.getItem(SESSION_KEY) === "1";
    } catch {
      alreadySent = false;
    }

    const recordView = () => {
      if (alreadySent) return;
      alreadySent = true;
      try {
        window.sessionStorage.setItem(SESSION_KEY, "1");
      } catch {
        // Ignore restricted storage
      }

      const send = () => {
        if (window.umami && typeof window.umami.track === "function") {
          window.umami.track("countdown-view");
          return true;
        }
        return false;
      };

      if (!send()) {
        window.addEventListener("load", () => send(), { once: true });
      }
    };

    if (!alreadySent) {
      if ("IntersectionObserver" in window) {
        const observer = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting) {
                recordView();
                observer.disconnect();
              }
            });
          },
          { threshold: 0.2 }
        );
        observer.observe(heroWrap);
      } else {
        recordView();
      }
    }
  }
})();
