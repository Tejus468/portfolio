/* =============================================================
   Sai Tejus — Portfolio
   script.js
   -------------------------------------------------------------
   Features
   01. Loader hide on page load
   02. Sticky navbar style change on scroll
   03. Scroll progress indicator
   04. Smooth section navigation (closes mobile menu)
   05. Active menu highlighting (IntersectionObserver)
   06. Mobile hamburger menu
   07. Scroll-reveal animations
   08. Hero typing animation
   09. Animated counters (projects + skills, read from the DOM)
   10. Project filtering by category
   11. Back-to-top button
   12. Contact form validation
   ============================================================= */

(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;


  /* ===== 01. LOADER ========================================= */
  window.addEventListener('load', function () {
    const loader = document.getElementById('loader');
    if (!loader) return;
    // Small delay so the loader doesn't flash on fast connections
    setTimeout(() => loader.classList.add('is-done'), 600);
  });


  /* ===== 02 & 03. NAVBAR + SCROLL PROGRESS ================== */
  const nav = document.getElementById('nav');
  const progress = document.getElementById('scrollProgress');

  function onScroll() {
    const scrolled = window.scrollY;

    // Navbar background + shadow once the user leaves the very top
    nav.classList.toggle('is-scrolled', scrolled > 24);

    // Progress bar width = how far down the page we are
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? (scrolled / docHeight) * 100 : 0;
    progress.style.width = pct + '%';
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll(); // run once on load


  /* ===== 04. SMOOTH NAVIGATION ============================== */
  // CSS handles smooth scrolling; here we also close the mobile menu on click.
  const navMenu = document.getElementById('navMenu');
  const navToggle = document.getElementById('navToggle');

  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', () => closeMobileMenu());
  });


  /* ===== 05. ACTIVE MENU HIGHLIGHTING ======================= */
  const sections = document.querySelectorAll('main section[id]');
  const navLinks = document.querySelectorAll('.nav__link');

  const spyObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.getAttribute('id');
          navLinks.forEach((l) =>
            l.classList.toggle('is-active', l.dataset.section === id)
          );
        }
      });
    },
    // Trigger when a section is roughly centered in the viewport
    { rootMargin: '-45% 0px -50% 0px' }
  );
  sections.forEach((s) => spyObserver.observe(s));


  /* ===== 06. MOBILE HAMBURGER MENU ========================== */
  function openMobileMenu() {
    navMenu.classList.add('is-open');
    navToggle.classList.add('is-open');
    navToggle.setAttribute('aria-expanded', 'true');
    navToggle.setAttribute('aria-label', 'Close menu');
  }
  function closeMobileMenu() {
    navMenu.classList.remove('is-open');
    navToggle.classList.remove('is-open');
    navToggle.setAttribute('aria-expanded', 'false');
    navToggle.setAttribute('aria-label', 'Open menu');
  }
  navToggle.addEventListener('click', () => {
    navMenu.classList.contains('is-open') ? closeMobileMenu() : openMobileMenu();
  });
  // Close on Escape for accessibility
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeMobileMenu();
  });


  /* ===== 07. SCROLL-REVEAL ANIMATIONS ======================= */
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target); // reveal once, then stop watching
      });
    },
    { threshold: 0.15 }
  );
  document.querySelectorAll('.reveal').forEach((el) => revealObserver.observe(el));


  /* ===== 08. HERO TYPING ANIMATION ========================== */
  const typedEl = document.getElementById('typed');
  const phrases = ['Web Developer', 'CS Student', 'Problem Solver', 'Tech Enthusiast'];

  if (typedEl && prefersReducedMotion) {
    // Respect reduced-motion: show the primary role statically
    typedEl.textContent = phrases[0];
  } else if (typedEl) {
    let phraseIndex = 0;
    let charIndex = 0;
    let deleting = false;

    function type() {
      const current = phrases[phraseIndex];

      if (!deleting) {
        typedEl.textContent = current.slice(0, ++charIndex);
        if (charIndex === current.length) {
          deleting = true;
          return setTimeout(type, 1600); // pause at full word
        }
      } else {
        typedEl.textContent = current.slice(0, --charIndex);
        if (charIndex === 0) {
          deleting = false;
          phraseIndex = (phraseIndex + 1) % phrases.length;
        }
      }
      setTimeout(type, deleting ? 45 : 90);
    }
    type();
  }


  /* ===== 09. ANIMATED COUNTERS ============================== */
  // Targets are read from the live DOM so they stay correct if content changes.
  const projectCount = document.querySelectorAll('.project').length;
  const skillCount = document.querySelectorAll('.chip').length;

  function resolveTarget(el) {
    if (el.dataset.count === 'projects') return projectCount;
    if (el.dataset.count === 'skills') return skillCount;
    return parseInt(el.dataset.target, 10) || 0;
  }

  function animateCount(el, target) {
    if (prefersReducedMotion) { el.textContent = target; return; }
    const duration = 1400;
    const start = performance.now();
    function tick(now) {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3); // easeOutCubic
      el.textContent = Math.round(eased * target);
      if (p < 1) requestAnimationFrame(tick);
      else el.textContent = target;
    }
    requestAnimationFrame(tick);
  }

  const statsBlock = document.getElementById('stats');
  if (statsBlock) {
    const countObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          statsBlock.querySelectorAll('.stat__num').forEach((el) =>
            animateCount(el, resolveTarget(el))
          );
          observer.unobserve(entry.target); // count once
        });
      },
      { threshold: 0.4 }
    );
    countObserver.observe(statsBlock);
  }


  /* ===== 10. PROJECT FILTERING ============================== */
  const filters = document.querySelectorAll('.filter');
  const projects = document.querySelectorAll('.project');

  filters.forEach((btn) => {
    btn.addEventListener('click', () => {
      // Update active button + ARIA state
      filters.forEach((b) => {
        b.classList.remove('is-active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('is-active');
      btn.setAttribute('aria-selected', 'true');

      const filter = btn.dataset.filter;

      projects.forEach((card) => {
        const categories = (card.dataset.category || '').split(' ');
        const match = filter === 'all' || categories.includes(filter);

        card.classList.toggle('is-hidden', !match);

        // Re-trigger the entrance animation for cards coming into view
        if (match) {
          card.classList.remove('filter-in');
          void card.offsetWidth; // force reflow so the animation replays
          card.classList.add('filter-in');
        }
      });
    });
  });


  /* ===== 11. BACK TO TOP ==================================== */
  const toTop = document.getElementById('toTop');
  window.addEventListener(
    'scroll',
    () => toTop.classList.toggle('is-visible', window.scrollY > 600),
    { passive: true }
  );
  toTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
  });


  /* ===== 12. CONTACT FORM VALIDATION ======================== */
  const form = document.getElementById('contactForm');
  const status = document.getElementById('formStatus');

  const validators = {
    name: (v) => (v.trim().length >= 2 ? '' : 'Please enter your name.'),
    email: (v) =>
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? '' : 'Enter a valid email address.',
    message: (v) => (v.trim().length >= 10 ? '' : 'Message should be at least 10 characters.'),
  };

  function validateField(input) {
    const error = validators[input.name](input.value);
    const field = input.closest('.field');
    const errorEl = field.querySelector('.field__error');
    field.classList.toggle('is-invalid', Boolean(error));
    errorEl.textContent = error;
    return !error;
  }

  if (form) {
    // Live-clear errors as the user fixes them
    form.querySelectorAll('input, textarea').forEach((input) => {
      input.addEventListener('input', () => {
        if (input.closest('.field').classList.contains('is-invalid')) validateField(input);
      });
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const inputs = form.querySelectorAll('input, textarea');
      let allValid = true;
      inputs.forEach((input) => {
        if (!validateField(input)) allValid = false;
      });

      if (!allValid) {
        status.style.color = '#ff8a8a';
        status.textContent = 'Please fix the highlighted fields.';
        return;
      }

      // Demo success — no backend wired up yet
      status.style.color = '';
      status.textContent = "Thanks! Your message is ready to send — I'll get back to you soon.";
      form.reset();
    });
  }
})();