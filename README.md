# Óptica del arcoíris

Simulación interactiva de cómo una gota de agua produce el arcoíris: desde un solo rayo que se refracta y se refleja hasta los dos arcos en el cielo. Está hecha con JavaScript y Canvas 2D, sin dependencias ni paso de compilación.

![Arcoíris primario y secundario, con la banda oscura de Alejandro entre ambos](docs/cielo.png)

## Qué muestra

| Parte | Contenido | Controles |
| --- | --- | --- |
| **1. Rayo en una gota** | Trayectoria de un rayo con sus ángulos θi, θt y la desviación δk | Reflexiones internas, parámetro de impacto, rayo crítico |
| **2. Dispersión** | Rayos rojo, verde y azul, ángulo de observación e intensidad por color | Los anteriores y la exageración de la dispersión |
| **3. El cielo** | Arcos primario y secundario, banda oscura y lluvia animada | Altura del Sol, lluvia |

| Un rayo | Dispersión (exagerada ×8) |
| --- | --- |
| ![Rayo con sus ángulos dentro de la gota](docs/rayo.png) | ![Rayos rojo, verde y azul separados por la gota](docs/dispersion.png) |

El control del parámetro de impacto se ajusta solo al valor crítico *b\** cuando se acerca a él.

## Cómo ejecutarlo

La página usa módulos de JavaScript, así que necesita un servidor local: abrir `index.html` con doble clic no funciona.

```bash
git clone https://github.com/Bryannsss140101/optical-rainbow.git
cd optical-rainbow
npm start
```

Abre la dirección que aparece en la terminal. `npm start` descarga [`serve`](https://www.npmjs.com/package/serve) la primera vez; también sirve cualquier otro servidor estático, como `python -m http.server`.

## Tests

Requieren Node.js 22 o posterior y no instalan nada:

```bash
npm test
```

## El modelo físico

La gota es una esfera de radio *R* y la luz sigue la óptica geométrica. Para un rayo con parámetro de impacto *b* y *k* reflexiones internas:

| Magnitud | Expresión |
| --- | --- |
| Incidencia | sin θi = b / R |
| Refracción (Snell) | sin θi = n sin θt |
| Desviación total | δk = 2(θi − θt) + k(π − 2θt) |
| Rayo crítico (Descartes) | b\* = R √(1 − (n² − 1) / (k(k + 2))) |
| Índice del agua (Cauchy) | n(λ) = A + B/λ², con A ≈ 1.319 y B ≈ 5056 nm² |

Los rayos se acumulan cerca de *b\**, donde la desviación es mínima, y por eso se ve un arco brillante. Para la luz roja (650 nm), el primario (*k* = 1) aparece a unos 42.4° y el secundario (*k* = 2) a unos 50.4°. Entre ambos queda la banda oscura de Alejandro.

A y B se obtienen de dos valores de referencia: n(650 nm) = 1.331 y n(450 nm) = 1.344.

**Límites del modelo:** no incluye interferencia, polarización ni pérdidas de Fresnel. Por eso no aparecen arcos supernumerarios y la intensidad es relativa.

## Estructura

```text
├── index.html           Página y controles
├── src/
│   ├── main.js          Une estado, modelo y vistas
│   ├── config.js        Colores y valores iniciales
│   ├── styles.css
│   ├── model/
│   │   └── optic.js     Física: funciones puras, sin DOM
│   └── view/
│       ├── lienzo.js    Utilidades de canvas compartidas
│       ├── gota.js      Gota y rayos (partes 1 y 2)
│       ├── graficos.js  Curvas e intensidad (parte 2)
│       ├── leyenda.js   Índices por color (parte 2)
│       ├── cielo.js     Arcos (parte 3)
│       ├── lluvia.js    Lluvia animada (parte 3)
│       ├── colors.js    Longitud de onda → RGB
│       └── controles.js Navegación, sliders y casillas
├── tests/               Tests del modelo
└── docs/                Imágenes del README
```

Los datos van en un solo sentido: los controles cambian el estado, el modelo calcula y las vistas solo dibujan.

## Licencia

[MIT](LICENSE) © 2026 Bryan Ninamango Arroyo
