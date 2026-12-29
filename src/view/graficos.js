// Gráficos de la Parte 2. No calcula física: dibuja lo que entrega el modelo.
import { toDeg } from "../model/optic.js";
import { FUENTE_ROTULO, paleta, simbolo } from "./lienzo.js";

const Y_MAX = 75;                            // grados visibles en el eje θvis
const M = { l: 54, r: 14, t: 14, b: 42 };    // márgenes del área de trazado (px)

// Figura 2 (izq.): θvis vs b/R por color, k=1 continua y k=2 discontinua, con la banda oscura.
// curvas: [{ color, k1, k2, punto }]  (k1, k2: [[b, θvis]] en rad; punto: [b, θvis] o null)
// banda: { min, max } en rad
export function dibujarCurvas(ctx, curvas, banda) {
    const c = paleta();
    const W = ctx.canvas.clientWidth, H = ctx.canvas.clientHeight;
    if (!W || !H) return;
    const x0 = M.l, x1 = W - M.r, y0 = H - M.b, y1 = M.t;
    const px = (b, th) => [x0 + b * (x1 - x0), y0 - (toDeg(th) / Y_MAX) * (y0 - y1)];

    ctx.clearRect(0, 0, W, H);
    ctx.lineCap = "round"; ctx.lineJoin = "round";
    ctx.textBaseline = "alphabetic";

    // Banda oscura de Alejandro (entre el primario y el secundario del rojo)
    const yTop = px(0, banda.max)[1], yBot = px(0, banda.min)[1];
    ctx.globalAlpha = 0.2; ctx.fillStyle = c.tenue;
    ctx.fillRect(x0, yTop, x1 - x0, yBot - yTop);
    ctx.globalAlpha = 1;
    ctx.font = FUENTE_ROTULO; ctx.textAlign = "right"; ctx.fillStyle = c.tenue;
    ctx.fillText("banda oscura", x1 - 8, (yTop + yBot) / 2 + 4);

    // Ejes y marcas
    ctx.setLineDash([]); ctx.strokeStyle = c.tenue; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(x0, y1); ctx.lineTo(x0, y0); ctx.lineTo(x1, y0); ctx.stroke();
    ctx.font = FUENTE_ROTULO; ctx.fillStyle = c.tenue;
    ctx.textAlign = "center";
    for (const b of [0, 0.5, 1]) {
        const [x] = px(b, 0);
        ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x, y0 + 4); ctx.stroke();
        ctx.fillText(String(b), x, y0 + 17);
    }
    ctx.textAlign = "right";
    for (const g of [0, 25, 50, 75]) {
        const [, y] = px(0, g * Math.PI / 180);
        ctx.beginPath(); ctx.moveTo(x0 - 4, y); ctx.lineTo(x0, y); ctx.stroke();
        ctx.fillText(`${g}°`, x0 - 8, y + 4);
    }
    simbolo(ctx, (x0 + x1) / 2, H - 8, "b/R", "", c.tenue);
    ctx.save();
    ctx.translate(14, (y0 + y1) / 2); ctx.rotate(-Math.PI / 2);
    simbolo(ctx, 0, 0, "θ", "vis", c.tenue);
    ctx.restore();

    // Curvas (recortadas al área de trazado: k=2 sale por arriba cerca de b = 0)
    ctx.save();
    ctx.beginPath(); ctx.rect(x0, y1, x1 - x0, y0 - y1); ctx.clip();
    for (const { color, k1, k2, punto } of curvas) {
        ctx.strokeStyle = color; ctx.lineWidth = 2;
        for (const [curva, dash] of [[k1, []], [k2, [7, 5]]]) {
            ctx.setLineDash(dash);
            ctx.beginPath();
            curva.forEach(([b, th], j) => ctx[j ? "lineTo" : "moveTo"](...px(b, th)));
            ctx.stroke();
        }
        if (punto) {
            ctx.setLineDash([]); ctx.fillStyle = color;
            ctx.beginPath(); ctx.arc(...px(...punto), 4, 0, 2 * Math.PI); ctx.fill();
        }
    }
    ctx.restore();

    // Leyenda k = 1 / k = 2
    [[[], 1], [[7, 5], 2]].forEach(([dash, k], j) => {
        const lx = x1 - 108 + j * 56, ly = y1 + 12;
        ctx.setLineDash(dash); ctx.strokeStyle = c.tinta; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(lx + 20, ly); ctx.stroke();
        simbolo(ctx, lx + 38, ly + 5, "k", String(k), c.tinta);
    });
    ctx.setLineDash([]);
}

// Figura 2 (der.): perfil de intensidad angular I(θvis) por color, con la banda oscura.
// perfiles: [{ color, desde, paso, valores }] (θ en grados). Eje y relativo: sin lecturas numéricas.
export function dibujarPerfil(ctx, perfiles, banda) {
    const c = paleta();
    const W = ctx.canvas.clientWidth, H = ctx.canvas.clientHeight;
    if (!W || !H) return;
    const x0 = M.l, x1 = W - M.r, y0 = H - M.b, y1 = M.t;
    const T0 = perfiles[0].desde;
    const T1 = T0 + perfiles[0].valores.length * perfiles[0].paso;
    let vMax = 0;
    for (const p of perfiles) for (const v of p.valores) if (v > vMax) vMax = v;
    const X = (th) => x0 + ((th - T0) / (T1 - T0)) * (x1 - x0);
    const Y = (v) => y0 - (v / (vMax * 1.05)) * (y0 - y1);

    ctx.clearRect(0, 0, W, H);
    ctx.lineCap = "round"; ctx.lineJoin = "round";
    ctx.textBaseline = "alphabetic";

    // Banda oscura de Alejandro
    const xa = X(toDeg(banda.min)), xb = X(toDeg(banda.max));
    ctx.globalAlpha = 0.2; ctx.fillStyle = c.tenue;
    ctx.fillRect(xa, y1, xb - xa, y0 - y1);
    ctx.globalAlpha = 1;
    ctx.font = FUENTE_ROTULO; ctx.textAlign = "center"; ctx.fillStyle = c.tenue;
    ctx.fillText("banda oscura", (xa + xb) / 2, y1 + 18);

    // Ejes
    ctx.setLineDash([]); ctx.strokeStyle = c.tenue; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(x0, y1); ctx.lineTo(x0, y0); ctx.lineTo(x1, y0); ctx.stroke();
    ctx.font = FUENTE_ROTULO; ctx.fillStyle = c.tenue; ctx.textAlign = "center";
    for (const g of [35, 40, 45, 50, 55]) {
        ctx.beginPath(); ctx.moveTo(X(g), y0); ctx.lineTo(X(g), y0 + 4); ctx.stroke();
        ctx.fillText(`${g}°`, X(g), y0 + 17);
    }
    simbolo(ctx, (x0 + x1) / 2, H - 8, "θ", "vis", c.tenue);
    ctx.save();
    ctx.translate(14, (y0 + y1) / 2); ctx.rotate(-Math.PI / 2);
    simbolo(ctx, 0, 0, "I", "", c.tenue);
    ctx.restore();

    // Un perfil por color
    ctx.save();
    ctx.beginPath(); ctx.rect(x0, y1, x1 - x0, y0 - y1 + 2); ctx.clip();
    ctx.lineWidth = 1.8;
    for (const { color, desde, paso, valores } of perfiles) {
        ctx.strokeStyle = color;
        ctx.beginPath();
        valores.forEach((v, j) => ctx[j ? "lineTo" : "moveTo"](X(desde + (j + 0.5) * paso), Y(v)));
        ctx.stroke();
    }
    ctx.restore();
}
