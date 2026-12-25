import { dibujarEmpresa } from "./empresa-dibujada";
import { crearHoguera } from "./hoguera";

/** Anima el incendio de la empresa. "fase" va de 0 (prende la primera ventana) a 1 (arde entera). */
export function encenderEmpresa(lienzo: HTMLCanvasElement, quieto: boolean) {
  let fuego: ReturnType<typeof crearHoguera> = null;
  let creado = false;
  let fase = quieto ? 1 : 0;
  let tiempo = 40;
  let cuadro = 0;
  let antes = 0;
  let lentos = 0;
  let ancho = 0;

  const avanzar = (dt: number) => {
    tiempo += dt;
    fuego!.simular(dt, tiempo, { fuerza: 1, raton: [-9, -9], soplo: [0, 0], apaga: -1, chorro: 0, humo: 0, fase });
  };
  const preparar = () => {
    if (!creado) {
      creado = true;
      fuego = crearHoguera(lienzo, dibujarEmpresa);
    }
    if (!fuego) return;
    ancho = lienzo.clientWidth;
    fuego.ajustar();
    // Quien pide menos movimiento ve una foto fija.
    for (let i = 0; i < (quieto ? 200 : 1); i++) avanzar(1 / 60);
    fuego.pintar(tiempo, 1, fase);
  };
  const pintar = (ahora: number) => {
    const ms = ahora - antes;
    antes = ahora;
    lentos = Math.max(0, lentos + (ms > 26 && ms < 200 ? 1 : -0.5));
    if (lentos > 45) {
      fuego!.aligerar();
      lentos = 0;
    }
    avanzar(Math.min(1 / 30, Math.max(0.004, ms / 1000)));
    fuego!.pintar(tiempo, 1, fase);
    cuadro = requestAnimationFrame(pintar);
  };

  // Se prepara con la página ya cargada, o antes si alguien baja muy deprisa.
  const adelanto = window.setTimeout(() => creado || preparar(), 4500);
  const observador = new IntersectionObserver(([e]) => {
    cancelAnimationFrame(cuadro);
    if (!e.isIntersecting) return;
    if (!creado) preparar();
    if (!fuego || quieto) return;
    antes = performance.now();
    cuadro = requestAnimationFrame(pintar);
  });
  observador.observe(lienzo);
  const medida = new ResizeObserver(() => {
    if (creado && lienzo.clientWidth !== ancho) preparar();
  });
  medida.observe(lienzo);

  return {
    poner(nueva: number) {
      fase = nueva;
    },
    soltar() {
      clearTimeout(adelanto);
      cancelAnimationFrame(cuadro);
      observador.disconnect();
      medida.disconnect();
    },
  };
}
