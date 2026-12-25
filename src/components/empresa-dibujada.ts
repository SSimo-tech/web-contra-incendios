// La nave que arde detrás del reloj. Se dibuja en dos capas:
// - dibujo: la nave tal como es, sin luz.
// - focos: dónde puede haber fuego (rojo) y en qué momento de la noche prende (verde).

const lienzoDe = (ancho: number, alto: number) => {
  const lienzo = document.createElement("canvas");
  lienzo.width = ancho;
  lienzo.height = alto;
  return [lienzo, lienzo.getContext("2d")!] as const;
};

/** Altura del suelo, en alturas de pantalla desde abajo. También la usa el sombreador para el reflejo. */
export const SUELO = 0.085;

export function dibujarEmpresa(anchoCss: number, altoCss: number) {
  const H = 1000;
  const W = Math.round((H * anchoCss) / altoCss);
  const [dibujo, d] = lienzoDe(W, H);
  const [focos, f] = lienzoDe(W, H);
  const estrecha = W < H;

  const suelo = H * (1 - SUELO);
  const ancho = estrecha ? W * 0.94 : Math.min(W * 0.88, H * 1.75);
  const x0 = (W - ancho) / 2;
  const oficina = ancho * (estrecha ? 0.3 : 0.24);
  const muro = 200;
  const nave = { x: x0 + oficina, y: suelo - muro, w: ancho - oficina, h: muro };
  const bloque = { x: x0, y: suelo - 245, w: oficina, h: 245 };

  f.fillStyle = "rgb(0,255,0)";
  f.fillRect(0, 0, W, H);
  const foco = (x: number, y: number, w: number, h: number, orden: number, fuerza = 1) => {
    f.fillStyle = `rgb(${Math.round(255 * fuerza)},${Math.round(255 * orden)},0)`;
    f.fillRect(x, y, w, h);
  };

  // Tejado en dientes de sierra
  const dientes = estrecha ? 3 : 5;
  const paso = nave.w / dientes;
  const pico = 72;
  for (let i = 0; i < dientes; i++) {
    const x = nave.x + i * paso;
    d.fillStyle = "#757d81";
    d.beginPath();
    d.moveTo(x, nave.y + 2);
    d.lineTo(x, nave.y - pico);
    d.lineTo(x + paso, nave.y + 2);
    d.fill();
    // Lucernario: el cristal del lado recto
    d.fillStyle = "#2b3338";
    d.beginPath();
    d.moveTo(x + 6, nave.y - 8);
    d.lineTo(x + 6, nave.y - pico + 14);
    d.lineTo(x + paso * 0.3, nave.y - pico * 0.62);
    d.lineTo(x + paso * 0.3, nave.y - 8);
    d.fill();
    d.strokeStyle = "#a9b1b4";
    d.lineWidth = 4;
    d.beginPath();
    d.moveTo(x, nave.y - pico);
    d.lineTo(x + paso, nave.y);
    d.stroke();
    const orden = 0.42 + ((i * 2) % dientes) * (0.4 / dientes);
    foco(x + 8, nave.y - pico * 0.66, paso * 0.27, pico * 0.55, orden);
    foco(x + paso * 0.36, nave.y - pico * 0.34, paso * 0.42, 16, orden + 0.1, 0.85);
  }

  // Muro de chapa
  d.fillStyle = "#8b9498";
  d.fillRect(nave.x, nave.y, nave.w, nave.h);
  for (let x = nave.x; x < nave.x + nave.w; x += 11) {
    d.fillStyle = "rgba(20,26,30,0.28)";
    d.fillRect(x, nave.y, 4, nave.h);
    d.fillStyle = "rgba(255,255,255,0.1)";
    d.fillRect(x + 5, nave.y, 2, nave.h);
  }
  d.fillStyle = "#5a6165";
  d.fillRect(nave.x, nave.y - 3, nave.w, 9);
  d.fillStyle = "#4d5357";
  d.fillRect(nave.x, suelo - 22, nave.w, 22);

  const ventana = (x: number, y: number, w: number, h: number, orden: number, cruces = 2) => {
    d.fillStyle = "#40484c";
    d.fillRect(x - 4, y - 4, w + 8, h + 8);
    d.fillStyle = "#1a2126";
    d.fillRect(x, y, w, h);
    d.fillStyle = "rgba(150,175,190,0.2)";
    d.beginPath();
    d.moveTo(x + w * 0.15, y + h);
    d.lineTo(x + w * 0.45, y);
    d.lineTo(x + w * 0.65, y);
    d.lineTo(x + w * 0.35, y + h);
    d.fill();
    foco(x, y, w, h, orden);
    // Los marcos quedan por delante del fuego
    for (let i = 1; i < cruces; i++) {
      d.fillStyle = "#40484c";
      d.fillRect(x + (w * i) / cruces - 2, y, 4, h);
      foco(x + (w * i) / cruces - 2, y, 4, h, orden, 0.35);
    }
  };

  // Portón y ventanas de la nave
  const porton = { w: Math.min(150, nave.w * 0.24), h: 122 };
  const px = nave.x + nave.w * 0.56 - porton.w / 2;
  const huecos = estrecha ? 4 : 8;
  const hueco = nave.w / huecos;
  for (let i = 0; i < huecos; i++) {
    const w = hueco * 0.56;
    // La primera en arder es la segunda ventana: de ahí se extiende hacia los lados.
    ventana(nave.x + i * hueco + (hueco - w) / 2, nave.y + 22, w, 34, Math.abs(i - 1) * (0.6 / huecos), 3);
  }
  d.fillStyle = "#3d4448";
  d.fillRect(px - 7, suelo - porton.h - 7, porton.w + 14, porton.h + 7);
  for (let y = suelo - porton.h; y < suelo; y += 11) {
    d.fillStyle = "#737c80";
    d.fillRect(px, y, porton.w, 11);
    d.fillStyle = "#4b5256";
    d.fillRect(px, y + 8, porton.w, 3);
  }
  foco(px + 6, suelo - porton.h + 8, porton.w - 12, porton.h * 0.5, 0.66, 0.9);

  // Oficinas
  d.fillStyle = "#b3aea4";
  d.fillRect(bloque.x, bloque.y, bloque.w, bloque.h);
  d.fillStyle = "rgba(0,0,0,0.22)";
  d.fillRect(bloque.x + bloque.w - 10, bloque.y, 10, bloque.h);
  d.fillStyle = "#6b6a66";
  d.fillRect(bloque.x - 6, bloque.y - 9, bloque.w + 12, 13);
  const columnas = estrecha ? 2 : 4;
  const cw = bloque.w / columnas;
  for (let piso = 0; piso < 2; piso++)
    for (let i = 0; i < columnas; i++) {
      if (piso === 1 && i === 0) continue;
      ventana(bloque.x + i * cw + cw * 0.18, bloque.y + 76 + piso * 84, cw * 0.64, 48, 0.88 - i * 0.09 - (1 - piso) * 0.08);
    }
  d.fillStyle = "#2a3034";
  d.fillRect(bloque.x + cw * 0.2, suelo - 78, cw * 0.6, 78);
  foco(bloque.x + bloque.w * 0.15, bloque.y - 8, bloque.w * 0.7, 10, 0.86, 0.8);

  // Rótulo: podría ser la de quien mira.
  const letra = Math.min(40, bloque.w / 6.4);
  d.font = `800 ${letra}px ${getComputedStyle(document.body).fontFamily}`;
  d.textAlign = "center";
  d.textBaseline = "middle";
  d.fillStyle = "#23282b";
  d.fillText("TU NEGOCIO", bloque.x + bloque.w / 2, bloque.y + 40, bloque.w * 0.88);

  // Furgoneta aparcada
  const v = { x: nave.x + nave.w * (estrecha ? 0.02 : 0.74), s: estrecha ? 0.72 : 1 };
  d.save();
  d.translate(v.x, suelo + 14);
  d.scale(v.s, v.s);
  d.fillStyle = "#d9dcdb";
  d.beginPath();
  d.moveTo(0, -18);
  d.lineTo(0, -80);
  d.quadraticCurveTo(2, -88, 12, -88);
  d.lineTo(112, -88);
  d.lineTo(146, -52);
  d.lineTo(166, -44);
  d.lineTo(168, -18);
  d.fill();
  d.fillStyle = "#1b2227";
  d.beginPath();
  d.moveTo(98, -78);
  d.lineTo(111, -78);
  d.lineTo(134, -52);
  d.lineTo(98, -52);
  d.fill();
  for (const x of [34, 134]) {
    d.fillStyle = "#101314";
    d.beginPath();
    d.arc(x, -16, 16, 0, 7);
    d.fill();
    d.fillStyle = "#7d8486";
    d.beginPath();
    d.arc(x, -16, 7, 0, 7);
    d.fill();
  }
  d.restore();
  // Delante de la furgoneta no hay fuego
  f.fillStyle = "rgb(0,255,0)";
  f.fillRect(v.x, suelo - 74 * v.s, 146 * v.s, 74 * v.s);

  return { dibujo, focos };
}
