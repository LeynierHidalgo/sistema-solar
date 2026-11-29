# Cosmos · Un viaje por el sistema solar

Sitio web estático, interactivo y responsive sobre el sistema solar. No necesita
compilación ni dependencias: está construido con HTML, CSS y JavaScript puros.

![Vista previa de Cosmos](preview.png)

## Demo

La web está publicada con GitHub Pages en
**<https://leynierhidalgo.github.io/sistema-solar/>**.

## Cómo verlo localmente

Abre `index.html` directamente en el navegador o levanta un servidor local:

```bash
cd sistema-solar
python3 -m http.server 8000
```

Después visita <http://localhost:8000>.

## Qué incluye

- **Hero animado** con un sistema orbital en CSS, estrellas en canvas y parallax suave.
- **Simulador orbital interactivo**: órbitas animadas, velocidades ajustables, pausa,
  etiquetas, ficha del Sol y regiones destacadas (zona habitable, cinturón de asteroides
  y cinturón de Kuiper), con un control para mostrarlas u ocultarlas. También se puede
  recorrer con las flechas del teclado.
- **Fichas de los ocho planetas** con datos, curiosidades y lunas principales.
- **Filtros** por tipo de planeta y tarjetas con transiciones.
- **Comparador de tamaños y distancias** con dos visualizaciones intercambiables.
- **Exploración espacial ampliada**: seis misiones clave, un índice de misiones
  secundarias por destino y una sección completa dedicada al **programa Apolo**.
- **Quiz de seis preguntas** con explicaciones, puntuación y opción de repetir.
- **Accesibilidad**: navegación por teclado, roles ARIA, foco visible y soporte para
  `prefers-reduced-motion`.
- Diseño responsive para móvil, tablet y escritorio.

## Estructura

```
index.html
css/styles.css
js/data.js      # Datos del Sol y los planetas
js/effects.js   # Estrellas, revelados, contadores, progreso de scroll
js/orrery.js    # Simulador orbital en canvas
js/app.js       # Tarjetas, filtros, modal, escala, quiz y controles
```

Los tamaños y las distancias del simulador están comprimidos con fines visuales.
Los datos son aproximados y tienen fines divulgativos.
