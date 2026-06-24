/* =========================================================
   J. JOSEPH SALON — interactions
   GSAP + ScrollTrigger + Lenis
   ========================================================= */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var isTouch = window.matchMedia("(hover: none), (pointer: coarse)").matches;
  var hasGSAP = typeof window.gsap !== "undefined";

  if (hasGSAP && window.ScrollTrigger) gsap.registerPlugin(ScrollTrigger);
  if (hasGSAP && window.ScrollToPlugin) gsap.registerPlugin(ScrollToPlugin);

  document.getElementById("yr").textContent = new Date().getFullYear();

  /* ---------------------------------------------------------
     Smooth scroll (Lenis) wired to GSAP ticker + ScrollTrigger
  --------------------------------------------------------- */
  var lenis = null;
  function initSmoothScroll() {
    if (reduceMotion || typeof window.Lenis === "undefined") return;
    lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 1, smoothWheel: true });
    lenis.on("scroll", function () { if (window.ScrollTrigger) ScrollTrigger.update(); });
    if (hasGSAP) {
      gsap.ticker.add(function (time) { lenis.raf(time * 1000); });
      gsap.ticker.lagSmoothing(0);
    } else {
      requestAnimationFrame(function raf(t) { lenis.raf(t); requestAnimationFrame(raf); });
    }
  }

  function scrollTo(target) {
    var el = typeof target === "string" ? document.querySelector(target) : target;
    if (!el) return;
    if (lenis) lenis.scrollTo(el, { offset: 0, duration: 1.2 });
    else el.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
  }

  /* ---------------------------------------------------------
     Preloader
  --------------------------------------------------------- */
  function runPreloader(done) {
    var pre = document.getElementById("preloader");
    var countEl = document.getElementById("plCount");
    if (!pre) { done(); return; }
    if (reduceMotion || !hasGSAP) {
      pre.style.display = "none";
      done();
      return;
    }
    var counter = { v: 0 };
    var tl = gsap.timeline({ onComplete: function () { pre.style.display = "none"; done(); } });
    tl.to(".pl-stroke", { strokeDashoffset: 0, duration: 1.1, stagger: 0.15, ease: "power2.inOut" }, 0)
      .to(".preloader__word", { opacity: 1, letterSpacing: "0.2em", duration: 1, ease: "power2.out" }, 0.3)
      .to(counter, {
        v: 100, duration: 1.4, ease: "power1.inOut",
        onUpdate: function () { if (countEl) countEl.textContent = Math.round(counter.v); }
      }, 0)
      .to(".preloader__inner", { opacity: 0, y: -20, duration: 0.5, ease: "power2.in" }, 1.5)
      .to(pre, { yPercent: -100, duration: 0.9, ease: "expo.inOut" }, 1.7);
  }

  /* ---------------------------------------------------------
     Hero intro
  --------------------------------------------------------- */
  function heroIntro() {
    if (reduceMotion || !hasGSAP) return;
    var tl = gsap.timeline({ defaults: { ease: "expo.out" } });
    tl.from(".hero__title .line > span", { yPercent: 110, duration: 1.2, stagger: 0.12 }, 0)
      .from(".hero__eyebrow", { y: 24, opacity: 0, duration: 0.9 }, 0.2)
      .from(".hero__sub", { y: 24, opacity: 0, duration: 0.9 }, 0.5)
      .from(".hero__cta > *", { y: 24, opacity: 0, duration: 0.9, stagger: 0.1 }, 0.65)
      .from(".badge", { y: 20, opacity: 0, duration: 0.8, stagger: 0.08 }, 0.8)
      .from(".nav__inner > *", { y: -20, opacity: 0, duration: 0.8, stagger: 0.08 }, 0.4);
  }

  /* ---------------------------------------------------------
     Reveal on scroll
  --------------------------------------------------------- */
  function initReveals() {
    document.body.classList.add("is-ready");
    var items = gsap.utils ? gsap.utils.toArray("[data-reveal]") : [].slice.call(document.querySelectorAll("[data-reveal]"));
    if (reduceMotion || !hasGSAP || !window.ScrollTrigger) {
      items.forEach(function (el) { el.classList.add("is-in"); });
      return;
    }
    items.forEach(function (el) {
      ScrollTrigger.create({
        trigger: el,
        start: "top 86%",
        once: true,
        onEnter: function () { el.classList.add("is-in"); }
      });
    });
  }

  /* ---------------------------------------------------------
     Parallax
  --------------------------------------------------------- */
  function initParallax() {
    if (reduceMotion || !hasGSAP || !window.ScrollTrigger) return;
    gsap.utils.toArray("[data-parallax]").forEach(function (el) {
      var speed = parseFloat(el.getAttribute("data-parallax-speed")) || 0.1;
      gsap.to(el, {
        yPercent: -speed * 100,
        ease: "none",
        scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true }
      });
    });
  }

  /* ---------------------------------------------------------
     Marquee (seamless loop)
  --------------------------------------------------------- */
  function initMarquee() {
    var track = document.querySelector(".marquee__track");
    if (!track || reduceMotion || !hasGSAP) return;
    var loop = gsap.to(track, { xPercent: -50, repeat: -1, duration: 22, ease: "none" });
    var mq = document.querySelector(".marquee");
    if (mq) {
      mq.addEventListener("mouseenter", function () { gsap.to(loop, { timeScale: 0.25, duration: 0.5 }); });
      mq.addEventListener("mouseleave", function () { gsap.to(loop, { timeScale: 1, duration: 0.5 }); });
    }
  }

  /* ---------------------------------------------------------
     Counters
  --------------------------------------------------------- */
  function initCounters() {
    var nums = [].slice.call(document.querySelectorAll("[data-count]"));
    nums.forEach(function (el) {
      var target = parseFloat(el.getAttribute("data-count"));
      if (reduceMotion || !hasGSAP || !window.ScrollTrigger) { el.textContent = target; return; }
      var obj = { v: 0 };
      ScrollTrigger.create({
        trigger: el, start: "top 90%", once: true,
        onEnter: function () {
          gsap.to(obj, {
            v: target, duration: 1.8, ease: "power2.out",
            onUpdate: function () { el.textContent = Math.round(obj.v); }
          });
        }
      });
    });
  }

  /* ---------------------------------------------------------
     Navigation: scrolled state + active link
  --------------------------------------------------------- */
  function initNav() {
    var nav = document.getElementById("nav");
    function onScroll() {
      var y = window.scrollY || window.pageYOffset;
      nav.classList.toggle("is-scrolled", y > window.innerHeight * 0.6);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    if (hasGSAP && window.ScrollTrigger) {
      var links = [].slice.call(document.querySelectorAll(".nav__links a"));
      links.forEach(function (link) {
        var id = link.getAttribute("href");
        var sec = document.querySelector(id);
        if (!sec) return;
        ScrollTrigger.create({
          trigger: sec, start: "top 45%", end: "bottom 45%",
          onToggle: function (self) {
            if (self.isActive) {
              links.forEach(function (l) { l.classList.remove("is-active"); });
              link.classList.add("is-active");
            }
          }
        });
      });
    }
  }

  /* ---------------------------------------------------------
     Mobile menu
  --------------------------------------------------------- */
  function initMenu() {
    var burger = document.getElementById("burger");
    var menu = document.getElementById("menu");
    var nav = document.getElementById("nav");
    if (!burger || !menu) return;
    function toggle(open) {
      menu.classList.toggle("is-open", open);
      nav.classList.toggle("menu-open", open);
      menu.setAttribute("aria-hidden", String(!open));
      burger.setAttribute("aria-expanded", String(open));
      document.body.classList.toggle("is-locked", open);
      if (lenis) { open ? lenis.stop() : lenis.start(); }
    }
    burger.addEventListener("click", function () { toggle(!menu.classList.contains("is-open")); });
    menu.querySelectorAll("[data-scroll]").forEach(function (a) {
      a.addEventListener("click", function (e) {
        e.preventDefault();
        toggle(false);
        setTimeout(function () { scrollTo(a.getAttribute("href")); }, 500);
      });
    });
  }

  /* ---------------------------------------------------------
     Smooth anchor links
  --------------------------------------------------------- */
  function initAnchors() {
    document.querySelectorAll('[data-scroll]').forEach(function (a) {
      if (a.closest("#menu")) return;
      a.addEventListener("click", function (e) {
        var href = a.getAttribute("href");
        if (!href || href.charAt(0) !== "#") return;
        e.preventDefault();
        scrollTo(href);
      });
    });
  }

  /* ---------------------------------------------------------
     Services: hover swaps preview image
  --------------------------------------------------------- */
  function initServices() {
    var rows = [].slice.call(document.querySelectorAll(".srv"));
    var imgs = [].slice.call(document.querySelectorAll(".srv-img"));
    if (!rows.length || !imgs.length) return;
    rows.forEach(function (row) {
      row.addEventListener("mouseenter", function () {
        var i = parseInt(row.getAttribute("data-img"), 10) || 0;
        rows.forEach(function (r) { r.classList.remove("is-active"); });
        row.classList.add("is-active");
        imgs.forEach(function (im, idx) { im.classList.toggle("is-active", idx === i); });
      });
    });
  }

  /* ---------------------------------------------------------
     Testimonials rotation
  --------------------------------------------------------- */
  function initQuotes() {
    var quotes = [].slice.call(document.querySelectorAll(".quote"));
    var dots = [].slice.call(document.querySelectorAll("#quoteDots button"));
    if (quotes.length < 2) return;
    var i = 0, timer = null;
    function show(n) {
      quotes[i].classList.remove("is-active");
      if (dots[i]) dots[i].classList.remove("is-active");
      i = (n + quotes.length) % quotes.length;
      quotes[i].classList.add("is-active");
      if (dots[i]) dots[i].classList.add("is-active");
    }
    function start() { if (!reduceMotion) timer = setInterval(function () { show(i + 1); }, 5500); }
    function stop() { if (timer) clearInterval(timer); }
    dots.forEach(function (d, idx) {
      d.addEventListener("click", function () { stop(); show(idx); start(); });
    });
    start();
  }

  /* ---------------------------------------------------------
     Custom cursor + magnetic buttons
  --------------------------------------------------------- */
  function initCursor() {
    if (isTouch || reduceMotion || !hasGSAP) return;
    var cursor = document.querySelector(".cursor");
    if (!cursor) return;
    var dot = cursor.querySelector(".cursor__dot");
    var ring = cursor.querySelector(".cursor__ring");
    var xR = gsap.quickTo(ring, "x", { duration: 0.5, ease: "power3" });
    var yR = gsap.quickTo(ring, "y", { duration: 0.5, ease: "power3" });
    var xD = gsap.quickTo(dot, "x", { duration: 0.12, ease: "power3" });
    var yD = gsap.quickTo(dot, "y", { duration: 0.12, ease: "power3" });
    window.addEventListener("mousemove", function (e) {
      xR(e.clientX); yR(e.clientY); xD(e.clientX); yD(e.clientY);
    });
    document.querySelectorAll("a, button, .srv, .tile, .loc, input, select, textarea").forEach(function (el) {
      el.addEventListener("mouseenter", function () { cursor.classList.add("is-hover"); });
      el.addEventListener("mouseleave", function () { cursor.classList.remove("is-hover"); });
    });

    document.querySelectorAll("[data-magnetic]").forEach(function (el) {
      var strength = 0.35;
      el.addEventListener("mousemove", function (e) {
        var r = el.getBoundingClientRect();
        var mx = e.clientX - (r.left + r.width / 2);
        var my = e.clientY - (r.top + r.height / 2);
        gsap.to(el, { x: mx * strength, y: my * strength, duration: 0.6, ease: "power3" });
      });
      el.addEventListener("mouseleave", function () {
        gsap.to(el, { x: 0, y: 0, duration: 0.7, ease: "elastic.out(1,0.4)" });
      });
    });
  }

  /* ---------------------------------------------------------
     Booking form (front end only — wire to a backend later)
  --------------------------------------------------------- */
  function initForm() {
    var form = document.getElementById("bookForm");
    var status = document.getElementById("bookStatus");
    if (!form) return;
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      status.classList.remove("is-error");
      var data = Object.fromEntries(new FormData(form).entries());
      if (!data.name || !data.phone || !data.location || !data.service) {
        status.textContent = "Please add your name, phone, location, and service.";
        status.classList.add("is-error");
        return;
      }
      var endpoint = form.getAttribute("data-endpoint");
      var btn = form.querySelector("button[type=submit]");
      btn.disabled = true;
      status.textContent = "Sending your request...";

      // Integration point: set data-endpoint on the form to POST these details
      // to your booking backend or API. Until then we confirm locally.
      var finish = function (ok) {
        btn.disabled = false;
        if (ok) {
          form.reset();
          status.textContent = "Thank you, " + data.name.split(" ")[0] + ". We will call you shortly to confirm.";
        } else {
          status.textContent = "Something went wrong. Please call (813) 235 6848.";
          status.classList.add("is-error");
        }
      };

      if (endpoint) {
        fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data)
        }).then(function (r) { finish(r.ok); }).catch(function () { finish(false); });
      } else {
        setTimeout(function () { finish(true); }, 900);
      }
    });
  }

  /* ---------------------------------------------------------
     Boot
  --------------------------------------------------------- */
  function boot() {
    initSmoothScroll();
    initNav();
    initMenu();
    initAnchors();
    initServices();
    initQuotes();
    initForm();
    initCursor();
    initMarquee();

    runPreloader(function () {
      heroIntro();
      initReveals();
      initParallax();
      initCounters();
      if (hasGSAP && window.ScrollTrigger) ScrollTrigger.refresh();
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }

  window.addEventListener("load", function () {
    if (hasGSAP && window.ScrollTrigger) ScrollTrigger.refresh();
  });
})();
