// Parte 3: el arcoíris en el cielo (Figura 4 del póster). No calcula física: dibuja lo que entrega el modelo.
import { toDeg } from "../model/optic.js";
import { FUENTE_ROTULO, paleta } from "./lienzo.js";
import { wavelengthToRGB } from "./colors.js";

// Marco común del cielo y de la lluvia: y del horizonte y píxeles por grado
export function marco(W, H) {
    const horizon = H - 34;
    const scale = Math.min(W / 2 - 14, horizon - 22) / 56;
    return { horizon, scale };
}

// [mínimo, máximo] de θvis (grados) de un orden k
function rango(arcos, k) {
    const th = arcos.filter((a) => a.k === k).map((a) => toDeg(a.theta));
    return [Math.min(...th), Math.max(...th)];
}

// Texto centrado en x, sin salirse del canvas
function etiqueta(ctx, texto, x, y, W) {
    const m = ctx.measureText(texto).width / 2 + 6;
    ctx.fillText(texto, Math.min(Math.max(x, m), W - m), y);
}

// arcos: [{ k, lambda, theta }] (rad); banda: { min, max } (rad); elev: altura del Sol en grados.
// El centro de los arcos es el punto antisolar: queda elev grados bajo el horizonte.
export function dibujarCielo(ctx, arcos, banda, elev = 0) {
    const c = paleta();
    const W = ctx.canvas.clientWidth, H = ctx.canvas.clientHeight;
    if (!W || !H) return;
    const { horizon, scale } = marco(W, H);
    const cx = W / 2, e = elev * scale, cy = horizon + e;
    const [p0, p1] = rango(arcos, 1), [s0, s1] = rango(arcos, 2);
    const bMin = toDeg(banda.min), bMax = toDeg(banda.max);

    ctx.clearRect(0, 0, W, H);
    ctx.lineCap = "round";
    ctx.setLineDash([]);
    ctx.textBaseline = "alphabetic";

    // Cielo: disco interior más claro, banda oscura y los dos arcos (todo recortado sobre el horizonte)
    ctx.save();
    ctx.beginPath(); ctx.rect(0, 0, W, horizon); ctx.clip();
    ctx.fillStyle = "rgba(255, 255, 255, 0.03)";
    ctx.fillRect(0, 0, W, horizon);
    ctx.fillStyle = "rgba(255, 255, 255, 0.10)";
    ctx.beginPath(); ctx.arc(cx, cy, p0 * scale, 0, 2 * Math.PI); ctx.fill();
    ctx.fillStyle = "rgba(0, 0, 0, 0.5)";
    ctx.beginPath();
    ctx.arc(cx, cy, bMax * scale, 0, 2 * Math.PI);
    ctx.moveTo(cx + bMin * scale, cy);
    ctx.arc(cx, cy, bMin * scale, 0, 2 * Math.PI, true);
    ctx.fill("evenodd");
    ctx.lineWidth = 2;
    for (const { k, lambda, theta } of arcos) {
        ctx.strokeStyle = wavelengthToRGB(lambda, k === 1 ? 1 : 0.65);   // el secundario es más tenue
        ctx.beginPath();
        ctx.arc(cx, cy, toDeg(theta) * scale, Math.PI, 2 * Math.PI);
        ctx.stroke();
    }
    ctx.restore();

    // Suelo y horizonte
    ctx.fillStyle = "#1c1c1c";
    ctx.fillRect(0, horizon, W, H - horizon);
    ctx.strokeStyle = c.tenue; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(0, horizon); ctx.lineTo(W, horizon); ctx.stroke();

    // Punto antisolar (si cae dentro del canvas)
    if (cy < H - 4) {
        ctx.beginPath();
        ctx.moveTo(cx - 6, cy); ctx.lineTo(cx + 6, cy);
        ctx.moveTo(cx, cy - 6); ctx.lineTo(cx, cy + 6);
        ctx.stroke();
    }

    // Rótulos
    ctx.font = FUENTE_ROTULO; ctx.fillStyle = c.tenue; ctx.textAlign = "center";
    const yL = horizon + 20;
    if (cy < H - 4) etiqueta(ctx, "antisolar point", cx, yL, W);
    const rS = ((s0 + s1) / 2) * scale, rP = ((p0 + p1) / 2) * scale;
    if (rS > e) etiqueta(ctx, "secondary", cx - Math.sqrt(rS * rS - e * e), yL, W);
    if (rP > e) etiqueta(ctx, "primary", cx + Math.sqrt(rP * rP - e * e), yL, W);
    const yBanda = cy - ((bMin + bMax) / 2) * scale;
    if (yBanda > 14 && yBanda < horizon - 10) etiqueta(ctx, W < 480 ? "dark band" : "Alexander's dark band", cx, yBanda + 4, W);
    if (e < p0 * scale - 30) etiqueta(ctx, "bright inner disk", cx, horizon - 14, W);
}
