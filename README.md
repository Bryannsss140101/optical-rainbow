# Óptica del arcoíris

Simulación interactiva de la formación del arcoíris mediante óptica geométrica, desde la trayectoria de un rayo en una gota de agua hasta los arcos primario y secundario en el cielo.

**Demostración:** [bryannsss140101.github.io/optical-rainbow](https://bryannsss140101.github.io/optical-rainbow/)

![Arcos primario y secundario, separados por la banda oscura de Alejandro](docs/cielo.png)

## Contenido

| Sección | Descripción |
| --- | --- |
| Rayo en una gota | Refracción, reflexiones internas y ángulo de desviación |
| Dispersión | Separación de los colores e intensidad según el ángulo de observación |
| Arcoíris en el cielo | Arcos primario y secundario según la altura del Sol |

| Rayo en una gota | Dispersión |
| --- | --- |
| ![Rayo con sus ángulos dentro de la gota](docs/rayo.png) | ![Rayos rojo, verde y azul separados por la gota](docs/dispersion.png) |

## Modelo físico

Cada rayo se calcula con la ley de Snell en una gota esférica. El índice de refracción del agua sigue la ecuación de Cauchy, *n*(λ) = *A* + *B*/λ². El modelo no considera interferencia, polarización ni pérdidas de Fresnel.

## Uso local

Requiere Node.js 22 o posterior.

```bash
npm start   # inicia un servidor local
npm test    # ejecuta las pruebas del modelo
```

## Licencia

Distribuido bajo la licencia [MIT](LICENSE). © 2026 Bryan Ninamango Arroyo.
