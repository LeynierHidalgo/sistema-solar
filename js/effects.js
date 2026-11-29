/* ============================================================
   Efectos globales: estrellas, revelados, contadores y navegación
   ============================================================ */
window.EFFECTS = (() => {
  'use strict';

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const TAU = Math.PI * 2;
  let initialized = false;

  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const mod = (value, length) => ((value % length) + length) % length;

  /* ---------- Campo de estrellas ---------- */
  function initStarfield() {
    const canvas = document.getElementById('stars');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let stars = [];
    let shootingStars = [];
    let nextShooting = 2600;
    let mouseX = 0;
    let mouseY = 0;
    let smoothX = 0;
    let smoothY = 0;
    let lastTime = 0;

    const palette = ['255, 255, 255', '198, 216, 255', '255, 224, 180', '186, 198, 255'];

    function buildStars() {
      const count = clamp(Math.round((width * height) / 8200), 90, 260);
      stars = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 1.25 + 0.25,
        baseAlpha: Math.random() * 0.55 + 0.18,
        twinkle: Math.random() * TAU,
        speed: 0.4 + Math.random() * 1.6,
        depth: 0.25 + Math.random() * 0.75,
        color: palette[Math.floor(Math.random() * palette.length)]
      }));
    }

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = width + 'px';
      canvas.style.height = height + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildStars();
      if (reducedMotion) draw(0);
    }

    function spawnShootingStar() {
      const startX = width * (0.15 + Math.random() * 0.65);
      const startY = height * Math.random() * 0.35;
      shootingStars.push({
        x: startX,
        y: startY,
        vx: 4.5 + Math.random() * 3.5,
        vy: 1.8 + Math.random() * 1.8,
        life: 0,
        maxLife: 55 + Math.random() * 35,
        length: 90 + Math.random() * 80
      });
    }

    function draw(timestamp) {
      ctx.clearRect(0, 0, width, height);

      const scroll = window.pageYOffset || 0;
      smoothX += (mouseX - smoothX) * 0.045;
      smoothY += (mouseY - smoothY) * 0.045;

      for (const star of stars) {
        const x = mod(star.x + smoothX * 16 * star.depth, width);
        const y = mod(star.y - scroll * 0.045 * star.depth + smoothY * 10 * star.depth, height);
        const flicker = reducedMotion ? 1 : 0.72 + Math.sin(timestamp * 0.0011 * star.speed + star.twinkle) * 0.28;
        const alpha = clamp(star.baseAlpha * flicker, 0, 1);

        ctx.beginPath();
        ctx.fillStyle = `rgba(${star.color}, ${alpha})`;
        ctx.arc(x, y, star.r, 0, TAU);
        ctx.fill();

        if (star.r > 0.95) {
          ctx.beginPath();
          ctx.fillStyle = `rgba(${star.color}, ${alpha * 0.1})`;
          ctx.arc(x, y, star.r * 5, 0, TAU);
          ctx.fill();
        }
      }

      if (!reducedMotion) {
        if (running && lastTime && timestamp - lastTime > nextShooting) {
          spawnShootingStar();
          lastTime = timestamp;
          nextShooting = 5200 + Math.random() * 6500;
        }

        shootingStars = shootingStars.filter((shooting) => {
          shooting.x += shooting.vx;
          shooting.y += shooting.vy;
          shooting.life += 1;

          const progress = shooting.life / shooting.maxLife;
          const fade = Math.sin(Math.PI * clamp(progress, 0, 1));
          const tailX = shooting.x - shooting.vx * (shooting.length / 6);
          const tailY = shooting.y - shooting.vy * (shooting.length / 6);

          const gradient = ctx.createLinearGradient(shooting.x, shooting.y, tailX, tailY);
          gradient.addColorStop(0, `rgba(255, 248, 230, ${0.9 * fade})`);
          gradient.addColorStop(0.4, `rgba(180, 200, 255, ${0.35 * fade})`);
          gradient.addColorStop(1, 'rgba(180, 200, 255, 0)');

          ctx.save();
          ctx.strokeStyle = gradient;
          ctx.lineWidth = 1.4;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(shooting.x, shooting.y);
          ctx.lineTo(tailX, tailY);
          ctx.stroke();
          ctx.restore();

          return shooting.life < shooting.maxLife && shooting.x < width + 120 && shooting.y < height + 120;
        });
      } else {
        shootingStars = [];
      }

      if (running) requestAnimationFrame(draw);
    }

    let running = !reducedMotion;

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', (event) => {
      if (reducedMotion || event.pointerType !== 'mouse') return;
      mouseX = (event.clientX / width - 0.5) * 2;
      mouseY = (event.clientY / height - 0.5) * 2;
    }, { passive: true });

    resize();
    if (running) {
      lastTime = performance.now();
      requestAnimationFrame(draw);
    } else {
      draw(0);
    }
  }

  /* ---------- Revelado al hacer scroll ---------- */
  function initReveals() {
    const elements = Array.from(document.querySelectorAll('.reveal'));
    if (!elements.length) return;

    if (reducedMotion || !('IntersectionObserver' in window)) {
      elements.forEach((element) => element.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    elements.forEach((element) => observer.observe(element));
  }

  /* ---------- Contadores del hero ---------- */
  function initCounters() {
    const counters = Array.from(document.querySelectorAll('[data-count]'));
    if (!counters.length) return;

    const easeOutCubic = (progress) => 1 - Math.pow(1 - progress, 3);

    function runCounter(element) {
      const target = parseFloat(element.dataset.count);
      if (Number.isNaN(target)) return;

      if (reducedMotion) return;

      const decimals = parseInt(element.dataset.decimals || '0', 10);
      const suffix = element.dataset.suffix || '';
      const duration = 1700;
      const start = performance.now();

      function frame(now) {
        const progress = clamp((now - start) / duration, 0, 1);
        const value = target * easeOutCubic(progress);
        element.textContent = value.toLocaleString('es-ES', {
          minimumFractionDigits: decimals,
          maximumFractionDigits: decimals,
          useGrouping: 'always'
        }) + suffix;

        if (progress < 1) requestAnimationFrame(frame);
      }

      requestAnimationFrame(frame);
    }

    if (!('IntersectionObserver' in window)) {
      counters.forEach(runCounter);
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        runCounter(entry.target);
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.7 });

    counters.forEach((counter) => observer.observe(counter));
  }

  /* ---------- Progreso y navegación activa ---------- */
  function initScrollUI() {
    const bar = document.getElementById('scrollBar');
    const header = document.getElementById('siteHeader');
    const sections = Array.from(document.querySelectorAll('main section[id]'));
    const links = Array.from(document.querySelectorAll('#primaryNav a[href^="#"]:not(.nav-cta)'));
    const scrollCue = document.querySelector('.scroll-cue');
    let ticking = false;

    function update() {
      const y = window.pageYOffset || 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;

      if (bar) bar.style.transform = `scaleX(${max > 0 ? clamp(y / max, 0, 1) : 0})`;
      if (header) header.classList.toggle('is-scrolled', y > 14);
      if (scrollCue) {
        const hidden = y > 200;
        scrollCue.style.opacity = String(clamp(1 - y / 200, 0, 1));
        scrollCue.classList.toggle('is-hidden', hidden);
        scrollCue.setAttribute('aria-hidden', hidden ? 'true' : 'false');
        scrollCue.tabIndex = hidden ? -1 : 0;
      }

      let current = 'inicio';
      for (const section of sections) {
        if (section.offsetTop - 160 <= y) current = section.id;
      }

      links.forEach((link) => {
        const active = link.getAttribute('href') === '#' + current;
        link.classList.toggle('is-active', active);
        if (active) link.setAttribute('aria-current', 'true');
        else link.removeAttribute('aria-current');
      });

      ticking = false;
    }

    function requestUpdate() {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(update);
    }

    window.addEventListener('scroll', requestUpdate, { passive: true });
    window.addEventListener('resize', requestUpdate);
    update();
  }

  /* ---------- Parallax suave del hero ---------- */
  function initHeroParallax() {
    if (reducedMotion) return;
    if (!window.matchMedia('(pointer: fine)').matches) return;

    const hero = document.querySelector('.hero');
    const visual = document.querySelector('.hero-visual');
    if (!hero || !visual) return;

    let frame = 0;

    hero.addEventListener('pointermove', (event) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const rect = hero.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;
        visual.style.setProperty('--px', (x * 18).toFixed(2) + 'px');
        visual.style.setProperty('--py', (y * 14).toFixed(2) + 'px');
      });
    }, { passive: true });

    hero.addEventListener('pointerleave', () => {
      visual.style.setProperty('--px', '0px');
      visual.style.setProperty('--py', '0px');
    });
  }

  function init() {
    if (initialized) return;
    initialized = true;
    initStarfield();
    initReveals();
    initCounters();
    initScrollUI();
    initHeroParallax();
  }

  return { init, reducedMotion };
})();
