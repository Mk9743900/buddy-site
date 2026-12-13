/* =====================================================================
   Buddy · Christmas mode
   Matches the Christmas theme inside the Buddy notch app.

   ON/OFF
   - Turns itself OFF on 26 Dec 2026 00:00 (Asia/Kolkata). Nothing to do.
   - Turn it off by hand: set CHRISTMAS_MODE = false below.
   - Test: add ?xmas=1 (force on) or ?xmas=0 (force off) to any page URL.

   If this file does not run, the site stays normal ($9, normal links).
   ===================================================================== */
(function () {
  "use strict";

  const CHRISTMAS_MODE = true;
  const MODE_ENDS = Date.parse("2026-12-26T00:00:00+05:30");
  const SALE_ENDS = Date.parse("2026-12-25T23:59:59+05:30");
  const CHRISTMAS_DAY = Date.parse("2026-12-25T00:00:00+05:30");
  const BUY_URL = "https://mohdisrahar.gumroad.com/l/buddy-mac/XMAS20";
  const CODE = "XMAS20";

  const force = new URLSearchParams(location.search).get("xmas");
  const on = force === "1" ? true : force === "0" ? false : CHRISTMAS_MODE && Date.now() < MODE_ENDS;
  if (!on) return;

  document.documentElement.classList.add("xmas");

  const scriptSrc = (document.currentScript && document.currentScript.src) || location.href;
  const ART = new URL("../assets/christmas/", scriptSrc).href;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const small = window.matchMedia("(max-width: 720px)").matches;

  const el = (tag, cls, attrs) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (attrs) for (const k in attrs) n.setAttribute(k, attrs[k]);
    return n;
  };
  const img = (name, cls, style) => {
    const i = el("img", cls, { src: ART + name + ".webp", alt: "", "aria-hidden": "true", decoding: "async" });
    if (style) i.setAttribute("style", style);
    return i;
  };
  const daysToChristmas = () => Math.max(0, Math.ceil((CHRISTMAS_DAY - Date.now()) / 86400000));

  /* ---------------- banner ---------------- */
  function banner() {
    const b = el("div", "xmas-banner", { role: "region", "aria-label": "Christmas offer" });
    b.innerHTML =
      '<span class="xmas-banner__long">🎁 First 20 people get Buddy <strong>FREE</strong> with code <b>' + CODE +
      "</b> · then $7 until 25 Dec</span>" +
      '<span class="xmas-banner__short">🎁 First 20 FREE: <b>' + CODE + "</b> · then $7</span>";
    const btn = el("button", "xmas-banner__copy", { type: "button" });
    btn.textContent = "Copy code";
    btn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(CODE);
      } catch (e) {
        const t = el("textarea");
        t.value = CODE;
        document.body.appendChild(t);
        t.select();
        try { document.execCommand("copy"); } catch (e2) {}
        t.remove();
      }
      btn.textContent = "Copied!";
      setTimeout(() => (btn.textContent = "Copy code"), 1600);
    });
    b.appendChild(btn);
    document.body.prepend(b);
  }

  /* ---------------- prices + buy links ---------------- */
  const OLD = '<s class="xmas-old">$9</s>';
  function prices() {
    document.querySelectorAll('a[href*="gumroad.com/l/buddy-mac"], a[data-launch-cta]').forEach((a) => {
      if (a.getAttribute("href") && a.getAttribute("href").indexOf("gumroad.com/l/buddy-mac") === -1) return;
      a.setAttribute("href", BUY_URL);
      if (/\$9/.test(a.textContent)) a.innerHTML = a.innerHTML.replace("$9", OLD + " $7");
    });

    document.querySelectorAll(".launch-pill").forEach((p) => {
      p.textContent = "🎄 Christmas edition · v1.1";
      p.classList.add("xmas-pill");
    });
    document.querySelectorAll(".hero-live-pill span:last-child").forEach((s) => {
      s.textContent = "Buddy 1.1 Christmas update is out now.";
    });

    document.querySelectorAll(".hero-price-note").forEach((p) => {
      p.innerHTML = OLD + ' <strong class="xmas-new">$7</strong> Christmas sale · ends 25 Dec · one-time, free 1.x updates';
    });

    const h = document.querySelector("#pricing .pricing-amount");
    if (h) {
      const eyebrow = h.previousElementSibling;
      if (eyebrow && /Early Access/i.test(eyebrow.textContent)) eyebrow.textContent = "🎄 Christmas edition · v1.1";
      h.innerHTML = OLD + ' <span class="xmas-new">$7</span> USD';
      const sale = el("div", "xmas-sale");
      sale.innerHTML =
        '<span class="xmas-sale__badge">🎄 Christmas sale · ends 25 Dec</span>' +
        '<span class="xmas-sale__count" data-xmas-count></span>';
      h.insertAdjacentElement("afterend", sale);
      const p = sale.nextElementSibling;
      if (p && /\$9/.test(p.textContent)) {
        p.textContent = "One-time payment · free 1.x updates · no subscription, no per-token billing.";
      }
    }

    document.querySelectorAll("p").forEach((p) => {
      if (p.children.length === 0 && /\$9 early-access price/.test(p.textContent)) {
        p.innerHTML = p.innerHTML.replace("$9 early-access price", OLD + ' <strong class="xmas-new">$7</strong> until 25 Dec');
      }
    });

    const g = document.querySelector(".now-glance");
    if (g) {
      const d = el("span", "now-glance__item xmas-glance-days");
      d.innerHTML = '🎄 <span class="xmas-days">' + daysToChristmas() + " days to Christmas</span>";
      g.prepend(d);
    }
  }

  function countdown() {
    const nodes = document.querySelectorAll("[data-xmas-count]");
    if (!nodes.length) return;
    const tick = () => {
      let s = Math.max(0, Math.floor((SALE_ENDS - Date.now()) / 1000));
      const d = Math.floor(s / 86400); s -= d * 86400;
      const hh = Math.floor(s / 3600); s -= hh * 3600;
      const mm = Math.floor(s / 60);
      const txt = "Sale ends in <strong>" + d + "d " + String(hh).padStart(2, "0") + "h " + String(mm).padStart(2, "0") + "m</strong>";
      nodes.forEach((n) => (n.innerHTML = txt));
    };
    tick();
    setInterval(tick, 30000);
  }

  /* ---------------- snow (one loop for every canvas, 30 fps) ---------------- */
  const fields = [];
  function snowField(canvas, count, opts) {
    const f = { canvas, ctx: canvas.getContext("2d"), count, flakes: [], w: 0, h: 0, visible: true, o: opts || {} };
    const resize = () => {
      const r = canvas.getBoundingClientRect();
      const dpr = Math.min(1.5, window.devicePixelRatio || 1);
      f.w = Math.max(1, r.width); f.h = Math.max(1, r.height);
      canvas.width = Math.round(f.w * dpr); canvas.height = Math.round(f.h * dpr);
      f.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (!f.flakes.length) {
        for (let i = 0; i < count; i++) {
          f.flakes.push({
            x: Math.random(), y: Math.random(),
            r: (f.o.rmin || 0.8) + Math.random() * ((f.o.rmax || 2.4) - (f.o.rmin || 0.8)),
            v: (f.o.vmin || 14) + Math.random() * ((f.o.vmax || 38) - (f.o.vmin || 14)),
            p: Math.random() * 6.28, a: 0.35 + Math.random() * 0.55,
          });
        }
      }
      draw(f, 0);
    };
    if ("ResizeObserver" in window) new ResizeObserver(resize).observe(canvas);
    resize();
    if ("IntersectionObserver" in window) {
      new IntersectionObserver((es) => es.forEach((e) => (f.visible = e.isIntersecting))).observe(canvas);
    }
    fields.push(f);
    return f;
  }
  function draw(f, dt) {
    const c = f.ctx;
    c.clearRect(0, 0, f.w, f.h);
    c.fillStyle = "#fff";
    for (const s of f.flakes) {
      s.y += (s.v * dt) / f.h;
      s.p += dt * 0.8;
      if (s.y > 1.02) { s.y = -0.02; s.x = Math.random(); }
      const x = s.x * f.w + Math.sin(s.p) * 8;
      c.globalAlpha = s.a;
      c.beginPath();
      c.arc(x, s.y * f.h, s.r, 0, 6.2832);
      c.fill();
    }
    c.globalAlpha = 1;
  }
  let last = 0;
  function loop(t) {
    requestAnimationFrame(loop);
    if (document.hidden) { last = t; return; }
    if (t - last < 33) return;
    const dt = Math.min(0.1, (t - last) / 1000);
    last = t;
    for (const f of fields) if (f.visible) draw(f, dt);
  }

  /* ---------------- Santa → gift → kid catches it ---------------- */
  function story(scene, cfg) {
    const santa = img("santa-sleigh", "xmas-santa");
    const gift = img("gift", "xmas-gift");
    const kid = img("kid", "xmas-kid");
    scene.append(santa, gift, kid);
    let visible = false, busy = false;
    if ("IntersectionObserver" in window) {
      new IntersectionObserver((es) => es.forEach((e) => (visible = e.isIntersecting)), { threshold: 0.25 }).observe(scene);
    } else visible = true;

    const run = () => {
      if (busy || !visible || document.hidden) return;
      busy = true;
      const W = scene.clientWidth, H = scene.clientHeight;
      const sw = santa.getBoundingClientRect().width || 110;
      const y = cfg.santaY(W, H);
      const treeX = cfg.treeX * W;
      const giftX = treeX - (small ? 34 : 46);
      const groundY = H - cfg.groundTop;
      const fly = santa.animate(
        [
          { transform: `translate(${-sw - 20}px, ${y + 14}px) rotate(-4deg)`, opacity: 1 },
          { transform: `translate(${W * 0.5 - sw / 2}px, ${y}px) rotate(-1deg)`, opacity: 1, offset: 0.5 },
          { transform: `translate(${W + 20}px, ${y - 10}px) rotate(-5deg)`, opacity: 1 },
        ],
        { duration: cfg.flyMs, easing: "linear" }
      );
      // gift drops from the sleigh when Santa is above the tree
      const dropAt = ((giftX + sw * 0.15 + sw + 20) / (W + sw + 40)) * cfg.flyMs;
      setTimeout(() => {
        gift.animate(
          [
            { transform: `translate(${giftX}px, ${y + 30}px) rotate(-20deg)`, opacity: 1 },
            { transform: `translate(${giftX}px, ${groundY - 30}px) rotate(10deg)`, opacity: 1, offset: 0.92 },
            { transform: `translate(${giftX}px, ${groundY - 26}px) rotate(0deg)`, opacity: 1 },
          ],
          { duration: 2300, easing: "cubic-bezier(.45,.05,.7,.95)", fill: "forwards" }
        );
        // kid runs in from the left
        kid.src = ART + "kid.webp";
        const run1 = kid.animate(
          [
            { transform: `translate(-60px, 0)`, opacity: 1 },
            { transform: `translate(${giftX * 0.5}px, -6px)`, opacity: 1, offset: 0.5 },
            { transform: `translate(${giftX - 12}px, 0)`, opacity: 1 },
          ],
          { duration: 2200, easing: "ease-out", fill: "forwards" }
        );
        run1.onfinish = () => {
          gift.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 120, fill: "forwards" });
          kid.src = ART + "kid-gift.webp";
          const jump = kid.animate(
            [
              { transform: `translate(${giftX - 12}px, 0)`, opacity: 1 },
              { transform: `translate(${giftX - 12}px, -14px)`, opacity: 1, offset: 0.2 },
              { transform: `translate(${giftX - 12}px, 0)`, opacity: 1, offset: 0.4 },
              { transform: `translate(${giftX - 12}px, -10px)`, opacity: 1, offset: 0.6 },
              { transform: `translate(${giftX - 12}px, 0)`, opacity: 1, offset: 0.8 },
              { transform: `translate(${giftX - 12}px, 0)`, opacity: 0 },
            ],
            { duration: 3200, easing: "ease-in-out", fill: "forwards" }
          );
          jump.onfinish = () => {
            busy = false;
          };
        };
      }, Math.max(0, dropAt));
      fly.onfinish = () => {
        santa.style.opacity = "0";
      };
    };
    setTimeout(run, cfg.firstMs);
    setInterval(run, cfg.everyMs);
  }

  function ground(scene, items) {
    scene.appendChild(el("div", "xmas-ground"));
    items.forEach(([name, x, h]) => scene.appendChild(img(name, "xmas-item", `left:${x * 100}%;--h:${h}px`)));
  }

  /* ---------------- hero: the closed notch + popup screen ---------------- */
  function hero() {
    const screen = document.querySelector(".hero-mac-screen");
    if (!screen) return;
    const scene = el("div", "xmas-scene xmas-scene--hero", { "aria-hidden": "true" });
    const cv = el("canvas");
    scene.appendChild(cv);
    scene.appendChild(el("div", "xmas-moon"));
    ground(scene, [["igloo", 0.09, 40], ["snowman", 0.3, 46], ["tree", 0.62, 54], ["house", 0.88, 50]]);
    screen.prepend(scene);
    snowField(cv, small ? 26 : 46, { rmin: 0.7, rmax: 2.0, vmin: 12, vmax: 30 });

    // closed-notch Christmas moment
    const notch = screen.querySelector(".hero-mac-bar");
    if (notch && !reduce) {
      const pop = el("div", "xmas-notch-pop", { "aria-hidden": "true" });
      const pc = el("canvas");
      pop.append(pc, el("div", "xmas-moon xmas-notch-pop__moon"), el("div", "xmas-notch-pop__floor"), img("tree", "xmas-notch-pop__tree"));
      notch.appendChild(pop);
      snowField(pc, 16, { rmin: 0.6, rmax: 1.4, vmin: 10, vmax: 22 });
    }
    if (!reduce) {
      story(scene, {
        santaY: () => 52,
        treeX: 0.62,
        groundTop: 14,
        flyMs: small ? 5200 : 6800,
        firstMs: 1800,
        everyMs: 19000,
      });
    }
  }

  /* ---------------- Now panel (open notch) ---------------- */
  function nowPanel() {
    const panel = document.querySelector(".now-panel");
    if (!panel) return;
    const scene = el("div", "xmas-scene xmas-scene--now", { "aria-hidden": "true" });
    const cv = el("canvas");
    scene.appendChild(cv);
    ground(scene, [["igloo", 0.1, 44], ["snowman", 0.33, 48], ["tree", 0.56, 58], ["house", 0.88, 52]]);
    panel.appendChild(scene);
    snowField(cv, small ? 24 : 48, { rmin: 0.8, rmax: 2.2, vmin: 14, vmax: 32 });

    // moon inside the Mirror card, like the app
    const mirror = panel.querySelector('[data-now-card="mirror"]');
    if (mirror) {
      const m = el("div", "xmas-moon", { "aria-hidden": "true" });
      m.style.cssText = "position:absolute;right:26px;top:58px;--moon:30px;z-index:1";
      mirror.appendChild(m);
    }
    if (!reduce) {
      story(scene, {
        santaY: () => 6,
        treeX: 0.56,
        groundTop: 18,
        flyMs: small ? 6000 : 8200,
        firstMs: 4200,
        everyMs: 23000,
      });
    }
  }

  /* ---------------- Try it live page ---------------- */
  function tryPage() {
    const panel = document.querySelector(".try-panel");
    if (!panel) return;
    panel.classList.add("xmas-try-host");
    document.querySelectorAll(".try-card").forEach((c) => c.classList.add("now-card-xmas"));
    const scene = el("div", "xmas-scene xmas-scene--now", { "aria-hidden": "true" });
    const cv = el("canvas");
    scene.appendChild(cv);
    ground(scene, [["igloo", 0.1, 40], ["snowman", 0.33, 44], ["tree", 0.56, 52], ["house", 0.88, 48]]);
    panel.appendChild(scene);
    snowField(cv, small ? 22 : 40, { rmin: 0.8, rmax: 2.0, vmin: 14, vmax: 30 });
    if (!reduce) {
      story(scene, { santaY: () => 8, treeX: 0.56, groundTop: 18, flyMs: 7600, firstMs: 3000, everyMs: 22000 });
    }
  }

  /* ---------------- page snow ---------------- */
  function pageSnow() {
    const c = el("canvas", "xmas-snow-page", { "aria-hidden": "true" });
    document.body.appendChild(c);
    snowField(c, small ? 30 : 60, { rmin: 0.7, rmax: 2.2, vmin: 16, vmax: 42 });
  }

  /* ---------------- push people to "Try it live" ---------------- */
  const TRY_URL = new URL("../try/", scriptSrc).href;
  function tryFocus() {
    if (!document.querySelector(".hero")) return; // home page only

    // 1. hero: the Try button glows and says what it is
    const heroTry = document.querySelector('.hero-actions a[href="./try/"]');
    if (heroTry) {
      heroTry.innerHTML = "🎄 Try it live";
      heroTry.classList.add("xmas-try-btn");
      heroTry.setAttribute("data-umami-event", "try-live-hero");
      const note = el("p", "xmas-try-note");
      note.textContent = "Free · runs in your browser · no download";
      document.querySelector(".hero-actions").insertAdjacentElement("afterend", note);
    }

    // 2. right after the Now demo: "feel it yourself"
    const strip = document.querySelector(".now-privacy-strip");
    if (strip) {
      const box = el("div", "xmas-try-cta");
      box.innerHTML =
        '<p class="xmas-try-cta__title">Liked the snow? Hover the real thing.</p>' +
        '<p class="xmas-try-cta__sub">Open Buddy\'s Christmas notch in your browser: hover it, switch tabs, watch Santa fly by. Free, no download.</p>';
      const a = el("a", "btn btn--primary xmas-try-cta__btn", { href: TRY_URL, "data-umami-event": "try-live-now" });
      a.textContent = "🎄 Try it live";
      box.appendChild(a);
      strip.insertAdjacentElement("beforebegin", box);
    }

    // 3. floating pill after the hero (can be closed)
    let closed = false;
    try { closed = sessionStorage.getItem("xmasTryClosed") === "1"; } catch (e) {}
    if (!closed) {
      const pill = el("div", "xmas-try-float", { role: "complementary", "aria-label": "Try Buddy live" });
      const a = el("a", "xmas-try-float__link", { href: TRY_URL, "data-umami-event": "try-live-float" });
      a.innerHTML = '<span aria-hidden="true">🎄</span> Try Buddy live <span class="xmas-try-float__sub">free · in your browser</span>';
      const x = el("button", "xmas-try-float__close", { type: "button", "aria-label": "Close" });
      x.textContent = "×";
      x.addEventListener("click", () => {
        pill.remove();
        try { sessionStorage.setItem("xmasTryClosed", "1"); } catch (e) {}
      });
      pill.append(a, x);
      document.body.appendChild(pill);
      const hero = document.querySelector(".hero");
      const pricing = document.querySelector("#pricing");
      const upd = () => {
        const past = hero.getBoundingClientRect().bottom < 0;
        const atPrice = pricing && pricing.getBoundingClientRect().top < innerHeight && pricing.getBoundingClientRect().bottom > 0;
        pill.classList.toggle("is-on", past && !atPrice);
      };
      addEventListener("scroll", upd, { passive: true });
      upd();
    }

    // 4. banner: a link to try it
    const b = document.querySelector(".xmas-banner");
    if (b) {
      const t = el("a", "xmas-banner__try", { href: TRY_URL, "data-umami-event": "try-live-banner" });
      t.textContent = "Try it live →";
      b.appendChild(t);
    }
  }

  function start() {
    // The Try page puts the notch at the very top of the screen: no banner there.
    if (document.querySelector("[data-try-stage]")) document.documentElement.classList.add("xmas-try");
    else banner();
    prices();
    countdown();
    tryFocus();
    pageSnow();
    hero();
    nowPanel();
    tryPage();
    if (!reduce) requestAnimationFrame(loop);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
