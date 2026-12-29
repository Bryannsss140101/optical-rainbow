// Navegación, sliders y checkboxes. Escribe en `state` y avisa con onChange().
import { criticalB } from "../model/optic.js";

const IMAN = 0.01; // distancia (en b/R) a la que el slider se pega a b*
const $ = (id) => document.getElementById(id);

export function initControls(state, onChange) {
    // El HTML es la fuente de los valores: también respeta los que restaura el navegador al recargar
    const sync = () => {
        state.k = +$("k").value;
        state.b = +$("b").value;
        state.g = +$("g").value;
        state.elev = +$("elev").value;
        state.show.angulos = $("ver-angulos").checked;
        state.show.normales = $("ver-normales").checked;
        state.show.rayoCritico = $("ver-critico").checked;
        state.show.lluvia = $("ver-lluvia").checked;

        $("k-val").textContent = state.k;
        $("b-val").textContent = state.b.toFixed(3);
        $("g-val").textContent = `×${state.g}`;
        $("elev-val").textContent = `${state.elev}°`;
        // se marca cuando b coincide con b* (el slider quedó pegado)
        $("b-val").classList.toggle("critico", Math.abs(state.b - criticalB(state.n, state.k)) < 1e-6);
        onChange();
    };
    ["k", "g", "elev", "ver-angulos", "ver-normales", "ver-critico", "ver-lluvia"]
        .forEach((id) => $(id).addEventListener("input", sync));

    // Imán: si b queda cerca de b*, el slider se pega exactamente a b*
    $("b").addEventListener("input", () => {
        const bc = criticalB(state.n, +$("k").value);
        if (Math.abs(+$("b").value - bc) < IMAN) $("b").value = bc;
        sync();
    });

    // Botones de arriba: cambian de parte sin recargar
    const botones = document.querySelectorAll("[data-ir]");
    botones.forEach((boton) => boton.addEventListener("click", () => {
        state.parte = +boton.dataset.ir;
        document.body.dataset.parte = state.parte;
        botones.forEach((x) => x.setAttribute("aria-current", x === boton));
        onChange();
    }));

    sync();
}
