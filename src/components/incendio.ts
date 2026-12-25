import { dibujarEmpresa } from "./empresa-dibujada";
import { crearHoguera } from "./hoguera";

/** Anima el incendio de la empresa. "fase" va de 0 (prende la primera ventana) a 1 (arde entera). */
export function encenderEmpresa(lienzo: HTMLCanvasElement, quieto: boolean) {
  let fuego: ReturnType<typeof crearHoguera> = null;
  let creado = false;
  let lista = false;
  let visible = false;
  let tapada = false;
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

  const arrancar = () => {
    cancelAnimationFrame(cuadro);
    if (!visible || tapada || !lista || quieto) return;
    antes = performance.now();
    cuadro = requestAnimationFrame(pintar);
  };
  // La tarjeta gráfica compila por su cuenta y aquí solo se mira si ha acabado: así la página no se para.
  const esperar = () => {
    if (!fuego!.compilada()) {
      espera = window.setTimeout(esperar, 80);
      return;
    }
    if (!fuego!.vale()) return;
    preparar();
    lista = true;
    arrancar();
  };
  const crear = () => {
    if (creado) return;
    creado = true;
    fuego = crearHoguera(lienzo, dibujarEmpresa);
    if (fuego) esperar();
  };

  // Empieza con la página ya cargada, o antes si alguien baja muy deprisa.
  let espera = window.setTimeout(crear, 1800);
  const observador = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible) crear();
    arrancar();
  });
  observador.observe(lienzo);
  const medida = new ResizeObserver(() => {
    if (lista && lienzo.clientWidth !== ancho) preparar();
  });
  medida.observe(lienzo);

  return {
    /** Tapada: la hoja ya ha ardido y no hace falta dibujar. */
    poner(nueva: number, tapa = false) {
      fase = nueva;
      if (tapa === tapada) return;
      tapada = tapa;
      arrancar();
    },
    soltar() {
      clearTimeout(espera);
      cancelAnimationFrame(cuadro);
      observador.disconnect();
      medida.disconnect();
    },
  };
}
