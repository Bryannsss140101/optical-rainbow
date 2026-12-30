# Optical Rainbow

[![Build](https://github.com/Bryannsss140101/optical-rainbow/actions/workflows/ci.yml/badge.svg)](https://github.com/Bryannsss140101/optical-rainbow/actions/workflows/ci.yml)

Interactive simulation of how a rainbow forms, from a ray of light inside a water drop to the arcs in the sky.

**[Live demo](https://bryannsss140101.github.io/optical-rainbow/)**

<p align="center">
  <a href="https://bryannsss140101.github.io/optical-rainbow/">
    <img src="docs/sky.png" alt="Primary and secondary rainbow, with Alexander's dark band between them" width="640">
  </a>
</p>

| Ray | Colors |
| --- | --- |
| ![A ray and its angles inside the drop](docs/ray.png) | ![Red, green and blue rays separated by the drop](docs/colors.png) |

## Model

1. A ray enters a spherical drop and bends according to Snell's law.
2. It reflects inside the drop `k` times and leaves, turned by an angle `δ = 2(θi − θt) + k(π − 2θt)`.
3. Rays gather where `δ` is smallest. That is where the rainbow appears: about 42° for one reflection and 50° for two.
4. The refractive index depends on the wavelength, `n(λ) = A + B/λ²`, so each color leaves at its own angle.

Interference, polarization and Fresnel losses are not included.

## Run locally

Requires Node.js 22 or later.

```bash
git clone https://github.com/Bryannsss140101/optical-rainbow.git
cd optical-rainbow
npm start
npm test
```

## License

[MIT](LICENSE)
