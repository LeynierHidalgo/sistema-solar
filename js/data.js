/* ============================================================
   Datos del sistema solar
   Valores aproximados y redondeados para uso divulgativo.
   ============================================================ */
window.SOLAR = (() => {
  'use strict';

  const sun = {
    name: 'Sol',
    type: 'Estrella de tipo G',
    diameterKm: 1392700,
    mass: '1,989 × 10³⁰ kg',
    surfaceTemp: '5.500 °C',
    coreTemp: '15 millones °C',
    age: '4.600 millones de años',
    description:
      'Una estrella mediana que contiene el 99,86 % de la masa de todo el sistema solar. Cada segundo fusiona 600 millones de toneladas de hidrógeno y sostiene la vida en la Tierra.'
  };

  const planets = [
    {
      id: 'mercurio',
      name: 'Mercurio',
      number: 1,
      type: 'rocoso',
      typeLabel: 'Planeta rocoso',
      tagline: 'El mensajero veloz',
      colorLight: '#e0d3c4',
      color: '#a8998a',
      colorDark: '#574b42',
      glow: '#c9b8a8',
      diameterKm: 4879,
      distanceMkm: 57.9,
      au: 0.39,
      periodDays: 88,
      periodLabel: '88 días',
      rotationLabel: '58,6 días',
      tempLabel: '−173 a 427 °C',
      gravity: 3.7,
      moons: 0,
      moonNames: [],
      bands: false,
      ring: false,
      description:
        'El mundo más pequeño del sistema solar y el más cercano al Sol. Su superficie, cubierta de cráteres, apenas ha cambiado en miles de millones de años. Sin una atmósfera que retenga el calor, sus temperaturas oscilan entre el infierno y el hielo.',
      fact:
        'Un día solar en Mercurio dura 176 días terrestres: más del doble de lo que tarda en completar una vuelta al Sol.'
    },
    {
      id: 'venus',
      name: 'Venus',
      number: 2,
      type: 'rocoso',
      typeLabel: 'Planeta rocoso',
      tagline: 'El gemelo infernal',
      colorLight: '#ffe6b8',
      color: '#e3b76d',
      colorDark: '#8a5a2b',
      glow: '#f4c982',
      diameterKm: 12104,
      distanceMkm: 108.2,
      au: 0.72,
      periodDays: 224.7,
      periodLabel: '225 días',
      rotationLabel: '243 días (retrógrado)',
      tempLabel: '464 °C',
      gravity: 8.9,
      moons: 0,
      moonNames: [],
      bands: false,
      ring: false,
      description:
        'Del tamaño de la Tierra, pero con un destino opuesto. Su densa atmósfera de dióxido de carbono atrapa el calor en un efecto invernadero desbocado y lo convierte en el planeta más caliente. Bajo las nubes de ácido sulfúrico, la presión es 92 veces la terrestre.',
      fact:
        'En Venus un día dura más que un año: gira sobre sí mismo en 243 días terrestres y completa su órbita en 225.'
    },
    {
      id: 'tierra',
      name: 'Tierra',
      number: 3,
      type: 'rocoso',
      typeLabel: 'Planeta rocoso',
      tagline: 'El único hogar conocido',
      colorLight: '#a9e4ff',
      color: '#3d8fd8',
      colorDark: '#123a6b',
      glow: '#55b6ff',
      diameterKm: 12742,
      distanceMkm: 149.6,
      au: 1,
      periodDays: 365.25,
      periodLabel: '365,25 días',
      rotationLabel: '23,9 horas',
      tempLabel: '15 °C de media',
      gravity: 9.8,
      moons: 1,
      moonNames: ['Luna'],
      bands: false,
      ring: false,
      description:
        'El único lugar del universo donde sabemos que existe vida. Su distancia al Sol, una atmósfera rica en oxígeno y la presencia de agua líquida crean un equilibrio extraordinario. Un solo satélite natural ilumina sus noches.',
      fact:
        'La Tierra no es una esfera perfecta: su rotación la abomba en el ecuador, donde el diámetro es unos 43 km mayor que en los polos.'
    },
    {
      id: 'marte',
      name: 'Marte',
      number: 4,
      type: 'rocoso',
      typeLabel: 'Planeta rocoso',
      tagline: 'El desierto rojo',
      colorLight: '#ffc09a',
      color: '#cf6440',
      colorDark: '#6b2b1c',
      glow: '#e5754f',
      diameterKm: 6779,
      distanceMkm: 227.9,
      au: 1.52,
      periodDays: 687,
      periodLabel: '687 días',
      rotationLabel: '24,6 horas',
      tempLabel: '−63 °C de media',
      gravity: 3.7,
      moons: 2,
      moonNames: ['Fobos', 'Deimos'],
      bands: false,
      ring: false,
      description:
        'El planeta rojo debe su color al óxido de hierro de sus suelos. Alberga el volcán más alto y uno de los cañones más profundos del sistema solar, y guarda evidencias de ríos y lagos antiguos. Es el principal objetivo de la exploración tripulada.',
      fact:
        'Olympus Mons se eleva unos 22 km sobre la superficie marciana: casi dos veces y media la altura del Everest.'
    },
    {
      id: 'jupiter',
      name: 'Júpiter',
      number: 5,
      type: 'gaseoso',
      typeLabel: 'Gigante gaseoso',
      tagline: 'El coloso del sistema',
      colorLight: '#ffe7c7',
      color: '#d6a273',
      colorDark: '#7d533a',
      glow: '#e9b98b',
      diameterKm: 139820,
      distanceMkm: 778.5,
      au: 5.2,
      periodDays: 4332.6,
      periodLabel: '11,9 años',
      rotationLabel: '9,9 horas',
      tempLabel: '−108 °C',
      gravity: 24.8,
      moons: 95,
      moonNames: ['Ío', 'Europa', 'Ganímedes', 'Calisto'],
      bands: true,
      ring: false,
      description:
        'Un coloso de gas con más masa que todos los demás planetas juntos. Sus bandas de nubes esconden tormentas gigantescas, como la Gran Mancha Roja, y su campo magnético es el más potente del sistema solar. Sus cuatro lunas mayores, descubiertas por Galileo en 1610, demostraron que no todo orbita la Tierra.',
      fact:
        'La Gran Mancha Roja es una tormenta más ancha que la Tierra que lleva al menos 150 años girando.'
    },
    {
      id: 'saturno',
      name: 'Saturno',
      number: 6,
      type: 'gaseoso',
      typeLabel: 'Gigante gaseoso',
      tagline: 'El señor de los anillos',
      colorLight: '#fff3d1',
      color: '#e3c88f',
      colorDark: '#8a6f3d',
      glow: '#f0d49a',
      diameterKm: 116460,
      distanceMkm: 1434,
      au: 9.58,
      periodDays: 10759,
      periodLabel: '29,5 años',
      rotationLabel: '10,7 horas',
      tempLabel: '−138 °C',
      gravity: 10.4,
      moons: 274,
      moonNames: ['Titán', 'Encélado', 'Rea', 'Mimas'],
      bands: true,
      ring: true,
      description:
        'El señor de los anillos. Sus miles de anillos están formados por hielo y roca, y se extienden cientos de miles de kilómetros. Es el planeta menos denso del sistema solar y, en teoría, flotaría en un océano suficientemente grande.',
      fact:
        'Saturno tarda unos 29,5 años terrestres en dar una vuelta al Sol, pero un día allí dura solo 10,7 horas.'
    },
    {
      id: 'urano',
      name: 'Urano',
      number: 7,
      type: 'helado',
      typeLabel: 'Gigante helado',
      tagline: 'El mundo inclinado',
      colorLight: '#d8ffff',
      color: '#8fd9dc',
      colorDark: '#3a7a80',
      glow: '#a5e9ec',
      diameterKm: 50724,
      distanceMkm: 2871,
      au: 19.2,
      periodDays: 30687,
      periodLabel: '84 años',
      rotationLabel: '17,2 horas (retrógrado)',
      tempLabel: '−195 °C',
      gravity: 8.7,
      moons: 28,
      moonNames: ['Titania', 'Oberón', 'Miranda', 'Ariel'],
      bands: true,
      ring: false,
      description:
        'Un gigante helado que rueda de lado: su eje está inclinado casi 98°, probablemente a causa de una antigua colisión. Ese giro peculiar provoca estaciones de 21 años y su color azul verdoso se debe al metano de su atmósfera.',
      fact:
        'Urano orbita el Sol en 84 años; cada polo pasa 42 años seguidos a la luz y 42 años en la oscuridad.'
    },
    {
      id: 'neptuno',
      name: 'Neptuno',
      number: 8,
      type: 'helado',
      typeLabel: 'Gigante helado',
      tagline: 'El gigante azul',
      colorLight: '#b9d4ff',
      color: '#4d72d8',
      colorDark: '#1d2f75',
      glow: '#6d90ff',
      diameterKm: 49244,
      distanceMkm: 4495,
      au: 30.07,
      periodDays: 60190,
      periodLabel: '165 años',
      rotationLabel: '16,1 horas',
      tempLabel: '−201 °C',
      gravity: 11.2,
      moons: 16,
      moonNames: ['Tritón', 'Nereida'],
      bands: true,
      ring: false,
      description:
        'El mundo más lejano del Sol y el más ventoso: sus vientos superan los 2.000 km/h. Fue el primer planeta descubierto mediante cálculos matemáticos antes que por observación directa. Su intenso azul se debe al metano de su atmósfera.',
      fact:
        'Neptuno completó su primera órbita desde su descubrimiento en 1846… en 2011.'
    }
  ];

  return { sun, planets };
})();
