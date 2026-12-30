// Lluvia: cada gota ilumina solo si está a la distancia angular de un arco (θvis del rayo de Descartes).
import { nExag, anguloArcoiris, toDeg } from "../model/optic.js";
import { wavelengthToRGB } from "./colors.js";
import { marco } from "./cielo.js";
import { FUENTE_ROTULO } from "./lienzo.js";

const DELTA = 0.27;    // semiancho angular del Sol (grados): ensancha cada color
const MAX = 8000;      // máximo de gotas reservadas

// Tabla ángulo -> color, ordenada por ángulo, para buscar rápido
function buildTable(k, g) {
    const items = [];
    for (let l = 400; l <= 650; l += 2) {
        items.push({ a: toDeg(anguloArcoiris(nExag(l, g), k)), l });
    }
    items.sort((p, q) => p.a - q.a);
    return {
        ang: items.map((p) => p.a),
        rgb: items.map((p) => wavelengthToRGB(p.l, k === 1 ? 1 : 0.65)),
    };
}

// Devuelve el color de la gota a distancia angular rho, o null si no ilumina
function lookup(tab, rho) {
    const { ang, rgb } = tab;
    const last = ang.length - 1;
    if (rho < ang[0] - DELTA || rho > ang[last] + DELTA) return null;
    let lo = 0, hi = last;
    while (lo < hi) {                    // primer índice con ang >= rho
        const mid = (lo + hi) >> 1;
        if (ang[mid] < rho) lo = mid + 1; else hi = mid;
    }
    return rgb[lo];
}

export class Lluvia {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext("2d");
        this.W = 0;
        this.H = 0;
        this.horizon = 0;
        this.scale = 1;
        this.p = { count: 4000, elev: 0, g: 1, secundario: true, verGotas: true };

        this.x = new Float32Array(MAX);
        this.y = new Float32Array(MAX);
        this.v = new Float32Array(MAX);    // velocidad de caída (px/s)
        for (let j = 0; j < MAX; j++) this.v[j] = 140 + Math.random() * 160;

        this.raf = null;
        this.last = 0;
        this._tablas();
    }

    // Tamaño del canvas en píxeles CSS (se llama al cambiar de tamaño)
    resize(W, H) {
        this.W = W;
        this.H = H;
        if (!W || !H) return;
        ({ horizon: this.horizon, scale: this.scale } = marco(W, H));
        for (let j = 0; j < MAX; j++) {
            this.x[j] = Math.random() * W;
            this.y[j] = Math.random() * this.horizon;
        }
    }

    _tablas() {
        this.t1 = buildTable(1, this.p.g);
        this.t2 = buildTable(2, this.p.g);
        this.lo = Math.min(this.t1.ang[0], this.t2.ang[0]) - DELTA;
        this.hi = Math.max(
            this.t1.ang[this.t1.ang.length - 1],
            this.t2.ang[this.t2.ang.length - 1]
        ) + DELTA;
    }

    setParams(nuevos) {
        const gCambio = nuevos.g !== undefined && nuevos.g !== this.p.g;
        Object.assign(this.p, nuevos);
        if (gCambio) this._tablas();
    }

    start() {
        if (this.raf) return;
        this.last = performance.now();
        this.raf = requestAnimationFrame((t) => this._loop(t));
    }

    stop() {
        if (this.raf) cancelAnimationFrame(this.raf);
        this.raf = null;
    }

    _loop(ts) {
        const dt = Math.min((ts - this.last) / 1000, 0.05);
        this.last = ts;
        this._draw(dt);
        this.raf = requestAnimationFrame((t) => this._loop(t));
    }

    _draw(dt) {
        const { ctx, W, H, x, y, v, horizon, scale } = this;
        if (!W || !H) return;
        const { count, elev, secundario, verGotas } = this.p;
        const cx = W / 2;
        const cy = horizon + elev * scale;   // punto antisolar (centro del arco)

        ctx.clearRect(0, 0, W, H);

        const iluminadas = [];   // [x, y, color]
        if (verGotas) {
            ctx.strokeStyle = "rgba(255, 255, 255, 0.2)";
            ctx.lineWidth = 1;
            ctx.beginPath();
        }

        for (let j = 0; j < count; j++) {
            y[j] += v[j] * dt;
            if (y[j] > horizon) {              // la gota llegó al suelo: reaparece arriba
                y[j] = -Math.random() * 30;
                x[j] = Math.random() * W;
            }

            const rho = Math.hypot(x[j] - cx, y[j] - cy) / scale;   // distancia angular
            let c = null;
            if (rho >= this.lo && rho <= this.hi) {
                c = lookup(this.t1, rho);
                if (!c && secundario) c = lookup(this.t2, rho);
            }

            if (c) {
                iluminadas.push(x[j], y[j], c);
            } else if (verGotas) {
                ctx.moveTo(x[j], y[j] - 4);
                ctx.lineTo(x[j], y[j] + 2);
            }
        }
        if (verGotas) ctx.stroke();

        // gotas que iluminan: se pintan con su color
        ctx.lineWidth = 2.2;
        ctx.lineCap = "round";
        for (let q = 0; q < iluminadas.length; q += 3) {
            ctx.strokeStyle = iluminadas[q + 2];
            ctx.beginPath();
            ctx.moveTo(iluminadas[q], iluminadas[q + 1] - 5);
            ctx.lineTo(iluminadas[q], iluminadas[q + 1] + 1);
            ctx.stroke();
        }

        // suelo
        ctx.fillStyle = "#1c1c1c";
        ctx.fillRect(0, horizon, W, H - horizon);
        ctx.strokeStyle = "#a0a09b";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, horizon);
        ctx.lineTo(W, horizon);
        ctx.stroke();

        // punto antisolar, si cae dentro del canvas
        if (cy < H) {
            ctx.strokeStyle = "#a0a09b";
            ctx.beginPath();
            ctx.moveTo(cx - 6, cy); ctx.lineTo(cx + 6, cy);
            ctx.moveTo(cx, cy - 6); ctx.lineTo(cx, cy + 6);
            ctx.stroke();
            ctx.fillStyle = "#a0a09b";
            ctx.font = FUENTE_ROTULO;
            ctx.textAlign = "left";
            ctx.fillText("antisolar point", cx + 10, Math.min(cy + 4, H - 6));
        }
    }
}
