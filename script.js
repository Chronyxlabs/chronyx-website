/* ============================================
   CHRONYX LANDING PAGE
   Brand Guidelines v1.0 §23 — Trust by Design, motion that is calm and deliberate
   ============================================ */

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

document.addEventListener('DOMContentLoaded', () => {
  initNavigation();
  initActiveSection();
  initScrollAnimations();
  initHeroParallax();
});

/* === Navigation ===
   The nav background and the active link were previously driven by two
   unthrottled scroll listeners, one of which read offsetTop/offsetHeight for
   every section on every scroll event. Both are now IntersectionObserver. */
function initNavigation() {
  const nav = document.getElementById('nav');
  const navToggle = document.getElementById('navToggle');
  const navMenu = document.getElementById('navMenu');
  const navLinks = document.querySelectorAll('.nav-link');
  if (!nav || !navToggle || !navMenu) return;

  const setOpen = (open) => {
    navToggle.classList.toggle('active', open);
    navMenu.classList.toggle('active', open);
    navToggle.setAttribute('aria-expanded', String(open));
  };

  navToggle.addEventListener('click', () => {
    setOpen(navToggle.getAttribute('aria-expanded') !== 'true');
  });

  navLinks.forEach(link => link.addEventListener('click', () => setOpen(false)));

  document.addEventListener('click', (e) => {
    if (!nav.contains(e.target)) setOpen(false);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && navToggle.getAttribute('aria-expanded') === 'true') {
      setOpen(false);
      navToggle.focus();
    }
  });

  // Condensed nav once the page has scrolled past the top. A zero-height
  // sentinel avoids a scroll handler entirely.
  const sentinel = document.createElement('div');
  sentinel.setAttribute('aria-hidden', 'true');
  sentinel.style.cssText = 'position:absolute;top:0;left:0;width:1px;height:50px;pointer-events:none';
  document.body.prepend(sentinel);

  new IntersectionObserver(
    ([entry]) => nav.classList.toggle('is-scrolled', !entry.isIntersecting),
    { threshold: 0 }
  ).observe(sentinel);
}

/* === Active section highlighting === */
function initActiveSection() {
  const sections = document.querySelectorAll('main section[id]');
  const navLinks = document.querySelectorAll('.nav-link');
  if (!sections.length || !navLinks.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const id = entry.target.getAttribute('id');
      navLinks.forEach(link => {
        link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
      });
    });
  }, { rootMargin: '-40% 0px -55% 0px', threshold: 0 });

  sections.forEach(section => observer.observe(section));
}

/* === Scroll animations ===
   Cards fade in once as they enter view. Skipped entirely under reduced motion,
   so the content is simply present rather than animated into place. */
function initScrollAnimations() {
  const targets = document.querySelectorAll('.feature-card, .solution-card, .contact-card, .value-item');
  if (!targets.length) return;

  if (prefersReducedMotion.matches) {
    targets.forEach(el => el.classList.add('visible'));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const siblings = Array.from(entry.target.parentElement.children);
      const index = siblings.indexOf(entry.target);
      entry.target.style.animationDelay = `${Math.min(index, 5) * 0.08}s`;
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

  targets.forEach(el => {
    el.classList.add('animate-fade-in');
    observer.observe(el);
  });
}

/* === Hero parallax ===
   The glow follows the pointer slightly. Motivated: it makes the hero feel
   responsive without moving any content. Disabled under reduced motion, and
   coalesced into one write per animation frame. */
function initHeroParallax() {
  const glow = document.querySelector('.hero-glow');
  if (!glow) return;

  let frame = null;
  let target = { x: 0, y: 0 };

  const onMove = (e) => {
    target = {
      x: (e.clientX / window.innerWidth - 0.5) * 20,
      y: (e.clientY / window.innerHeight - 0.5) * 20
    };
    if (frame !== null) return;
    frame = requestAnimationFrame(() => {
      glow.style.transform = `translate(${target.x}px, ${target.y}px)`;
      frame = null;
    });
  };

  const apply = () => {
    if (prefersReducedMotion.matches) {
      window.removeEventListener('mousemove', onMove);
      if (frame !== null) { cancelAnimationFrame(frame); frame = null; }
      glow.style.transform = '';
    } else {
      window.addEventListener('mousemove', onMove, { passive: true });
    }
  };

  apply();
  prefersReducedMotion.addEventListener('change', apply);
}
