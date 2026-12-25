// Lo que comparten la página (GSAP) y la maqueta en 3D (Three.js) en "Con protección, ganas tiempo".
// GSAP escribe estos valores según el scroll y la maqueta los lee en cada fotograma.

/** Todo va de 0 a 1, menos la cámara: el punto al que mira y los metros que abarca a lo ancho. */
export const acto = {
  x: 0,
  y: 1.7,
  ancho: 15.5,
  humo: 0,
  fuego: 0,
  detecta: 0,
  senal: 0,
  alarma: 0,
  sale: 0,
  acude: 0,
  chorro: 0,
};

/**
 * Paso a la sección siguiente por la puerta de salida: q va de 0 (dentro de la nave) a 1 (al otro lado).
 * Etapa: 0 antes, 1 cruzando, 2 después y -1 si no hay paso.
 */
export const paso = { q: 0, etapa: -1 };

/** A partir de aquí la cabecera ya está sobre la sección siguiente. */
export const CRUZA = 0.86;

export const suave = (desde: number, hasta: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - desde) / (hasta - desde)));
  return t * t * (3 - 2 * t);
};

let ultimo = "";

/** Enseña la sección siguiente solo a través del hueco de la puerta. Sin 3D, entra por la derecha. */
export function abrirPaso(puerta: [number, number][] | null) {
  const { q } = paso;
  const etapa = q <= 0 ? 0 : q < 0.97 ? 1 : 2;
  if (etapa !== paso.etapa) {
    paso.etapa = etapa;
    dispatchEvent(new Event("paso"));
  }
  let recorte = "none";
  if (q < 0.96) {
    const x = innerWidth * (1 - suave(0, 0.94, q));
    const alto = innerHeight * 1.3;
    const puntos = puerta ?? [[x + innerWidth * 0.12 * (1 - q), 0], [innerWidth * 1.2, 0], [innerWidth * 1.2, alto], [x, alto]];
    recorte = `polygon(${puntos.map(([a, b]) => `${a.toFixed(1)}px ${b.toFixed(1)}px`).join(",")})`;
  }
  const estado = `${q <= 0 ? "" : recorte}|${q}`;
  if (estado === ultimo) return;
  ultimo = estado;
  for (const capa of document.querySelectorAll<HTMLElement>("[data-paso]")) {
    capa.style.visibility = q <= 0 ? "hidden" : "";
    capa.style.clipPath = recorte === "none" ? "" : recorte;
    // Por la puerta se ve primero la noche; el contenido sale de ella al acercarse.
    const [desde, hasta] = capa.querySelector("[data-dentro]") ? [0.64, 0.9] : [0.02, 0.3];
    capa.style.opacity = q < hasta ? String(suave(desde, hasta, q)) : "";
  }
  const falta = 1 - suave(0.25, 1, q);
  for (const dentro of document.querySelectorAll<HTMLElement>("[data-dentro]"))
    dentro.style.transform = falta > 0 ? `translateX(${(falta * 45).toFixed(2)}vw)` : "";
}

export function soltarPaso() {
  ultimo = "";
  Object.assign(paso, { q: 0, etapa: -1 });
  dispatchEvent(new Event("paso"));
  for (const capa of document.querySelectorAll<HTMLElement>("[data-paso], [data-dentro]"))
    for (const regla of ["visibility", "clip-path", "opacity", "transform"]) capa.style.removeProperty(regla);
}
