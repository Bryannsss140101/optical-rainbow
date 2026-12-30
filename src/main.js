// Una sola página, tres partes. Estado → modelo → vista.
import {
    nWater, nExag, traceRay, criticalB, CAUCHY,
    curvaVision, anguloVision, bandaOscura, perfilIntensidad, arcosCielo,
} from "./model/optic.js";
import { COLORES, ESTADO_INICIAL, LAMBDA_ROJO, LAMBDA_VERDE } from "./config.js";
import { ajustarCanvas } from "./view/lienzo.js";
import { dibujar, dibujarColores } from "./view/gota.js";
import { dibujarCurvas, dibujarPerfil } from "./view/graficos.js";
import { dibujarCielo } from "./view/cielo.js";
import { Lluvia } from "./view/lluvia.js";
import { mostrarCauchy, mostrarLeyenda } from "./view/leyenda.js";
import { initControls } from "./view/controles.js";

const state = { ...ESTADO_INICIAL, show: { ...ESTADO_INICIAL.show }, n: nWater(LAMBDA_VERDE) };

const contexto = (id) => document.getElementById(id).getContext("2d");
const ctx = {
    gota: contexto("gota"),
    curvas: contexto("curvas"),
    perfil: contexto("perfil"),
    cielo: contexto("cielo"),
};
const lluvia = new Lluvia(ctx.cielo.canvas);

// Nada de esto depende de los controles: se calcula una sola vez.
const BANDA = bandaOscura(nWater(LAMBDA_ROJO));
const ARCOS = arcosCielo();

// Los gráficos usan la dispersión REAL (no la exagerada): con g grande la banda oscura se invierte.
// Se calculan al abrir la Parte 2 por primera vez, porque el perfil es costoso.
let graficos = null;
function datosGraficos() {
    graficos ??= COLORES.map(({ lambda, color }) => {
        const n = nWater(lambda);
        return {
            n,
            curva: { color, k1: curvaVision(n, 1), k2: curvaVision(n, 2) },
            perfil: { color, ...perfilIntensidad(n) },
        };
    });
    return graficos;
}

const rayoCritico = (n) =>
    state.show.rayoCritico ? traceRay(criticalB(n, state.k), n, state.k) : null;

// Parte 1: un rayo con sus ángulos
function renderRayo() {
    dibujar(ctx.gota, traceRay(state.b, state.n, state.k), rayoCritico(state.n), state.show);
}

// Parte 2: un rayo por color y los gráficos
function renderDispersion() {
    const canales = COLORES.map((c) => {
        const n = nExag(c.lambda, state.g);
        return { ...c, n, indice: nWater(c.lambda), ray: traceRay(state.b, n, state.k), critico: rayoCritico(n) };
    });
    dibujarColores(ctx.gota, canales, state.show);
    mostrarLeyenda(canales);

    const datos = datosGraficos();
    const curvas = datos.map(({ n, curva }) => {
        const th = anguloVision(traceRay(state.b, n, state.k).deviation, state.k);
        return { ...curva, punto: th == null ? null : [state.b, th] };   // solo hay θvis para k = 1 y 2
    });
    dibujarCurvas(ctx.curvas, curvas, BANDA);
    dibujarPerfil(ctx.perfil, datos.map((d) => d.perfil), BANDA);
}

// Parte 3: dispersión real (como en el póster). Con lluvia, la animación dibuja sola.
function renderCielo() {
    if (state.show.lluvia) {
        lluvia.setParams({ elev: state.elev });
        lluvia.start();
        return;
    }
    lluvia.stop();
    dibujarCielo(ctx.cielo, ARCOS, BANDA, state.elev);
}

const PARTES = { 1: renderRayo, 2: renderDispersion, 3: renderCielo };

function render() {
    if (state.parte !== 3) lluvia.stop();
    PARTES[state.parte]();
}

// Cada canvas se reajusta solo (los de las partes 2 y 3 miden 0 mientras están ocultos)
Object.values(ctx).forEach((cx) =>
    new ResizeObserver(() => {
        ajustarCanvas(cx);
        if (cx === ctx.cielo) lluvia.resize(cx.canvas.clientWidth, cx.canvas.clientHeight);
        render();
    }).observe(cx.canvas));

document.fonts.ready.then(render);
mostrarCauchy(CAUCHY);
initControls(state, render);
