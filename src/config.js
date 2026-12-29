// Colores de la Parte 2 y valores iniciales de la página.
export const LAMBDA_ROJO = 650;     // nm; el rojo delimita la banda oscura
export const LAMBDA_VERDE = 532;    // nm; rayo único de la Parte 1 y referencia de b*

export const COLORES = [
    { nombre: "Rojo", lambda: LAMBDA_ROJO, color: "rgb(255, 70, 70)" },
    { nombre: "Verde", lambda: LAMBDA_VERDE, color: "rgb(70, 255, 100)" },
    { nombre: "Azul", lambda: 450, color: "rgb(80, 120, 255)" },
];

export const ESTADO_INICIAL = {
    parte: 1,               // 1 = un rayo con ángulos, 2 = tres colores (Cauchy), 3 = el cielo
    k: 1,                   // reflexiones internas
    b: 0.8,                 // b/R, con R = 1
    g: 8,                   // exageración de la dispersión (Parte 2; 1 = real)
    elev: 0,                // altura del Sol sobre el horizonte, en grados (Parte 3)
    show: { angulos: true, normales: true, rayoCritico: false, lluvia: false },
};
