// Dibuja la gota y el rayo. No calcula física: solo usa lo que devuelve traceRay.
import { toDeg } from "../model/optic.js";
import { linea, paleta, simbolo } from "./lienzo.js";

const VIEW = 1.5; // semiancho visible de la escena, en unidades de R

// Gota, eje, guía de b y normales. Devuelve lo que necesita quien dibuje encima.
function escena(ctx, ray, show) {
    const c = paleta();
    const size = ctx.canvas.clientWidth;
    const S = size / (2 * VIEW);
    const cx = size / 2, cy = size / 2;
    const px = (p) => [cx + p[0] * S, cy - p[1] * S];

    ctx.clearRect(0, 0, size, size);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.setLineDash([]);
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";

    // Gota: relleno con luz arriba a la izquierda y borde fino
    const g = ctx.createRadialGradient(cx - 0.4 * S, cy - 0.45 * S, 0.05 * S, cx, cy, S * ray.r);
    g.addColorStop(0, "rgba(255, 255, 255, 0.16)");
    g.addColorStop(1, "rgba(255, 255, 255, 0.04)");
    ctx.beginPath();
    ctx.arc(cx, cy, S * ray.r, 0, 2 * Math.PI);
    ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = "rgba(255, 255, 255, 0.45)"; ctx.lineWidth = 1.5; ctx.stroke();

    // Eje óptico
    ctx.setLineDash([2, 6]);
    ctx.strokeStyle = c.borde; ctx.lineWidth = 1;
    linea(ctx, px([-VIEW, 0]), px([VIEW, 0]));

    // Guía de b: segmento vertical desde el eje hasta la altura del rayo
    const gx = -1.3, yb = ray.b * ray.r;
    ctx.setLineDash([]);
    ctx.strokeStyle = c.tenue; ctx.lineWidth = 1;
    linea(ctx, px([gx, 0]), px([gx, yb]));
    linea(ctx, px([gx - 0.03, 0]), px([gx + 0.03, 0]));
    linea(ctx, px([gx - 0.03, yb]), px([gx + 0.03, yb]));
    simbolo(ctx, ...px([gx - 0.11, yb / 2]), "b", "", c.tenue);

    // Normales
    if (show.normales) {
        ctx.setLineDash([3, 5]);
        ctx.strokeStyle = c.tenue; ctx.lineWidth = 1;
        for (const P of ray.points) linea(ctx, px([P[0] * 1.3, P[1] * 1.3]), px([0, 0]));
    }

    return { c, px, yb };
}

export function dibujar(ctx, ray, critico, show) {
    const { c, px, yb } = escena(ctx, ray, show);
    const D = ray.deviation;

    // Rayo crítico (debajo del principal)
    if (show.rayoCritico && critico) {
        ctx.setLineDash([8, 6]);
        trazarRayo(ctx, critico, px, c.critico, 2);
    }

    // Rayo principal
    ctx.setLineDash([]);
    trazarRayo(ctx, ray, px, c.rayo, 2.5);
    flecha(ctx, px([-1.15, yb]), c.rayo);

    // Ángulos: i y t en la entrada, δ en la salida (con variable y valor)
    if (show.angulos) {
        const [p0x, p0y] = px(ray.points[0]);
        const [ex, ey] = px(ray.points[ray.points.length - 1]);
        const { i, t } = ray;

        // dirección inicial copiada en la salida (punteada)
        ctx.setLineDash([5, 4]);
        ctx.strokeStyle = c.tenue; ctx.lineWidth = 1.3;
        linea(ctx, [ex, ey], [ex + 90, ey]);
        ctx.setLineDash([]);

        // i: entre el rayo que llega y la normal exterior
        if (i > 0.02) arcoConValor(ctx, p0x, p0y, 26, -Math.PI, i - Math.PI, c.angI, "θ", "i", i);
        // t: entre la normal interior y el rayo refractado
        if (t > 0.02) arcoConValor(ctx, p0x, p0y, 44, i - t, i, c.angT, "θ", "t", t);
        // δ: desde la dirección inicial hasta el rayo de salida (si pasa de 360°, el resto)
        const Dm = D % (2 * Math.PI);
        if (Dm > 0.02) arcoConValor(ctx, ex, ey, 34, 0, Dm, c.angD, "δ", "k", D);
    }
}

// Parte 2: un rayo por color. La luz se suma, así que donde coinciden los tres se ve blanco.
// canales: [{ ray, critico, color }]; las normales y la guía de b usan el canal del medio (verde).
export function dibujarColores(ctx, canales, show) {
    const ref = canales[Math.floor(canales.length / 2)].ray;
    const { px } = escena(ctx, ref, show);
    ctx.globalCompositeOperation = "lighter";
    for (const { ray, critico, color } of canales) {
        if (show.rayoCritico && critico) {
            ctx.setLineDash([8, 6]);
            trazarRayo(ctx, critico, px, color, 1.6);
        }
        ctx.setLineDash([]);
        trazarRayo(ctx, ray, px, color, 2.5);
    }
    ctx.globalCompositeOperation = "source-over";
    ctx.setLineDash([]);
    flecha(ctx, px([-1.15, ref.b * ref.r]), "#ffffff");
}

// Arco (ángulos de canvas, sentido horario) con su variable y valor al lado
function arcoConValor(ctx, x, y, radio, a0, a1, color, base, subs, valor) {
    ctx.strokeStyle = color; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(x, y, radio, a0, a1); ctx.stroke();
    const m = (a0 + a1) / 2;
    // Si el rótulo no cabe a esa distancia (pantallas pequeñas), se coloca a la derecha del arco
    const size = ctx.canvas.clientWidth;
    const dentro = (v, margen) => Math.min(Math.max(v, margen), size - margen);
    let tx = x + (radio + 36) * Math.cos(m), ty = y + (radio + 36) * Math.sin(m) + 5;
    if (ty < 16 || ty > size - 16) tx = x + radio + 60;
    simbolo(ctx, dentro(tx, 54), dentro(ty, 16),
        base, subs, color, ` = ${toDeg(valor).toFixed(1)}°`);
}

function trazarRayo(ctx, ray, px, color, ancho) {
    const pts = ray.points;
    const fin = [pts[pts.length - 1][0] + 3 * Math.cos(ray.deviation),
    pts[pts.length - 1][1] - 3 * Math.sin(ray.deviation)];
    ctx.strokeStyle = color; ctx.lineWidth = ancho;
    ctx.beginPath();
    ctx.moveTo(...px([-VIEW - 0.1, ray.b * ray.r]));
    for (const P of pts) ctx.lineTo(...px(P));
    ctx.lineTo(...px(fin));
    ctx.stroke();
}

function flecha(ctx, [x, y], color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x + 8, y); ctx.lineTo(x - 5, y - 5); ctx.lineTo(x - 5, y + 5);
    ctx.closePath(); ctx.fill();
}
