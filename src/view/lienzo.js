// Utilidades de canvas compartidas por todas las vistas: tamaño, colores del tema, texto y líneas.
const FONT_M = 'italic 18px "STIX Two Text", "Times New Roman", serif';
const FONT_V = '500 15px "Hanken Grotesk", system-ui, sans-serif';
const FONT_S = 'italic 12px "STIX Two Text", "Times New Roman", serif';
export const FUENTE_ROTULO = '500 12px "Hanken Grotesk", system-ui, sans-serif';

// Ajusta la resolución del canvas a su tamaño en pantalla; después se dibuja en píxeles CSS
export function ajustarCanvas(ctx) {
    const dpr = window.devicePixelRatio || 1;
    const { canvas } = ctx;
    canvas.width = canvas.clientWidth * dpr;
    canvas.height = canvas.clientHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

// Colores del tema, leídos de las variables CSS
export function paleta() {
    const s = getComputedStyle(document.documentElement);
    const v = (n) => s.getPropertyValue(n).trim();
    return {
        tinta: v("--tinta"), tenue: v("--tenue"), borde: v("--borde"),
        rayo: v("--rayo"), critico: v("--critico"), angI: v("--ang-i"), angT: v("--ang-t"), angD: v("--ang-d"),
    };
}

// Variable con subíndice y, opcionalmente, su valor ("θi = 59.5°"), centrado en (x, y)
export function simbolo(ctx, x, y, base, subs, color, resto = "") {
    ctx.fillStyle = color;
    ctx.font = FONT_M; const wb = ctx.measureText(base).width;
    ctx.font = FONT_S; const ws = subs ? ctx.measureText(subs).width + 1 : 0;
    ctx.font = FONT_V; const wr = resto ? ctx.measureText(resto).width : 0;
    let x0 = x - (wb + ws + wr) / 2;
    ctx.font = FONT_M; ctx.fillText(base, x0, y); x0 += wb;
    if (subs) { ctx.font = FONT_S; ctx.fillText(subs, x0 + 1, y + 5); x0 += ws; }
    if (resto) { ctx.font = FONT_V; ctx.fillText(resto, x0, y); }
}

export function linea(ctx, a, b) {
    ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b); ctx.stroke();
}
