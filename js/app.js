/* ============================================================
   Lógica de la interfaz
   ============================================================ */
(() => {
  'use strict';

  const planets = window.SOLAR.planets;
  const sun = window.SOLAR.sun;
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

  const intFormat = new Intl.NumberFormat('es-ES', { useGrouping: 'always' });
  const decimalFormat = (value, digits = 1) => value.toLocaleString('es-ES', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits
  });
  const distanceFormat = (value) => value.toLocaleString('es-ES', {
    maximumFractionDigits: 1,
    useGrouping: 'always'
  });

  const sunGradient = 'radial-gradient(circle at 34% 28%, #ffe6a8, #ffb347 50%, #c0541f 100%)';

  /* ============================================================
     Tarjetas de planetas y filtros
     ============================================================ */
  const planetGrid = $('#planetGrid');
  const filterCount = $('#filterCount');

  if (planetGrid) {
    planets.forEach((planet, index) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'planet-card reveal';
      card.dataset.category = planet.type;
      card.dataset.planet = planet.id;
      card.style.setProperty('--c1', planet.colorLight);
      card.style.setProperty('--c2', planet.color);
      card.style.setProperty('--c3', planet.colorDark);
      card.style.setProperty('--glow', planet.glow);
      card.style.setProperty('--d', (index * 0.045).toFixed(3) + 's');
      card.setAttribute('aria-haspopup', 'dialog');
      card.setAttribute('aria-label', `Abrir la ficha de ${planet.name}`);

      card.innerHTML = `
        <span class="card-top">
          <span class="mini-planet ${planet.bands ? 'banded' : ''} ${planet.type === 'rocoso' ? 'rocky' : ''} ${planet.id === 'tierra' ? 'earth' : ''} ${planet.ring ? 'ringed' : ''}" aria-hidden="true"></span>
          <span class="card-num">${String(index + 1).padStart(2, '0')}</span>
        </span>
        <span class="card-body">
          <span class="card-name">${planet.name}</span>
          <span class="card-tag">${planet.tagline}</span>
          <span class="card-meta">
            <span data-label="Distancia">${distanceFormat(planet.distanceMkm)} M km</span>
            <span data-label="Año">${planet.periodLabel}</span>
          </span>
          <span class="card-cta">
            Descubrir
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>
          </span>
        </span>
      `;

      card.addEventListener('click', () => openPlanetModal(index));
      planetGrid.appendChild(card);
    });
  }

  const filterButtons = $$('.chip');
  const allCards = $$('.planet-card');

  filterButtons.forEach((button) => {
    button.setAttribute('aria-pressed', button.classList.contains('is-active') ? 'true' : 'false');

    button.addEventListener('click', () => {
      filterButtons.forEach((other) => {
        const active = other === button;
        other.classList.toggle('is-active', active);
        other.setAttribute('aria-pressed', active ? 'true' : 'false');
      });

      const filter = button.dataset.filter;
      let visible = 0;

      allCards.forEach((card) => {
        const show = filter === 'todos' || card.dataset.category === filter;
        card.classList.toggle('is-hidden', !show);

        if (show) {
          card.classList.add('is-visible');
          card.classList.remove('card-enter');
          void card.offsetWidth;
          card.style.setProperty('--enter-delay', (visible * 0.04).toFixed(3) + 's');
          card.classList.add('card-enter');
          visible += 1;
        }
      });

      if (filterCount) {
        filterCount.textContent = `${visible} ${visible === 1 ? 'mundo' : 'mundos'} en pantalla`;
      }
    });
  });

  /* ============================================================
     Comparador de tamaños y distancias
     ============================================================ */
  const lineup = $('#lineup');

  if (lineup) {
    const maxDiameter = Math.max(...planets.map((planet) => planet.diameterKm));

    planets.forEach((planet) => {
      const size = Math.max(28, Math.sqrt(planet.diameterKm / maxDiameter) * 142);
      const item = document.createElement('div');
      item.className = 'lineup-item';
      item.style.setProperty('--c1', planet.colorLight);
      item.style.setProperty('--c2', planet.color);
      item.style.setProperty('--c3', planet.colorDark);
      item.style.setProperty('--glow', planet.glow);
      item.innerHTML = `
        <div class="lineup-planet-wrap">
          <span class="lineup-planet ${planet.bands ? 'banded' : ''} ${planet.type === 'rocoso' ? 'rocky' : ''} ${planet.id === 'tierra' ? 'earth' : ''} ${planet.ring ? 'ringed' : ''}" style="--s:${size.toFixed(1)}px" aria-hidden="true"></span>
        </div>
        <span class="lineup-name">${planet.name}</span>
        <span class="lineup-val">${intFormat.format(planet.diameterKm)} km</span>
      `;
      lineup.appendChild(item);
    });
  }

  const distanceMap = $('#distanceMap');

  if (distanceMap) {
    distanceMap.setAttribute('role', 'img');
    distanceMap.setAttribute('aria-label',
      'Distancias al Sol en escala logarítmica: Mercurio 0,39 unidades astronómicas, Venus 0,72, Tierra 1, Marte 1,52, Júpiter 5,2, Saturno 9,58, Urano 19,2 y Neptuno 30,07.');

    distanceMap.innerHTML = '<div class="distance-track"></div><span class="dist-sun" aria-hidden="true"></span><span class="dist-sun-note">Sol</span><span class="dist-dir">más lejos →</span>';

    const logs = planets.map((planet) => Math.log10(planet.au));
    const minLog = Math.min(...logs);
    const maxLog = Math.max(...logs);
    const stems = [56, 104, 60, 112, 68, 104, 56, 92];

    planets.forEach((planet, index) => {
      const left = 7 + ((logs[index] - minLog) / (maxLog - minLog)) * 86;
      const item = document.createElement('div');
      item.className = 'dist-planet';
      item.style.setProperty('--left', left.toFixed(2) + '%');
      item.style.setProperty('--stem', stems[index] + 'px');
      item.style.setProperty('--c1', planet.colorLight);
      item.style.setProperty('--c2', planet.color);
      item.style.setProperty('--c3', planet.colorDark);
      item.style.setProperty('--glow', planet.glow);
      item.innerHTML = `
        <div class="dist-label">
          <strong>${planet.name}</strong>
          <span>${planet.au.toLocaleString('es-ES', { maximumFractionDigits: 2 })} UA · ${distanceFormat(planet.distanceMkm)} M km</span>
        </div>
        <div class="dist-stem"></div>
        <span class="dist-dot" aria-hidden="true"></span>
      `;
      distanceMap.appendChild(item);
    });
  }

  const tabs = $$('.tab');
  const scalePanels = {
    size: $('#scaleSize'),
    distance: $('#scaleDistance')
  };
  const scaleLegend = $('#scaleLegend');
  const legends = {
    size: 'Comparación de diámetros reales',
    distance: 'Distancias al Sol en escala logarítmica'
  };

  function activateScaleView(viewName) {
    tabs.forEach((tab) => {
      const active = tab.dataset.scale === viewName;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', active ? 'true' : 'false');
      tab.setAttribute('tabindex', active ? '0' : '-1');
    });

    Object.entries(scalePanels).forEach(([name, panel]) => {
      if (panel) panel.hidden = name !== viewName;
    });

    if (scaleLegend) scaleLegend.textContent = legends[viewName];

    if (viewName === 'size' && lineup) {
      $$('.lineup-planet', lineup).forEach((sphere, index) => {
        sphere.style.animation = 'none';
        void sphere.offsetWidth;
        sphere.style.animation = '';
        sphere.style.animationDelay = (index * 0.03).toFixed(2) + 's';
      });
    }
  }

  tabs.forEach((tab) => {
    tab.setAttribute('tabindex', tab.classList.contains('is-active') ? '0' : '-1');
    tab.addEventListener('click', () => activateScaleView(tab.dataset.scale));
    tab.addEventListener('keydown', (event) => {
      if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
      event.preventDefault();
      const current = tabs.indexOf(tab);
      const next = (current + (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
      tabs[next].focus();
      activateScaleView(tabs[next].dataset.scale);
    });
  });

  /* ============================================================
     Modal de planetas
     ============================================================ */
  const modal = $('#planetModal');
  const modalPlanet = $('#modalPlanet');
  const modalVisual = $('.modal-visual');
  const modalContent = $('#modalContent');
  const modalTitle = $('#modalTitle');
  const modalKicker = $('#modalKicker');
  const modalDesc = $('#modalDesc');
  const modalType = $('#modalType');
  const modalDistance = $('#modalDistance');
  const modalStats = $('#modalStats');
  const modalFact = $('#modalFact');
  const modalMoons = $('#modalMoons');
  const modalIndex = $('#modalIndex');
  const modalClose = $('.modal-close');

  const modalBodies = [sun, ...planets];
  let currentBodyIndex = 0;
  let modalIsOpen = false;
  let lastFocusedElement = null;
  const pageShell = [
    document.querySelector('main'),
    document.querySelector('.site-footer'),
    document.querySelector('.site-header')
  ].filter(Boolean);

  function openBodyModal(index) {
    if (!modal) return;

    if (!modalIsOpen) {
      lastFocusedElement = document.activeElement;
      pageShell.forEach((element) => { element.inert = true; });
      modal.classList.add('is-open');
      modal.setAttribute('aria-hidden', 'false');
      document.body.classList.add('modal-open');
      modalIsOpen = true;
    }

    showBody(index, false);

    requestAnimationFrame(() => {
      if (modalClose) modalClose.focus({ preventScroll: true });
    });
  }

  function openPlanetModal(index) {
    openBodyModal(index + 1);
  }

  function openSunModal() {
    openBodyModal(0);
  }

  function closePlanetModal() {
    if (!modal || !modalIsOpen) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
    modalIsOpen = false;
    pageShell.forEach((element) => { element.inert = false; });

    if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
      lastFocusedElement.focus({ preventScroll: true });
    }
  }

  function showBody(index, animate = true) {
    if (!modal || !modalBodies.length) return;

    currentBodyIndex = (index + modalBodies.length) % modalBodies.length;
    const body = modalBodies[currentBodyIndex];
    const isSun = body === sun;

    if (modalPlanet) {
      modalPlanet.className = 'modal-planet' + (isSun
        ? ' sun'
        : (body.bands ? ' banded' : '') +
          (body.type === 'rocoso' ? ' rocky' : '') +
          (body.id === 'tierra' ? ' earth' : '') +
          (body.ring ? ' ringed' : ''));
      modalPlanet.style.setProperty('--c1', body.colorLight);
      modalPlanet.style.setProperty('--c2', body.color);
      modalPlanet.style.setProperty('--c3', body.colorDark);
      modalPlanet.style.setProperty('--glow', body.glow);
    }

    if (modalVisual) {
      modalVisual.style.setProperty('--glow', body.glow);
    }

    if (modalTitle) modalTitle.textContent = isSun ? 'Sol' : body.name;
    if (modalKicker) {
      modalKicker.textContent = isSun
        ? 'Estrella central · Sistema solar'
        : `${String(currentBodyIndex).padStart(2, '0')} / ${String(planets.length).padStart(2, '0')} · ${body.typeLabel}`;
    }
    if (modalDesc) modalDesc.textContent = body.description;
    if (modalType) modalType.textContent = isSun ? 'Estrella de tipo G' : body.typeLabel;
    if (modalDistance) {
      modalDistance.textContent = isSun
        ? 'Centro del sistema solar'
        : `${distanceFormat(body.distanceMkm)} M km del Sol`;
    }
    if (modalIndex) {
      modalIndex.textContent = isSun ? 'Sol' : `${currentBodyIndex} / ${planets.length}`;
    }

    const stats = isSun
      ? [
          ['Tipo', 'Estrella de tipo G'],
          ['Diámetro', `${intFormat.format(sun.diameterKm)} km`],
          ['Rotación', sun.rotationLabel],
          ['Superficie', sun.surfaceTemp],
          ['Núcleo', sun.coreTemp],
          ['Gravedad', `${sun.gravity.toLocaleString('es-ES')} m/s²`]
        ]
      : [
          ['Distancia media', `${distanceFormat(body.distanceMkm)} M km`],
          ['Diámetro', `${intFormat.format(body.diameterKm)} km`],
          ['Día (rotación)', body.rotationLabel],
          ['Año (órbita)', body.periodLabel],
          ['Temperatura', body.tempLabel],
          ['Gravedad', `${body.gravity.toLocaleString('es-ES')} m/s²`]
        ];

    if (modalStats) {
      modalStats.innerHTML = stats.map(([label, value]) => (
        `<div><dt>${label}</dt><dd>${value}</dd></div>`
      )).join('');
    }

    if (modalFact) modalFact.textContent = body.fact;

    if (modalMoons) {
      if (isSun) {
        const chips = planets.map((planet) => `<span class="moon-chip">${planet.name}</span>`).join('');
        modalMoons.innerHTML = `
          <div class="moons-head"><span>Sistema planetario</span><span>${planets.length} planetas</span></div>
          <div class="moon-chips">${chips}</div>
          <p class="sun-note">Masa: ${sun.mass} · Edad: ${sun.age}. Concentra el 99,86 % de la masa del sistema solar.</p>
        `;
      } else if (!body.moons) {
        modalMoons.innerHTML = `
          <div class="moons-head"><span>Lunas conocidas</span><span>0</span></div>
          <p class="moons-none">${body.name} no tiene satélites naturales.</p>
        `;
      } else {
        const chips = body.moonNames.map((moon) => `<span class="moon-chip">${moon}</span>`).join('');
        const extra = body.moons > body.moonNames.length
          ? `<span class="moon-chip more">+${body.moons - body.moonNames.length} más</span>`
          : '';
        modalMoons.innerHTML = `
          <div class="moons-head"><span>Lunas principales</span><span>${intFormat.format(body.moons)} en total</span></div>
          <div class="moon-chips">${chips}${extra}</div>
        `;
      }
    }

    if (modalContent) {
      modalContent.scrollTop = 0;
      if (animate && typeof modalContent.animate === 'function') {
        modalContent.animate(
          [
            { opacity: 0, transform: 'translateY(8px)' },
            { opacity: 1, transform: 'translateY(0)' }
          ],
          { duration: 320, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)' }
        );
      }
    }

    const titleId = modalTitle ? modalTitle.id : 'modalTitle';
    modal.setAttribute('aria-labelledby', titleId);
  }

  const sunInfoBtn = $('#sunInfoBtn');
  if (sunInfoBtn) sunInfoBtn.addEventListener('click', openSunModal);

  if (modal) {
    $$('[data-close]', modal).forEach((element) => {
      element.addEventListener('click', closePlanetModal);
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && modalIsOpen) {
        event.preventDefault();
        closePlanetModal();
      }
    });

    const prevButton = $('#prevPlanet');
    const nextButton = $('#nextPlanet');
    if (prevButton) prevButton.addEventListener('click', () => showBody(currentBodyIndex - 1));
    if (nextButton) nextButton.addEventListener('click', () => showBody(currentBodyIndex + 1));

    modal.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closePlanetModal();
        return;
      }

      if (event.key !== 'Tab') return;

      const focusable = $$('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])', modal)
        .filter((element) => !element.disabled && element.getClientRects().length > 0);

      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });
  }

  /* ============================================================
     Simulador orbital
     ============================================================ */
  const orreryCanvas = $('#orrery');
  const hint = $('#orreryHint');
  const pauseButton = $('#pauseBtn');
  const pauseText = pauseButton ? $('.btn-text', pauseButton) : null;
  const panelStatus = $('#panelStatus');
  const speedInput = $('#speed');
  const speedOutput = $('#speedOut');
  const resetButton = $('#resetBtn');
  const orbitToggle = $('#toggleOrbits');
  const labelToggle = $('#toggleLabels');
  const regionsToggle = $('#toggleRegions');
  const regionsLegend = $('#regionsLegend');
  const focusOrb = $('#focusOrb');
  const focusName = $('#focusName');
  const focusType = $('#focusType');
  const focusStats = $('#focusStats');

  let orrery = null;

  function updateFocusCard(planet) {
    if (!focusName || !focusType || !focusStats || !focusOrb) return;

    if (!planet) {
      focusOrb.style.background = sunGradient;
      focusOrb.style.boxShadow = '0 0 20px rgba(255, 179, 71, 0.3)';
      focusName.textContent = 'Explora los planetas';
      focusType.textContent = 'Toca o señala un planeta';
      focusStats.innerHTML = `
        <div><span>Distancia</span><strong>—</strong></div>
        <div><span>Año orbital</span><strong>—</strong></div>
      `;
      return;
    }

    focusOrb.style.background = `radial-gradient(circle at 34% 28%, ${planet.colorLight}, ${planet.color} 52%, ${planet.colorDark} 100%)`;
    focusOrb.style.boxShadow = `0 0 20px ${planet.glow}66`;
    focusName.textContent = planet.name;
    focusType.textContent = planet.typeLabel;
    focusStats.innerHTML = `
      <div><span>Distancia</span><strong>${distanceFormat(planet.distanceMkm)} M km</strong></div>
      <div><span>Año orbital</span><strong>${planet.periodLabel}</strong></div>
    `;
  }

  function syncPauseUI() {
    if (!orrery || !pauseButton) return;
    const paused = orrery.paused;

    pauseButton.classList.toggle('is-paused', paused);
    pauseButton.setAttribute('aria-pressed', paused ? 'true' : 'false');
    if (pauseText) pauseText.textContent = paused ? 'Reanudar' : 'Pausar';
    if (panelStatus) {
      panelStatus.textContent = paused ? 'Pausado' : 'En vivo';
      panelStatus.classList.toggle('is-paused', paused);
    }
  }

  if (orreryCanvas && window.Orrery) {
    orrery = new window.Orrery(orreryCanvas, {
      onHover(planet) {
        updateFocusCard(planet);
        if (planet && hint) hint.classList.add('is-hidden');
      },
      onSelect(index) {
        orrery.setHovered(null);
        openPlanetModal(index);
      },
      onSunSelect() {
        if (hint) hint.classList.add('is-hidden');
        openSunModal();
      }
    });

    syncPauseUI();

    if (pauseButton) {
      pauseButton.addEventListener('click', () => {
        orrery.setPaused(!orrery.paused);
        syncPauseUI();
      });
    }

    if (speedInput) {
      speedInput.addEventListener('input', () => {
        const value = parseFloat(speedInput.value);
        orrery.setSpeed(value);
        if (speedOutput) speedOutput.textContent = decimalFormat(value, 1) + '×';
      });
    }

    if (resetButton) {
      resetButton.addEventListener('click', () => {
        orrery.reset();
        if (speedInput) speedInput.value = '1';
        if (speedOutput) speedOutput.textContent = '1,0×';
        orrery.setSpeed(1);
        syncPauseUI();
      });
    }

    if (orbitToggle) {
      orbitToggle.addEventListener('change', () => orrery.setShowOrbits(orbitToggle.checked));
    }

    if (labelToggle) {
      labelToggle.addEventListener('change', () => orrery.setShowLabels(labelToggle.checked));
    }

    if (regionsToggle) {
      regionsToggle.addEventListener('change', () => {
        orrery.setShowRegions(regionsToggle.checked);
        if (regionsLegend) regionsLegend.hidden = !regionsToggle.checked;
      });
    }
  }

  /* ============================================================
     Quiz
     ============================================================ */
  const QUIZ = [
    {
      question: '¿Cuál es el planeta más caliente del sistema solar?',
      options: ['Mercurio', 'Venus', 'Marte', 'Júpiter'],
      answer: 1,
      explanation: 'Venus no es el más cercano al Sol, pero su atmósfera de CO₂ atrapa el calor y eleva la temperatura hasta 464 °C.'
    },
    {
      question: '¿En qué planeta un día dura más que un año?',
      options: ['Marte', 'Neptuno', 'Venus', 'Saturno'],
      answer: 2,
      explanation: 'Venus gira sobre sí mismo en 243 días terrestres, pero completa su órbita en solo 225 días.'
    },
    {
      question: '¿Qué planeta podría flotar en un océano gigante?',
      options: ['Júpiter', 'Saturno', 'Urano', 'Neptuno'],
      answer: 1,
      explanation: 'Saturno es el planeta menos denso del sistema solar: su densidad es menor que la del agua.'
    },
    {
      question: '¿Cuántas lunas tiene Marte?',
      options: ['Ninguna', 'Una', 'Dos', 'Cuatro'],
      answer: 2,
      explanation: 'Marte tiene dos pequeños satélites: Fobos y Deimos. Probablemente son asteroides capturados.'
    },
    {
      question: '¿Qué planeta gira casi de lado?',
      options: ['Urano', 'Neptuno', 'Venus', 'Mercurio'],
      answer: 0,
      explanation: 'El eje de Urano está inclinado unos 98°, probablemente por una colisión antigua. Sus estaciones duran 21 años.'
    },
    {
      question: '¿Cuántas personas han caminado sobre la Luna?',
      options: ['Seis', 'Doce', 'Veinticuatro', 'Ninguna'],
      answer: 1,
      explanation: 'Doce astronautas caminaron sobre la Luna en las seis misiones Apolo que alunizaron entre 1969 y 1972.'
    }
  ];

  const quizBody = $('#quizBody');
  const quizCounter = $('#quizCounter');
  const quizScore = $('#quizScore');
  const quizBar = $('#quizBar');
  let quizIndex = 0;
  let quizScoreValue = 0;
  let quizAnswered = false;

  function updateQuizMeta() {
    if (quizCounter) {
      quizCounter.textContent = quizIndex < QUIZ.length
        ? `Pregunta ${quizIndex + 1} de ${QUIZ.length}`
        : 'Resultado final';
    }
    if (quizScore) {
      quizScore.textContent = `${quizScoreValue} ${quizScoreValue === 1 ? 'acierto' : 'aciertos'}`;
    }
    if (quizBar) {
      quizBar.style.width = `${(Math.min(quizIndex, QUIZ.length) / QUIZ.length) * 100}%`;
    }
  }

  function renderQuizQuestion(focusFirst = false) {
    if (!quizBody) return;
    updateQuizMeta();

    const item = QUIZ[quizIndex];
    quizAnswered = false;

    quizBody.innerHTML = `
      <h3 class="quiz-q" id="quizQuestion" tabindex="-1">${item.question}</h3>
      <div class="quiz-options" role="group" aria-label="Opciones de respuesta">
        ${item.options.map((option, index) => `
          <button class="quiz-option" type="button" data-index="${index}">
            <span class="opt-letter">${'ABCD'[index]}</span>
            <span>${option}</span>
          </button>
        `).join('')}
      </div>
      <div class="quiz-feedback" aria-live="polite" hidden></div>
    `;

    if (focusFirst) {
      const heading = $('#quizQuestion', quizBody);
      if (heading) requestAnimationFrame(() => heading.focus({ preventScroll: true }));
    }
  }

  function renderQuizResult() {
    if (!quizBody) return;

    if (quizCounter) quizCounter.textContent = 'Resultado final';
    if (quizBar) quizBar.style.width = '100%';
    if (quizScore) {
      quizScore.textContent = `${quizScoreValue} de ${QUIZ.length} aciertos`;
    }

    let title = 'Un viaje apenas comienza';
    let message = 'El espacio es enorme y siempre hay algo nuevo que descubrir. Vuelve a intentarlo.';
    if (quizScoreValue === QUIZ.length) {
      title = '¡Impecable, astrónomo!';
      message = 'Seis de seis. Tienes un mapa mental del sistema solar digno de una sonda interplanetaria.';
    } else if (quizScoreValue === QUIZ.length - 1) {
      title = 'Muy cerca de las estrellas';
      message = 'Cinco de seis. Dominas el vecindario cósmico; solo se te escapó un detalle.';
    } else if (quizScoreValue >= Math.ceil(QUIZ.length * 0.6)) {
      title = 'Buen viaje orbital';
      message = 'Cuatro de seis. Ya reconoces a los vecinos más ilustres del sistema solar.';
    } else if (quizScoreValue >= 1) {
      title = 'Cada órbita enseña algo';
      message = 'Has empezado el viaje. Explora las fichas y vuelve a intentarlo: los planetas guardan más secretos.';
    }

    quizBody.innerHTML = `
      <div class="quiz-result">
        <span class="quiz-badge">${quizScoreValue}/${QUIZ.length}</span>
        <h3>${title}</h3>
        <p>${message}</p>
        <button class="btn btn-primary" type="button" data-restart>
          Volver a jugar
          <svg class="icon" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 10a8 8 0 1 1 2.4 7.4M4 4v6h6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>
        </button>
      </div>
    `;

    const restart = $('[data-restart]', quizBody);
    if (restart) requestAnimationFrame(() => restart.focus({ preventScroll: true }));
  }

  if (quizBody) {
    quizBody.addEventListener('click', (event) => {
      const restart = event.target.closest('[data-restart]');
      if (restart) {
        quizIndex = 0;
        quizScoreValue = 0;
        renderQuizQuestion(true);
        return;
      }

      const nextButton = event.target.closest('[data-next]');
      if (nextButton) {
        quizIndex += 1;
        if (quizIndex < QUIZ.length) renderQuizQuestion(true);
        else renderQuizResult();
        return;
      }

      const option = event.target.closest('.quiz-option');
      if (!option || quizAnswered) return;

      quizAnswered = true;
      const chosen = Number(option.dataset.index);
      const item = QUIZ[quizIndex];
      const correct = chosen === item.answer;

      if (correct) quizScoreValue += 1;

      $$('.quiz-option', quizBody).forEach((button) => {
        button.disabled = true;
        const index = Number(button.dataset.index);
        if (index === item.answer) button.classList.add('is-correct');
        if (index === chosen && !correct) button.classList.add('is-wrong');
      });

      if (quizScore) {
        quizScore.textContent = `${quizScoreValue} ${quizScoreValue === 1 ? 'acierto' : 'aciertos'}`;
      }
      if (quizBar) {
        quizBar.style.width = `${((quizIndex + 1) / QUIZ.length) * 100}%`;
      }

      const feedback = $('.quiz-feedback', quizBody);
      if (feedback) {
        feedback.hidden = false;
        feedback.classList.add(correct ? 'is-good' : 'is-bad');
        feedback.innerHTML = `
          <p><strong>${correct ? '¡Exacto!' : 'No exactamente.'}</strong> ${item.explanation}</p>
          <button class="btn btn-primary" type="button" data-next>
            ${quizIndex === QUIZ.length - 1 ? 'Ver mi resultado' : 'Siguiente pregunta'}
            <svg class="icon" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>
          </button>
        `;
        const next = $('[data-next]', feedback);
        if (next) next.focus({ preventScroll: true });
      }
    });

    renderQuizQuestion();
  }

  /* ============================================================
     Navegación móvil
     ============================================================ */
  const nav = $('#primaryNav');
  const navToggle = $('#navToggle');
  const pageMain = document.querySelector('main');
  const pageFooter = document.querySelector('.site-footer');

  function closeMobileMenu() {
    if (!nav || !navToggle || !nav.classList.contains('is-open')) return;
    nav.classList.remove('is-open');
    navToggle.setAttribute('aria-expanded', 'false');
    navToggle.setAttribute('aria-label', 'Abrir menú');
    document.body.classList.remove('menu-open');
    if (pageMain) pageMain.inert = false;
    if (pageFooter) pageFooter.inert = false;
    navToggle.focus({ preventScroll: true });
  }

  if (nav && navToggle) {
    navToggle.addEventListener('click', () => {
      const isOpen = nav.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      navToggle.setAttribute('aria-label', isOpen ? 'Cerrar menú' : 'Abrir menú');
      document.body.classList.toggle('menu-open', isOpen);
      if (pageMain) pageMain.inert = isOpen;
      if (pageFooter) pageFooter.inert = isOpen;
      if (isOpen) {
        const firstLink = $('a', nav);
        if (firstLink) {
          setTimeout(() => firstLink.focus({ preventScroll: true }), 80);
        }
      } else {
        navToggle.focus({ preventScroll: true });
      }
    });

    $$('a', nav).forEach((link) => link.addEventListener('click', closeMobileMenu));
    $$('.brand', document).forEach((brand) => brand.addEventListener('click', closeMobileMenu));

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && nav.classList.contains('is-open')) {
        closeMobileMenu();
      }
    });
  }

  /* ============================================================
     Año del footer y arranque de efectos
     ============================================================ */
  const year = $('#year');
  if (year) year.textContent = new Date().getFullYear();

  if (window.EFFECTS) window.EFFECTS.init();
})();
