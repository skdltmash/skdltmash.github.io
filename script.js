(function () {
  "use strict";

  var THEME_KEY = "intro-theme";

  function getStoredTheme() {
    try {
      return localStorage.getItem(THEME_KEY);
    } catch (e) {
      return null;
    }
  }

  function setStoredTheme(theme) {
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch (e) {
      /* ignore */
    }
  }

  function applyTheme(theme) {
    var root = document.documentElement;
    if (theme === "light") {
      root.setAttribute("data-theme", "light");
    } else {
      root.removeAttribute("data-theme");
    }
    var toggle = document.querySelector("[data-theme-toggle]");
    if (toggle) {
      var isLight = theme === "light";
      toggle.setAttribute("aria-label", isLight ? "어두운 테마로 전환" : "밝은 테마로 전환");
      toggle.setAttribute("aria-pressed", isLight ? "true" : "false");
    }
  }

  function initTheme() {
    var saved = getStoredTheme();
    if (saved === "light" || saved === "dark") {
      applyTheme(saved);
      return;
    }
    if (window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches) {
      applyTheme("light");
    } else {
      applyTheme("dark");
    }
  }

  function toggleTheme() {
    var isLight = document.documentElement.getAttribute("data-theme") === "light";
    var next = isLight ? "dark" : "light";
    applyTheme(next);
    setStoredTheme(next);
  }

  function initNav() {
    var toggle = document.querySelector("[data-nav-toggle]");
    var menu = document.getElementById("sidebar-nav-list");
    if (!toggle || !menu) return;

    function closeMenu() {
      toggle.setAttribute("aria-expanded", "false");
      menu.classList.remove("is-open");
    }

    function openMenu() {
      toggle.setAttribute("aria-expanded", "true");
      menu.classList.add("is-open");
    }

    toggle.addEventListener("click", function () {
      var expanded = toggle.getAttribute("aria-expanded") === "true";
      if (expanded) closeMenu();
      else openMenu();
    });

    menu.querySelectorAll(".nav-link").forEach(function (link) {
      link.addEventListener("click", function () {
        if (window.matchMedia("(max-width: 1023px)").matches) {
          closeMenu();
        }
      });
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeMenu();
    });

    window.addEventListener("resize", function () {
      if (window.matchMedia("(min-width: 1024px)").matches) {
        menu.classList.add("is-open");
        toggle.setAttribute("aria-expanded", "true");
      } else {
        menu.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
      }
    });

    if (window.matchMedia("(min-width: 1024px)").matches) {
      menu.classList.add("is-open");
      toggle.setAttribute("aria-expanded", "true");
    }
  }

  function initScrollSpy() {
    var links = document.querySelectorAll(".nav-link[href^='#']");
    var sections = [];
    links.forEach(function (link) {
      var id = link.getAttribute("href").slice(1);
      var el = document.getElementById(id);
      if (el) sections.push({ id: id, el: el, link: link });
    });
    if (!sections.length) return;

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var id = entry.target.id;
          sections.forEach(function (s) {
            var active = s.id === id;
            s.link.setAttribute("aria-current", active ? "true" : "false");
            s.link.classList.toggle("is-active", active);
          });
        });
      },
      { rootMargin: "-35% 0px -45% 0px", threshold: 0 }
    );

    sections.forEach(function (s) {
      observer.observe(s.el);
    });
  }

  function initReveal() {
    var blocks = document.querySelectorAll(".reveal");
    if (!blocks.length) return;
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      blocks.forEach(function (el) {
        el.classList.add("is-visible");
      });
      return;
    }
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );
    blocks.forEach(function (el) {
      observer.observe(el);
    });
  }

  function initToTop() {
    var btn = document.querySelector("[data-to-top]");
    if (!btn) return;

    function updateVisibility() {
      var y = window.scrollY || document.documentElement.scrollTop;
      btn.classList.toggle("is-hidden", y < 480);
    }

    window.addEventListener("scroll", updateVisibility, { passive: true });
    updateVisibility();

    btn.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  function onDomReady(fn) {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", fn);
    } else {
      fn();
    }
  }

  onDomReady(function () {
    initTheme();

    var themeBtn = document.querySelector("[data-theme-toggle]");
    if (themeBtn) {
      themeBtn.addEventListener("click", toggleTheme);
    }

    initNav();
    initScrollSpy();
    initReveal();
    initToTop();
  });
})();
