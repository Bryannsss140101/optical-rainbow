import test from "node:test";
import assert from "node:assert/strict";
import {
    anguloArcoiris, angleI, angleT, arcosCielo, bandaOscura, criticalB, curvaVision,
    deviation, minIncidence, nExag, nWater, perfilIntensidad, toDeg, traceRay,
} from "../src/model/optic.js";
import { pegar } from "../src/view/controles.js";

const cerca = (real, esperado, tol = 1e-9) =>
    assert.ok(Math.abs(real - esperado) <= tol, `${real} no está a ±${tol} de ${esperado}`);

test("Cauchy pasa por los dos índices de referencia", () => {
    cerca(nWater(650), 1.331);
    cerca(nWater(450), 1.344);
});

test("la exageración no mueve el verde y g = 1 es la dispersión real", () => {
    cerca(nExag(532, 30), nWater(532));
    cerca(nExag(450, 1), nWater(450));
});

test("se cumple la ley de Snell", () => {
    const i = angleI(0.8);
    cerca(Math.sin(i), 1.333 * Math.sin(angleT(i, 1.333)));
});

test("un rayo tiene k + 2 puntos, todos sobre la superficie", () => {
    for (const k of [1, 2, 5]) {
        const { points } = traceRay(0.8, 1.333, k);
        assert.equal(points.length, k + 2);
        for (const [x, y] of points) cerca(Math.hypot(x, y), 1);
    }
});

test("en b* la desviación es mínima", () => {
    const n = 1.333;
    for (const k of [1, 2, 3]) {
        const i = minIncidence(n, k);
        const D = (a) => deviation(a, angleT(a, n), k);
        cerca(criticalB(n, k), Math.sin(i));
        assert.ok(D(i) < D(i - 0.01) && D(i) < D(i + 0.01));
    }
});

test("minIncidence y criticalB rechazan k < 1", () => {
    assert.throws(() => minIncidence(1.333, 0));
    assert.throws(() => criticalB(1.333, 0));
});

test("los arcos del rojo están cerca de 42° y 50°", () => {
    cerca(toDeg(anguloArcoiris(1.331, 1)), 42.4, 0.1);
    cerca(toDeg(anguloArcoiris(1.331, 2)), 50.4, 0.1);
});

test("el orden de colores se invierte en el arco secundario", () => {
    const rojo = nWater(650), azul = nWater(450);
    assert.ok(anguloArcoiris(rojo, 1) > anguloArcoiris(azul, 1));
    assert.ok(anguloArcoiris(rojo, 2) < anguloArcoiris(azul, 2));
});

test("ningún rayo rojo de k = 1 o 2 cae en la banda oscura", () => {
    const { min, max } = bandaOscura(1.331);
    for (const [, th] of curvaVision(1.331, 1)) assert.ok(th <= min + 1e-9);
    for (const [, th] of curvaVision(1.331, 2)) assert.ok(th >= max - 1e-9);
});

test("el perfil de intensidad tiene su máximo en el arco primario", () => {
    const { desde, paso, valores } = perfilIntensidad(1.331, [1, 2], { muestras: 50000 });
    const pico = desde + (valores.indexOf(Math.max(...valores)) + 0.5) * paso;
    cerca(pico, toDeg(anguloArcoiris(1.331, 1)), 0.1);
});

test("los arcos del cielo llegan hasta el borde de la banda oscura", () => {
    const banda = bandaOscura(nWater(650));
    const arcos = arcosCielo();
    cerca(Math.max(...arcos.filter((a) => a.k === 1).map((a) => a.theta)), banda.min);
    cerca(Math.min(...arcos.filter((a) => a.k === 2).map((a) => a.theta)), banda.max);
});

test("el slider se pega a b* pero el teclado puede salir", () => {
    const bc = criticalB(nWater(532), 1);
    const paso = 0.999 / 100;                       // lo que avanza una flecha
    assert.equal(pegar(bc + 0.003, bc), bc);
    assert.equal(pegar(bc + paso, bc), bc + paso);
    assert.equal(pegar(bc - paso, bc), bc - paso);
});
