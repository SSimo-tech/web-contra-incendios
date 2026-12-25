// Guion de la historia. La unidad es una pantalla de scroll: el titular ocupa la primera
// y cada equipo dura LARGO pantallas (debe coincidir con la altura de cada paso).
export const LARGO = 1.7;

/** Pantalla en la que el equipo n (del 1 al 5) queda centrado. */
export const llegada = (n: number) => 1 + (n - 1) * LARGO;

type Tramo = [desde: number, hasta: number];

export const guion = {
  humo: [0.35, 1.1] as Tramo,
  seVaElHumo: [1.75, 2.3] as Tramo,
  detecta: 1.35,
  pulsa: [2.95, 3.1] as Tramo,
  salta: 4.7,
  sube: [5.1, 5.75] as Tramo,
  baja: [6.85, 7.45] as Tramo,
  avisa: 8.05,
};

/** Va de 0 a 1 con suavidad mientras s pasa de "desde" a "hasta". */
export function tramo(desde: number, hasta: number, s: number) {
  const t = Math.min(1, Math.max(0, (s - desde) / (hasta - desde)));
  return t * t * (3 - 2 * t);
}

/** Posición actual del scroll. La escribe la página y la lee la escena 3D en cada fotograma. */
export const momento = { s: 0 };
