// Física de UN rayo en una gota esférica. Sin DOM, sin canvas.
export const toDeg = (rad) => (rad * 180) / Math.PI;
export const toRad = (deg) => (deg * Math.PI) / 180;

// Índice del agua, Cauchy n = A + B/λ² (λ en nm).
// A y B salen de los dos puntos del póster: n(650) = 1.331 y n(450) = 1.344.
const L_ROJO = 650, L_AZUL = 450;
const N_ROJO = 1.331, N_AZUL = 1.344;
const B = (N_AZUL - N_ROJO) / (1 / L_AZUL ** 2 - 1 / L_ROJO ** 2); // ≈ 5056 nm²
const A = N_ROJO - B / L_ROJO ** 2;                                  // ≈ 1.319

export function nWater(lambdaNm) {
    return A + B / (lambdaNm * lambdaNm);
}

export const CAUCHY = { A, B };

// Dispersión exagerada SOLO para ver el efecto: g = 1 es la real. El verde (532 nm) no cambia.
export function nExag(lambdaNm, g = 1) {
    const ref = nWater(532);
    return ref + g * (nWater(lambdaNm) - ref);
}

// b: parámetro de impacto, con R = r. sin θi = b / R
export function angleI(b, r = 1) {
    return Math.asin(b / r);
}

// Snell: sin θi = n sin θt
export function angleT(i, n) {
    return Math.asin(Math.sin(i) / n);
}

// k + 2 puntos: entrada, k reflexiones internas, salida.
// Cada cuerda subtiende π − 2θt en el centro.
export function getPoints(i, t, r, k) {
    const points = [];
    for (let index = 0; index <= k + 1; index++) {
        const theta = i + index * (Math.PI - 2 * t);
        points.push([-r * Math.cos(theta), r * Math.sin(theta)]);
    }
    return points;
}

// δk = 2(θi − θt) + k(π − 2θt)  ≡  2θi + kπ − 2(k+1)θt
export function deviation(i, t, k) {
    return 2 * (i - t) + k * (Math.PI - 2 * t);
}

// θi* : incidencia con dδ/dθi = 0.  cos θi* = √((n² − 1) / (k(k+2)))
export function minIncidence(n, k) {
    if (k < 1) throw new Error("k debe ser >= 1");
    return Math.acos(Math.sqrt((n * n - 1) / (k * (k + 2))));
}

// b* = R √(1 − (n² − 1) / (k(k+2)))  (= R sin θi*)
export function criticalB(n, k, r = 1) {
    if (k < 1) throw new Error("k debe ser >= 1");
    return r * Math.sqrt(1 - (n * n - 1) / (k * (k + 2)));
}

// Puente modelo → vista: todo lo que la vista necesita, en un objeto.
export function traceRay(b, n, k, r = 1) {
    const i = angleI(b, r);
    const t = angleT(i, n);
    return { b, n, k, r, i, t, points: getPoints(i, t, r, k), deviation: deviation(i, t, k) };
}

// ───────── Parte 2: gráficos ─────────

// Ángulo de observación θvis a partir de δ (póster): k=1 → π − δ, k=2 → δ − π. Otro k: null.
export function anguloVision(delta, k) {
    if (k === 1) return Math.PI - delta;
    if (k === 2) return delta - Math.PI;
    return null;
}

// θvis(b/R) para b/R en [0, bMax]: [[b, θvis], ...] (rad)
export function curvaVision(n, k, pasos = 240, bMax = 0.999) {
    const curva = [];
    for (let j = 0; j <= pasos; j++) {
        const b = (j / pasos) * bMax;
        curva.push([b, anguloVision(traceRay(b, n, k).deviation, k)]);
    }
    return curva;
}

// θvis del rayo de Descartes (b = b*)
export function anguloArcoiris(n, k) {
    return anguloVision(traceRay(criticalB(n, k), n, k).deviation, k);
}

// Banda oscura de Alejandro: entre el primario (k=1) y el secundario (k=2) del rojo
export function bandaOscura(nRojo) {
    return { min: anguloArcoiris(nRojo, 1), max: anguloArcoiris(nRojo, 2) };
}

// Perfil angular de intensidad I(θvis) ∝ b / |dθvis/db|, sumando los órdenes ks.
// Equivale a repartir rayos con densidad b·db y contar cuántos caen en cada intervalo de θvis.
// Devuelve { desde, paso, valores } (θ en grados; valores = rayos por radián, sin normalizar).
export function perfilIntensidad(n, ks = [1, 2], { desde = 35, hasta = 58, paso = 0.05, muestras = 400000 } = {}) {
    const nBins = Math.round((hasta - desde) / paso);
    const valores = new Float64Array(nBins);
    const pasoRad = toRad(paso);
    for (const k of ks) {
        for (let j = 0; j < muestras; j++) {
            const b = (j + 0.5) / muestras;
            const i = angleI(b);
            const t = angleT(i, n);                  // sin θt = b / (R n)
            const th = toDeg(anguloVision(deviation(i, t, k), k));
            const bin = Math.floor((th - desde) / paso);
            if (bin >= 0 && bin < nBins) valores[bin] += b / muestras / pasoRad;
        }
    }
    return { desde, paso, valores };
}

// Parte 3: los arcos del cielo. Para cada color (λ, nm) y k = 1, 2: θvis del rayo de Descartes.
// Llega hasta 650 nm (el rojo del póster) para que la banda oscura coincida con la Figura 4.
export function arcosCielo(g = 1, { desde = 400, hasta = 650, paso = 2 } = {}) {
    const arcos = [];
    for (const k of [1, 2]) {
        for (let lambda = desde; lambda <= hasta; lambda += paso) {
            arcos.push({ k, lambda, theta: anguloArcoiris(nExag(lambda, g), k) });
        }
    }
    return arcos;
}
