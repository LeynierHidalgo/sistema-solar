/* ============================================================
   Simulador orbital en canvas
   ============================================================ */
window.Orrery = (() => {
  'use strict';

  const TAU = Math.PI * 2;
  const ORBIT_FACTORS = [0.19, 0.245, 0.305, 0.37, 0.5, 0.63, 0.76, 0.895];
  const SIZE_FACTORS = [0.55, 0.82, 0.86, 0.66, 1.25, 1.1, 0.98, 0.94];

  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

  function rgba(hex, alpha) {
    const value = parseInt(hex.replace('#', ''), 16);
    const r = (value >> 16) & 255;
    const g = (value >> 8) & 255;
    const b = value & 255;
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }

  class Orrery {
    constructor(canvas, options = {}) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.stage = canvas.parentElement;
      this.options = options;
      this.planets = window.SOLAR.planets;

      this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      this.paused = this.reducedMotion;
      this.speed = 1;
      this.showOrbits = true;
      this.showLabels = true;
      this.showRegions = true;

      this.initialAngles = [0.45, 2.15, 4.2, 1.25, 5.3, 3.5, 0.95, 2.9];
      this.angles = this.initialAngles.slice();

      this.positions = [];
      this.belt = [];
      this.kuiper = [];
      this.hovered = null;
      this.hoveredSun = false;
      this.keyboardIndex = -1;
      this.lastTime = performance.now();

      this.buildTooltip();
      this.resize = this.resize.bind(this);
      this.frame = this.frame.bind(this);
      this.onPointerMove = this.onPointerMove.bind(this);
      this.onPointerLeave = this.onPointerLeave.bind(this);
      this.onClick = this.onClick.bind(this);
      this.onKeyDown = this.onKeyDown.bind(this);

      this.observeSize();
      this.resize();
      this.bind();
      this.frameId = requestAnimationFrame(this.frame);
    }

    buildTooltip() {
      this.tooltip = document.createElement('div');
      this.tooltip.className = 'orrery-tooltip';
      this.tooltip.setAttribute('aria-hidden', 'true');
      this.tooltip.innerHTML = '<strong></strong><span></span>';
      this.stage.appendChild(this.tooltip);
    }

    observeSize() {
      if ('ResizeObserver' in window) {
        this.resizeObserver = new ResizeObserver(this.resize);
        this.resizeObserver.observe(this.stage);
      }
      window.addEventListener('resize', this.resize, { passive: true });
    }

    resize() {
      const rect = this.canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.w = rect.width;
      this.h = rect.height;
      this.canvas.width = Math.round(this.w * dpr);
      this.canvas.height = Math.round(this.h * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      this.cx = this.w / 2;
      this.cy = this.h / 2;
      this.maxR = Math.min(this.w, this.h) * 0.48;
      this.tilt = 0.72;
      this.sunRadius = clamp(Math.min(this.w, this.h) * 0.037, 12, 24);
      this.basePlanet = clamp(Math.min(this.w, this.h) * 0.0145, 3.8, 8);
      this.labelFont = clamp(this.w / 95, 9.5, 11.5);
      this.buildBelt();
      this.hoveredSun = false;
      this.hideTooltip();
    }

    buildBelt() {
      const asteroidCount = Math.round(clamp((this.w * this.h) / 4200, 70, 190));
      this.belt = Array.from({ length: asteroidCount }, () => ({
        angle: Math.random() * TAU,
        factor: 0.405 + Math.random() * 0.068,
        size: 0.4 + Math.random() * 1.1,
        alpha: 0.1 + Math.random() * 0.26,
        speed: 0.45 + Math.random() * 0.6
      }));

      const kuiperCount = Math.round(clamp((this.w * this.h) / 5000, 80, 210));
      this.kuiper = Array.from({ length: kuiperCount }, () => ({
        angle: Math.random() * TAU,
        factor: 0.918 + Math.random() * 0.072,
        size: 0.35 + Math.random() * 0.95,
        alpha: 0.08 + Math.random() * 0.22,
        speed: 0.22 + Math.random() * 0.35
      }));
    }

    bind() {
      this.canvas.addEventListener('pointermove', this.onPointerMove, { passive: true });
      this.canvas.addEventListener('pointerleave', this.onPointerLeave);
      this.canvas.addEventListener('click', this.onClick);
      this.canvas.addEventListener('keydown', this.onKeyDown);
      this.canvas.addEventListener('blur', () => {
        if (this.hovered !== null || this.hoveredSun) {
          this.hoveredSun = false;
          this.setHovered(null);
          if (this.options.onHover) this.options.onHover(null);
        }
      });
    }

    frame(now) {
      const dt = document.hidden ? 0 : Math.min(50, now - this.lastTime);
      this.lastTime = now;

      if (!this.paused) {
        this.angles = this.angles.map((angle, index) => {
          const planet = this.planets[index];
          const relativeSpeed = Math.pow(365.25 / planet.periodDays, 0.5);
          return angle + (dt / 1000) * 0.27 * this.speed * relativeSpeed;
        });

        const beltStep = (dt / 1000) * 0.06 * this.speed;
        for (const rock of this.belt) rock.angle += beltStep * rock.speed;

        const kuiperStep = (dt / 1000) * 0.03 * this.speed;
        for (const ice of this.kuiper) ice.angle += kuiperStep * ice.speed;
      }

      this.computePositions();
      this.draw(now);
      this.frameId = requestAnimationFrame(this.frame);
    }

    computePositions() {
      this.positions = this.planets.map((planet, index) => {
        const orbitRadius = this.maxR * ORBIT_FACTORS[index];
        const angle = this.angles[index];
        return {
          x: this.cx + Math.cos(angle) * orbitRadius,
          y: this.cy + Math.sin(angle) * orbitRadius * this.tilt,
          orbitRadius,
          radius: Math.max(3.1, this.basePlanet * SIZE_FACTORS[index])
        };
      });
    }

    getActiveIndex() {
      if (this.hovered !== null) return this.hovered;
      return this.keyboardIndex;
    }

    draw(now) {
      const ctx = this.ctx;
      ctx.clearRect(0, 0, this.w, this.h);

      if (this.showRegions) this.drawRegions();
      if (this.showOrbits) this.drawOrbits();

      const active = this.getActiveIndex();
      const order = this.positions
        .map((position, index) => ({ index, y: position.y }))
        .sort((a, b) => a.y - b.y);

      const behind = order.filter((item) => item.y < this.cy);
      const front = order.filter((item) => item.y >= this.cy);

      behind.forEach((item) => this.drawPlanet(item.index, now, active));
      this.drawSun(now);
      front.forEach((item) => this.drawPlanet(item.index, now, active));

      if (this.showLabels) {
        this.positions.forEach((_, index) => {
          if (index !== active) this.drawLabel(index, active);
        });
        if (active >= 0) this.drawLabel(active, active);
      }
    }

    drawOrbits() {
      const ctx = this.ctx;
      const active = this.getActiveIndex();

      this.positions.forEach((_, index) => {
        const planet = this.planets[index];
        const orbitRadius = this.maxR * ORBIT_FACTORS[index];
        const isActive = index === active;

        ctx.save();
        ctx.beginPath();
        ctx.ellipse(this.cx, this.cy, orbitRadius, orbitRadius * this.tilt, 0, 0, TAU);
        ctx.strokeStyle = isActive
          ? rgba(planet.colorLight, 0.45)
          : 'rgba(172, 192, 255, 0.115)';
        ctx.lineWidth = isActive ? 1.3 : 1;
        if (isActive) {
          ctx.shadowColor = rgba(planet.glow, 0.6);
          ctx.shadowBlur = 9;
        }
        ctx.stroke();
        ctx.restore();
      });
    }

    drawRegions() {
      const ctx = this.ctx;
      const { cx, cy, maxR, tilt } = this;

      ctx.save();

      // Zona habitable: una banda alrededor de la órbita terrestre.
      const habitableInner = maxR * 0.268;
      const habitableOuter = maxR * 0.346;
      ctx.beginPath();
      ctx.ellipse(cx, cy, habitableOuter, habitableOuter * tilt, 0, 0, TAU);
      ctx.ellipse(cx, cy, habitableInner, habitableInner * tilt, 0, 0, TAU, true);
      ctx.fillStyle = 'rgba(92, 226, 176, 0.055)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(92, 226, 176, 0.18)';
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.ellipse(cx, cy, habitableInner, habitableInner * tilt, 0, 0, TAU);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(cx, cy, habitableOuter, habitableOuter * tilt, 0, 0, TAU);
      ctx.stroke();

      // Cinturón de asteroides.
      const asteroidRadius = maxR * 0.442;
      ctx.beginPath();
      ctx.ellipse(cx, cy, asteroidRadius, asteroidRadius * tilt, 0, 0, TAU);
      ctx.strokeStyle = 'rgba(206, 198, 178, 0.05)';
      ctx.lineWidth = Math.max(6, maxR * 0.04);
      ctx.stroke();

      for (const rock of this.belt) {
        const radius = maxR * rock.factor;
        const x = cx + Math.cos(rock.angle) * radius;
        const y = cy + Math.sin(rock.angle) * radius * tilt;
        ctx.fillStyle = `rgba(212, 206, 190, ${rock.alpha})`;
        ctx.beginPath();
        ctx.arc(x, y, rock.size, 0, TAU);
        ctx.fill();
      }

      // Cinturón de Kuiper.
      const kuiperRadius = maxR * 0.958;
      ctx.beginPath();
      ctx.ellipse(cx, cy, kuiperRadius, kuiperRadius * tilt, 0, 0, TAU);
      ctx.strokeStyle = 'rgba(135, 165, 225, 0.055)';
      ctx.lineWidth = Math.max(7, maxR * 0.05);
      ctx.stroke();

      for (const ice of this.kuiper) {
        const radius = maxR * ice.factor;
        const x = cx + Math.cos(ice.angle) * radius;
        const y = cy + Math.sin(ice.angle) * radius * tilt;
        ctx.fillStyle = `rgba(170, 195, 235, ${ice.alpha})`;
        ctx.beginPath();
        ctx.arc(x, y, ice.size, 0, TAU);
        ctx.fill();
      }

      ctx.restore();
    }

    drawSun(now) {
      const ctx = this.ctx;
      const pulse = 1 + Math.sin(now * 0.0013) * 0.045;
      const radius = this.sunRadius * pulse;

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const halo = ctx.createRadialGradient(this.cx, this.cy, radius * 0.2, this.cx, this.cy, radius * 6.4);
      halo.addColorStop(0, 'rgba(255, 208, 125, 0.38)');
      halo.addColorStop(0.2, 'rgba(255, 164, 74, 0.18)');
      halo.addColorStop(0.48, 'rgba(255, 126, 48, 0.055)');
      halo.addColorStop(1, 'rgba(255, 100, 40, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(this.cx, this.cy, radius * 6.4, 0, TAU);
      ctx.fill();
      ctx.restore();

      const body = ctx.createRadialGradient(
        this.cx - radius * 0.32,
        this.cy - radius * 0.36,
        radius * 0.08,
        this.cx,
        this.cy,
        radius * 1.08
      );
      body.addColorStop(0, '#fff8d8');
      body.addColorStop(0.3, '#ffd77c');
      body.addColorStop(0.62, '#ffab45');
      body.addColorStop(0.88, '#e46322');
      body.addColorStop(1, '#a63713');

      ctx.save();
      ctx.shadowColor = 'rgba(255, 172, 74, 0.85)';
      ctx.shadowBlur = radius * 1.4;
      ctx.fillStyle = body;
      ctx.beginPath();
      ctx.arc(this.cx, this.cy, radius, 0, TAU);
      ctx.fill();
      ctx.restore();

      ctx.beginPath();
      ctx.arc(this.cx, this.cy, radius * 1.32, 0, TAU);
      ctx.strokeStyle = 'rgba(255, 222, 170, 0.18)';
      ctx.lineWidth = 0.8;
      ctx.stroke();

      if (this.hoveredSun) {
        ctx.save();
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.arc(this.cx, this.cy, radius + 8, 0, TAU);
        ctx.strokeStyle = 'rgba(255, 236, 196, 0.5)';
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.restore();
      }
    }

    drawPlanet(index, now, active) {
      const ctx = this.ctx;
      const planet = this.planets[index];
      const position = this.positions[index];
      const { x, y } = position;
      const radius = position.radius;
      const isActive = index === active;

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const glow = ctx.createRadialGradient(x, y, radius * 0.4, x, y, radius * 3.6);
      glow.addColorStop(0, rgba(planet.glow, isActive ? 0.32 : 0.2));
      glow.addColorStop(0.5, rgba(planet.glow, isActive ? 0.1 : 0.055));
      glow.addColorStop(1, rgba(planet.glow, 0));
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(x, y, radius * 3.6, 0, TAU);
      ctx.fill();
      ctx.restore();

      if (planet.ring) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(-0.32);
        ctx.scale(1, 0.36);
        ctx.beginPath();
        ctx.arc(0, 0, radius * 2.15, 0, TAU);
        ctx.strokeStyle = 'rgba(240, 224, 188, 0.5)';
        ctx.lineWidth = Math.max(1, radius * 0.42);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, 0, radius * 2.6, 0, TAU);
        ctx.strokeStyle = 'rgba(240, 224, 188, 0.16)';
        ctx.lineWidth = Math.max(0.7, radius * 0.16);
        ctx.stroke();
        ctx.restore();
      }

      const body = ctx.createRadialGradient(
        x - radius * 0.38,
        y - radius * 0.42,
        radius * 0.06,
        x,
        y,
        radius * 1.08
      );
      body.addColorStop(0, planet.colorLight);
      body.addColorStop(0.45, planet.color);
      body.addColorStop(0.82, planet.colorDark);
      body.addColorStop(1, '#04050c');

      ctx.save();
      ctx.shadowColor = rgba(planet.glow, 0.55);
      ctx.shadowBlur = radius * 1.5;
      ctx.fillStyle = body;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, TAU);
      ctx.fill();
      ctx.restore();

      const shade = ctx.createRadialGradient(
        x - radius * 0.3,
        y - radius * 0.3,
        radius * 0.1,
        x + radius * 0.28,
        y + radius * 0.3,
        radius * 1.28
      );
      shade.addColorStop(0, 'rgba(0, 0, 0, 0)');
      shade.addColorStop(0.62, 'rgba(0, 0, 0, 0.08)');
      shade.addColorStop(1, 'rgba(0, 0, 0, 0.55)');
      ctx.fillStyle = shade;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, TAU);
      ctx.fill();

      if (planet.bands) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(x, y, radius * 0.97, 0, TAU);
        ctx.clip();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.09)';
        ctx.lineWidth = Math.max(0.5, radius * 0.12);
        for (let line = -2; line <= 2; line += 1) {
          ctx.beginPath();
          ctx.ellipse(x, y + line * radius * 0.3, radius * 1.05, radius * 0.16, 0, 0, TAU);
          ctx.stroke();
        }
        ctx.restore();
      }

      if (isActive) {
        ctx.save();
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.arc(x, y, radius + 7, 0, TAU);
        ctx.strokeStyle = rgba(planet.colorLight, 0.7);
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.restore();
      }

      if (now && this.hovered === index) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(x, y, radius + 3, 0, TAU);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
        ctx.lineWidth = 0.8;
        ctx.stroke();
        ctx.restore();
      }
    }

    drawLabel(index, active) {
      const ctx = this.ctx;
      const planet = this.planets[index];
      const position = this.positions[index];
      const isActive = index === active;

      ctx.save();
      ctx.font = `500 ${this.labelFont}px "Inter", system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = isActive ? 'rgba(238, 241, 251, 0.95)' : 'rgba(206, 217, 243, 0.62)';
      ctx.shadowColor = 'rgba(3, 5, 12, 0.95)';
      ctx.shadowBlur = 5;

      // Siempre debajo del planeta: una posición estable evita saltos visuales.
      const halfWidth = ctx.measureText(planet.name).width / 2;
      const x = clamp(position.x, halfWidth + 8, this.w - halfWidth - 8);
      const y = position.y + position.radius + 16;

      ctx.fillText(planet.name, x, y);
      ctx.restore();
    }

    findPlanetAt(clientX, clientY) {
      const rect = this.canvas.getBoundingClientRect();
      const x = clientX - rect.left;
      const y = clientY - rect.top;
      let nearest = null;
      let nearestDistance = Infinity;

      this.positions.forEach((position, index) => {
        const distance = Math.hypot(position.x - x, position.y - y);
        const hitRadius = Math.max(18, position.radius + 11);
        if (distance <= hitRadius && distance < nearestDistance) {
          nearest = index;
          nearestDistance = distance;
        }
      });

      return nearest;
    }

    isSunAt(clientX, clientY) {
      const rect = this.canvas.getBoundingClientRect();
      const x = clientX - rect.left;
      const y = clientY - rect.top;
      return Math.hypot(x - this.cx, y - this.cy) <= this.sunRadius + 10;
    }

    onPointerMove(event) {
      if (event.pointerType === 'touch') return;
      const index = this.findPlanetAt(event.clientX, event.clientY);
      const overSun = index === null && this.isSunAt(event.clientX, event.clientY);

      if (overSun) {
        if (this.hovered !== null) {
          this.hovered = null;
          if (this.options.onHover) this.options.onHover(null);
        }
        if (!this.hoveredSun) {
          this.hoveredSun = true;
          this.canvas.classList.add('is-hovering');
          this.showSunTooltip();
        }
        return;
      }

      if (this.hoveredSun) {
        this.hoveredSun = false;
        this.canvas.classList.remove('is-hovering');
        this.hideTooltip();
      }

      if (index === this.hovered) {
        if (index !== null) this.positionTooltip(index);
        return;
      }

      this.setHovered(index);
      if (this.options.onHover) {
        this.options.onHover(index === null ? null : this.planets[index], index);
      }
    }

    onPointerLeave() {
      if (this.hoveredSun) {
        this.hoveredSun = false;
        this.canvas.classList.remove('is-hovering');
        this.hideTooltip();
      }
      if (this.hovered === null) return;
      this.setHovered(null);
      if (this.options.onHover) this.options.onHover(null);
    }

    onClick(event) {
      const index = this.findPlanetAt(event.clientX, event.clientY);
      if (index !== null) {
        this.setHovered(index);
        if (this.options.onSelect) this.options.onSelect(index, this.planets[index]);
        return;
      }

      if (this.isSunAt(event.clientX, event.clientY)) {
        this.hoveredSun = false;
        this.canvas.classList.remove('is-hovering');
        this.hideTooltip();
        if (this.options.onSunSelect) this.options.onSunSelect();
      }
    }

    onKeyDown(event) {
      const count = this.planets.length;

      if (['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].includes(event.key)) {
        event.preventDefault();
        const direction = event.key === 'ArrowRight' || event.key === 'ArrowDown' ? 1 : -1;
        if (this.keyboardIndex === -1) {
          this.keyboardIndex = direction === 1 ? 0 : count - 1;
        } else {
          this.keyboardIndex = (this.keyboardIndex + direction + count) % count;
        }
        this.setHovered(this.keyboardIndex);
        if (this.options.onHover) {
          this.options.onHover(this.planets[this.keyboardIndex], this.keyboardIndex);
        }
        return;
      }

      if (event.key === 'Enter' || event.key === ' ') {
        if (this.keyboardIndex === -1) return;
        event.preventDefault();
        if (this.options.onSelect) {
          this.options.onSelect(this.keyboardIndex, this.planets[this.keyboardIndex]);
        }
        return;
      }

      if (event.key === 'Escape') {
        this.keyboardIndex = -1;
        this.setHovered(null);
        if (this.options.onHover) this.options.onHover(null);
      }
    }

    setHovered(index) {
      if (this.hoveredSun) {
        this.hoveredSun = false;
      }
      this.hovered = index;
      this.canvas.classList.toggle('is-hovering', index !== null);
      if (index === null) {
        this.hideTooltip();
      } else {
        this.positionTooltip(index);
      }
    }

    showSunTooltip() {
      const name = this.tooltip.querySelector('strong');
      const type = this.tooltip.querySelector('span');
      if (name) name.textContent = 'Sol';
      if (type) type.textContent = 'Estrella de tipo G';

      const x = clamp(this.cx, 72, this.w - 72);
      const y = Math.max(46, this.cy - this.sunRadius - 10);
      this.tooltip.style.left = x + 'px';
      this.tooltip.style.top = y + 'px';
      this.tooltip.classList.add('is-visible');
    }

    positionTooltip(index) {
      const position = this.positions[index];
      if (!position) return;
      const planet = this.planets[index];
      const name = this.tooltip.querySelector('strong');
      const type = this.tooltip.querySelector('span');
      if (name) name.textContent = planet.name;
      if (type) type.textContent = planet.typeLabel;

      const x = clamp(position.x, 72, this.w - 72);
      const y = Math.max(46, position.y - position.radius - 10);
      this.tooltip.style.left = x + 'px';
      this.tooltip.style.top = y + 'px';
      this.tooltip.classList.add('is-visible');
    }

    hideTooltip() {
      this.tooltip.classList.remove('is-visible');
    }

    setSpeed(speed) {
      this.speed = clamp(Number(speed) || 0.2, 0.2, 5);
    }

    setPaused(paused) {
      this.paused = Boolean(paused);
    }

    setShowOrbits(show) {
      this.showOrbits = Boolean(show);
    }

    setShowLabels(show) {
      this.showLabels = Boolean(show);
    }

    setShowRegions(show) {
      this.showRegions = Boolean(show);
    }

    reset() {
      this.angles = this.initialAngles.slice();
      this.keyboardIndex = -1;
      this.paused = false;
      this.setHovered(null);
    }
  }

  return Orrery;
})();
