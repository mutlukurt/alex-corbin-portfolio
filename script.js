// Alex Corbin — Portfolio Interactions
// Sticky header, mobile nav, hero canvas animation, cursor, magnetic, reveal on scroll

(function () {
  const qs = (sel, ctx = document) => ctx.querySelector(sel);
  const qsa = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  // Feather icons
  window.addEventListener('DOMContentLoaded', () => {
    if (window.feather) {
      window.feather.replace();
    }
  });

  // Year in footer
  const yearEl = qs('#year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // Sticky header opacity change
  const header = qs('#site-header');
  const setHeaderState = () => {
    const scrolled = window.scrollY > 8;
    header.style.background = scrolled ? 'rgba(10,25,47,0.9)' : 'rgba(10,25,47,0.6)';
    header.style.borderBottomColor = scrolled ? 'rgba(100,255,218,0.18)' : 'rgba(100,255,218,0.1)';
  };
  setHeaderState();
  window.addEventListener('scroll', setHeaderState, { passive: true });

  // Mobile nav toggle
  const navToggle = qs('#nav-toggle');
  const primaryNav = qs('.primary-nav');
  if (navToggle && primaryNav) {
    navToggle.addEventListener('click', () => {
      const open = primaryNav.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', String(open));
    });
    qsa('.primary-nav a').forEach((a) =>
      a.addEventListener('click', () => {
        primaryNav.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
      })
    );
  }

  // On-scroll reveal animations
  const revealEls = qsa('[data-animate]');
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          io.unobserve(entry.target);
        }
      });
    },
    { rootMargin: '0px 0px -10% 0px', threshold: 0.1 }
  );
  revealEls.forEach((el) => io.observe(el));

  // Custom cursor and magnetic behavior
  const cursor = qs('#cursor');
  const dot = cursor && qs('.cursor-dot', cursor);
  const ring = cursor && qs('.cursor-ring', cursor);
  let mouseX = 0,
    mouseY = 0,
    ringX = 0,
    ringY = 0;

  const isTouch = matchMedia('(hover: none), (pointer: coarse)').matches;
  if (isTouch && cursor) {
    cursor.style.display = 'none';
  }

  window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    if (!dot || !ring) return;
    dot.style.left = mouseX + 'px';
    dot.style.top = mouseY + 'px';
  });

  const render = () => {
    ringX += (mouseX - ringX) * 0.18;
    ringY += (mouseY - ringY) * 0.18;
    if (ring) {
      ring.style.left = ringX + 'px';
      ring.style.top = ringY + 'px';
    }
    requestAnimationFrame(render);
  };
  requestAnimationFrame(render);

  // Magnetic hover
  const magnetics = qsa('.magnetic');
  magnetics.forEach((el) => {
    const strength = 24;
    el.addEventListener('mousemove', (e) => {
      const rect = el.getBoundingClientRect();
      const relX = e.clientX - rect.left - rect.width / 2;
      const relY = e.clientY - rect.top - rect.height / 2;
      el.style.transform = `translate(${(relX / rect.width) * strength}px, ${(relY / rect.height) * strength}px)`;
      document.body.classList.add('cursor-active');
    });
    el.addEventListener('mouseleave', () => {
      el.style.transform = 'translate(0, 0)';
      document.body.classList.remove('cursor-active');
    });
  });

  // Hero background: animated constellation
  const canvas = qs('#hero-canvas');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    let width = (canvas.width = canvas.offsetWidth);
    let height = (canvas.height = canvas.offsetHeight);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);

    let points = [];
    const POINTS = 60;
    const MAX_DIST = 140;
    const speed = 0.25;

    function reset() {
      width = canvas.offsetWidth;
      height = canvas.offsetHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.scale(dpr, dpr);
      points = Array.from({ length: POINTS }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * speed,
        vy: (Math.random() - 0.5) * speed,
      }));
    }

    function step() {
      ctx.clearRect(0, 0, width, height);
      // draw connections
      for (let i = 0; i < points.length; i++) {
        const p = points[i];
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;

        for (let j = i + 1; j < points.length; j++) {
          const q = points[j];
          const dx = p.x - q.x;
          const dy = p.y - q.y;
          const dist = Math.hypot(dx, dy);
          if (dist < MAX_DIST) {
            const alpha = (1 - dist / MAX_DIST) * 0.35;
            ctx.strokeStyle = `rgba(100,255,218,${alpha})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.stroke();
          }
        }
      }
      // draw nodes
      points.forEach((p) => {
        ctx.fillStyle = 'rgba(100,255,218,0.7)';
        ctx.beginPath();
        ctx.arc(p.x, p.y, 1.2, 0, Math.PI * 2);
        ctx.fill();
      });
      requestAnimationFrame(step);
    }

    reset();
    step();
    window.addEventListener('resize', () => {
      // debounce resize
      clearTimeout(resizeTid);
      resizeTid = setTimeout(reset, 150);
    });
    let resizeTid = 0;
  }
})();


