// Panel de la Parte 2: coeficientes de Cauchy e índice de refracción real (sin exagerar) de cada color.
export function mostrarCauchy({ A, B }) {
    document.getElementById("cauchy-A").textContent = A.toFixed(4);
    document.getElementById("cauchy-B").textContent = Math.round(B);
}

export function mostrarLeyenda(canales) {
    document.getElementById("leyenda").innerHTML = canales.map((c) =>
        `<li><span class="muestra" style="background:${c.color}"></span>
         <span>${c.nombre} <small>${c.lambda} nm</small></span>
         <span class="n"><var>n</var> = ${c.indice.toFixed(4)}</span></li>`).join("");
}
