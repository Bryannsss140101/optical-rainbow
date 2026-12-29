// Longitud de onda (nm) -> color CSS. Aproximación de Dan Bruton.
export function wavelengthToRGB(wl, intensity = 1) {
    let r = 0, g = 0, b = 0;

    if (wl < 440) { r = (440 - wl) / 60; g = 0; b = 1; }
    else if (wl < 490) { r = 0; g = (wl - 440) / 50; b = 1; }
    else if (wl < 510) { r = 0; g = 1; b = (510 - wl) / 20; }
    else if (wl < 580) { r = (wl - 510) / 70; g = 1; b = 0; }
    else if (wl < 645) { r = 1; g = (645 - wl) / 65; b = 0; }
    else { r = 1; g = 0; b = 0; }

    let f = 1;
    if (wl < 420) f = 0.3 + (0.7 * (wl - 380)) / 40;
    else if (wl > 700) f = 0.3 + (0.7 * (780 - wl)) / 80;
    f *= intensity;

    const c = (v) => Math.round(255 * Math.pow(v * f, 0.8));
    return `rgb(${c(r)}, ${c(g)}, ${c(b)})`;
}
