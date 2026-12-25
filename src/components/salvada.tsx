"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef, useState, type ComponentType, type ReactNode } from "react";
import { abrirPaso, acto, CRUZA, paso, soltarPaso } from "./salvado";
import { SinFallo } from "./sin-fallo";
import { crearSirena } from "./sonido-alarma";
import { actualizarTono } from "./tono";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const cargarMaqueta = () => import("./3d/maqueta");

/** Pantallas de scroll que tarda en arder la hoja de "Sin protección". Después empieza esta escena. */
const EMPIEZA = 3.9;

const horas: [desde: number, hora: string, nota: string][] = [
  [0, "03:00", "Empieza a salir humo"],
  [2.7, "03:01", "Salta el aviso"],
  [4.6, "03:02", "Todos salen"],
  [6.9, "03:04", "Fuego apagado"],
];

/** "Con protección": la misma empresa, pero el aviso llega a tiempo. Al final se sale por la puerta, hacia la derecha. */
export function Salvada({ className, children }: { className: string; children: ReactNode }) {
  const panel = useRef<HTMLDivElement>(null);
  const alarma = useRef({ suena: false, sirena: null as ReturnType<typeof crearSirena> | null, quiere: false });
  // Se guarda el componente ya cargado: con lazy, React lo dejaba para el final si se bajaba sin parar.
  const [Maqueta, setMaqueta] = useState<ComponentType<{ alListo: () => void }> | null>(null);
  const [lista, setLista] = useState(false);
  const [sonido, setSonido] = useState(false);

  const oir = () => {
    const a = alarma.current;
    a.quiere = !a.quiere;
    if (a.quiere) a.sirena ??= crearSirena();
    a.sirena?.sonar(a.quiere && a.suena);
    setSonido(a.quiere);
  };
  useEffect(() => {
    const a = alarma.current;
    const callar = () => a.sirena?.sonar(!document.hidden && a.quiere && a.suena);
    document.addEventListener("visibilitychange", callar);
    return () => {
      document.removeEventListener("visibilitychange", callar);
      a.sirena?.cerrar();
      a.sirena = null;
    };
  }, []);

  useGSAP(
    () => {
      // La misma condición que la variante "quema" de globals.css.
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference) and (min-height: 560px)", () => {
        const caja = panel.current!;
        const seccion = caja.closest("section")!;
        const siguiente = document.querySelector<HTMLElement>("[data-siguiente]")!;
        const reloj = caja.querySelector<HTMLElement>("[data-hora]")!;
        const nota = caja.querySelector<HTMLElement>("[data-nota]")!;
        const filas = gsap.utils.toArray<HTMLElement>("li", caja);
        const inicial = { ...acto };
        // En vertical no cabe la nave entera: la cámara se acerca y sigue la acción.
        const alta = () => innerWidth < innerHeight;
        const plano = (x: number, y: number, ancho: number, xAlta: number, anchoAlta: number) => ({
          x: () => (alta() ? xAlta : x),
          y,
          ancho: () => (alta() ? anchoAlta : ancho),
          ease: "sine.inOut",
        });

        // Se prepara durante la portada: al llegar bajando, compilarla daría tirones.
        const descarga = window.setTimeout(() => void cargarMaqueta().then((m) => setMaqueta(() => m.default), () => {}), 1200);

        const contar = (t: number, activa: boolean) => {
          const [, hora, texto] = horas.findLast(([desde]) => t >= desde)!;
          if (reloj.textContent !== hora) reloj.textContent = hora;
          if (nota.textContent !== texto) nota.textContent = texto;
          [2.7, 4.5, 6.2, 8.3].forEach((desde, i, { length }) => {
            const entra = gsap.utils.clamp(0, 1, (t - desde + 0.5) * 2);
            const sigue = i < length - 1 ? [4.5, 6.2, 8.3][i] : 99;
            const sale = gsap.utils.clamp(0, 1, (t - sigue + 0.9) * 3);
            filas[i].style.opacity = String(innerWidth < 640 ? entra * (1 - sale) : 0.22 + 0.78 * entra);
          });
          const a = alarma.current;
          const suena = activa && t > 3.7 && t < 7.4;
          if (suena !== a.suena) {
            a.suena = suena;
            a.sirena?.sonar(suena && a.quiere);
          }
        };

        const historia = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: seccion,
            start: () => `top+=${EMPIEZA * innerHeight} top`,
            endTrigger: siguiente,
            end: "top top",
            scrub: 0.5,
            invalidateOnRefresh: true,
            onToggle: ({ isActive }) => contar(historia.time(), isActive),
            onRefresh: ({ progress, isActive }) => contar(progress * historia.duration(), isActive),
          },
          onUpdate: () => contar(historia.time(), Boolean(historia.scrollTrigger?.isActive)),
        });
        historia
          // Un enchufe echa humo sobre el banco de trabajo.
          .fromTo(acto, { x: () => (alta() ? 0.6 : 0), y: 1.7, ancho: () => (alta() ? 6.4 : 15.5) }, { ...plano(0.4, 1.9, 10.4, 0.5, 4.2), duration: 1.8 }, 0.2)
          .fromTo(acto, { humo: 0 }, { humo: 1, duration: 2 }, 0.3)
          .fromTo(acto, { fuego: 0 }, { fuego: 1, duration: 2.6 }, 1.2)
          // El detector lo nota y el aviso corre por el cable hasta la central.
          .fromTo(acto, { detecta: 0 }, { detecta: 1, duration: 0.1 }, 2.6)
          .fromTo(acto, { senal: 0 }, { senal: 1, duration: 1 }, 2.75)
          .to(acto, { ...plano(1.5, 1.95, 9.8, 2.2, 3.9), duration: 1.2 }, 2.7)
          .fromTo(acto, { alarma: 0 }, { alarma: 1, duration: 0.25 }, 3.7)
          .fromTo("[data-rojo]", { opacity: 0 }, { opacity: 1, duration: 0.25 }, 3.7)
          .to("[data-rojo]", { opacity: 0, duration: 0.3 }, 7.4)
          // Suenan las sirenas y la gente sale.
          .to(acto, { ...plano(0.2, 1.7, 14.6, 2.6, 6.4), duration: 1 }, 4.2)
          .fromTo(acto, { sale: 0 }, { sale: 1, duration: 2.1 }, 4.3)
          // Alguien coge el extintor y lo apaga cuando aún es pequeño.
          .fromTo(acto, { acude: 0 }, { acude: 1, duration: 1.7 }, 4.4)
          .to(acto, { ...plano(1, 1.9, 9.8, 1.1, 4.4), duration: 1 }, 5.6)
          .fromTo(acto, { chorro: 0 }, { keyframes: { chorro: [0, 1, 1, 0] }, duration: 1.7 }, 6)
          .to(acto, { fuego: 0, duration: 0.9 }, 6.2)
          .to(acto, { humo: 0, duration: 1.4 }, 6.3)
          .to(acto, { alarma: 0, duration: 0.3 }, 7.4)
          .to(acto, { senal: 0, detecta: 0, duration: 0.3 }, 7.5)
          .to(acto, { ...plano(0, 1.7, 15.5, 2.4, 6.4), duration: 1.5 }, 7.6)
          .to({}, { duration: 0.1 }, 9.4);

        // Hacia la derecha: los textos se quedan atrás y la cámara cruza la puerta de salida.
        const salida = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: siguiente,
            start: "top top",
            end: () => `+=${siguiente.querySelector<HTMLElement>("[data-antesala]")!.offsetHeight - siguiente.querySelector<HTMLElement>("[data-antesala] > *")!.offsetHeight}`,
            scrub: 0.25,
            invalidateOnRefresh: true,
          },
          onUpdate: () => {
            abrirPaso(null);
            seccion.dataset.tono = paso.q > CRUZA ? "calma" : "blanco";
            actualizarTono();
          },
        });
        salida
          .fromTo(paso, { q: 0 }, { q: 1, duration: 1 }, 0)
          .fromTo("[data-titulo]", { x: 0 }, { x: () => -innerWidth * 1.15, duration: 0.62, ease: "power1.in" }, 0)
          .fromTo("[data-reloj]", { x: 0 }, { x: () => -innerWidth * 1.3, duration: 0.6, ease: "power1.in" }, 0.05)
          .fromTo(filas, { x: 0 }, { x: () => -innerWidth * 1.25, duration: 0.5, stagger: 0.035, ease: "power1.in" }, 0.02)
          // El velo se retira hacia arriba. Su capa ya está creada (will-change): hacerla aquí daba un tirón en el móvil.
          .fromTo("[data-velo]", { yPercent: 0 }, { yPercent: -75, duration: 0.3, ease: "power1.inOut" }, 0.28)
          .fromTo("[data-oir]", { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.1 }, 0);
        abrirPaso(null);

        return () => {
          Object.assign(acto, inicial);
          soltarPaso();
          reloj.textContent = "03:00";
          nota.textContent = "Salta el aviso";
          filas.forEach((fila) => (fila.style.opacity = ""));
          alarma.current.suena = false;
          alarma.current.sirena?.sonar(false);
          clearTimeout(descarga);
          setMaqueta(null);
          setLista(false);
        };
      });
    },
    { scope: panel },
  );

  return (
    <div ref={panel} className={className}>
      {/* Resplandor de la alarma sobre el papel, con el mismo pulso lento que las sirenas */}
      <div data-rojo aria-hidden="true" className="absolute inset-0 hidden opacity-0 quema:block">
        <div className="resplandor-alarma size-full" />
      </div>
      <div aria-hidden="true" className={`pointer-events-none absolute inset-0 hidden transition-opacity duration-700 quema:block ${lista ? "" : "opacity-0"}`}>
        {Maqueta && (
          <SinFallo alFallar={() => setLista(false)}>
            <Maqueta alListo={() => setLista(true)} />
          </SinFallo>
        )}
      </div>
      {children}
      <button
        type="button"
        data-oir
        aria-pressed={sonido}
        onClick={oir}
        className="absolute bottom-6 left-5 hidden min-h-12 cursor-pointer items-center gap-3 border-2 border-carbon bg-white px-4 text-base font-bold transition-colors hover:bg-carbon hover:text-white focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-senal sm:left-10 quema:flex"
      >
        <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
          <path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" fill="currentColor" strokeLinejoin="round" />
          {sonido ? <path d="M15.5 9a4.2 4.2 0 0 1 0 6M18.3 6.2a8.2 8.2 0 0 1 0 11.6" strokeLinecap="round" /> : <path d="m16 9.5 5 5m0-5-5 5" strokeLinecap="round" />}
        </svg>
        {sonido ? "Silenciar la alarma" : "Oír la alarma"}
      </button>
    </div>
  );
}
