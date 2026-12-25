"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef } from "react";
import { crearBorde, PUNTOS } from "./fuego-borde";
import { crearHoguera } from "./hoguera";
import { PulsadorGrande } from "./pulsador-cta";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const manifiesto =
  "Le basta un enchufe. Una chispa. Una noche sin nadie. Y todo lo que has levantado en años depende de cuánto tarde alguien en darse cuenta.";

const sin = [
  ["Nadie da el aviso", "De noche o en festivo, el fuego crece a solas."],
  ["El negocio se para", "Limpiar, reparar y reponer lleva tiempo. Tus clientes no siempre esperan."],
  ["Pierdes lo que no se compra", "Archivos, encargos y años de trabajo."],
  ["Y luego, los papeles", "Si te faltaba algo obligatorio, el problema se hace más grande."],
];

const con = [
  ["Hay aviso a cualquier hora", "Los detectores vigilan también cuando no queda nadie."],
  ["Tu gente sale antes", "Las sirenas avisan a todos a la vez."],
  ["Se actúa a tiempo", "Un fuego pequeño se controla mejor que uno grande."],
  ["Tienes los equipos al día", "Instalados, revisados y listos para cuando hagan falta."],
];

function Lista({ datos }: { datos: string[][] }) {
  return (
    <ul className="grid gap-x-14 gap-y-4 sm:grid-cols-2 sm:gap-y-9">
      {datos.map(([titulo, texto]) => (
        <li key={titulo}>
          <h3 className="text-xl font-bold leading-tight tracking-tight sm:text-3xl">{titulo}</h3>
          <p className="mt-1 max-w-[27rem] text-pretty leading-snug sm:mt-2 sm:text-lg">{texto}</p>
        </li>
      ))}
    </ul>
  );
}

const azar = (n: number) => {
  const x = Math.sin(n * 127.1) * 43758.5453;
  return x - Math.floor(x);
};
const onda = (x: number) => {
  const i = Math.floor(x);
  const f = x - i;
  return azar(i) + (azar(i + 1) - azar(i)) * f * f * (3 - 2 * f);
};

const panel =
  "flex flex-col justify-center gap-8 px-5 pt-24 pb-20 sm:gap-14 sm:px-10 quema:absolute quema:inset-0";
const rotulo = "rotulo max-w-[8.6em] text-[min(9.4vw,2.7rem)] lg:text-[clamp(2.9rem,min(6.6vw,11vh),7.5rem)]";

/** Portada: el fuego ya está encendido al entrar. Al bajar, la página arde y descubre los beneficios. */
export function Portada() {
  const caja = useRef<HTMLDivElement>(null);
  const quema = useRef<HTMLElement>(null);
  const papel = useRef<HTMLDivElement>(null);
  const lienzo = useRef<HTMLCanvasElement>(null);
  const hoguera = useRef<HTMLCanvasElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // Las palabras prenden una a una y se quedan encendidas.
        gsap
          .timeline({ scrollTrigger: { trigger: "[data-manifiesto]", start: "top 78%", end: "bottom 55%", scrub: 0.4 } })
          .fromTo("[data-palabra]", { color: "#4a4644" }, {
            keyframes: { color: ["#4a4644", "#ff6a1a", "#ffd27a", "#ffffff"] },
            ease: "none",
            duration: 4,
            stagger: 1,
          });
      });

      mm.add({ quieto: "(prefers-reduced-motion: reduce)", vivo: "(prefers-reduced-motion: no-preference)" }, (contexto) => {
        const lienzo = hoguera.current!;
        const fuego = crearHoguera(lienzo);
        if (!fuego) return;
        let tiempo = 20;
        let fuerza = 0;
        let cuadro = 0;
        let antes = 0;
        let lentos = 0;
        let raton: [number, number] = [-9, -9];
        let soplo: [number, number] = [0, 0];

        const avanzar = (dt: number) => {
          tiempo += dt;
          fuerza = Math.min(1, fuerza + dt / 1.2);
          fuego.simular(dt, tiempo, fuerza, raton, soplo);
          soplo = [0, 0];
        };
        // Quien pide menos movimiento ve una foto fija del fuego.
        const foto = () => {
          fuego.ajustar();
          for (let i = 0; i < 160; i++) avanzar(1 / 60);
          fuego.pintar(tiempo, 1);
        };
        const quieto = contexto.conditions!.quieto;
        if (quieto) foto();
        else fuego.ajustar();

        const pintar = (ahora: number) => {
          const ms = ahora - antes;
          antes = ahora;
          lentos = Math.max(0, lentos + (ms > 26 && ms < 200 ? 1 : -0.5));
          if (lentos > 45) {
            fuego.aligerar();
            lentos = 0;
          }
          avanzar(Math.min(1 / 30, Math.max(0.004, ms / 1000)));
          fuego.pintar(tiempo, fuerza);
          cuadro = requestAnimationFrame(pintar);
        };
        // El ratón remueve el aire: las llamas se apartan a su paso.
        const mover = (e: PointerEvent) => {
          const { left, bottom, height } = lienzo.getBoundingClientRect();
          const nuevo: [number, number] = [(e.clientX - left) / height, (bottom - e.clientY) / height];
          if (raton[0] > -9) {
            soplo = [soplo[0] + (nuevo[0] - raton[0]) * 5, soplo[1] + (nuevo[1] - raton[1]) * 5];
            soplo = [gsap.utils.clamp(-0.6, 0.6, soplo[0]), gsap.utils.clamp(-0.6, 0.6, soplo[1])];
          }
          raton = nuevo;
        };
        // En el móvil la barra del navegador cambia el alto sin parar; solo cuenta el ancho.
        let ancho = lienzo.clientWidth;
        const medida = new ResizeObserver(() => {
          if (lienzo.clientWidth === ancho) return;
          ancho = lienzo.clientWidth;
          if (quieto) foto();
          else fuego.ajustar();
        });
        medida.observe(lienzo);
        const observador = new IntersectionObserver(([e]) => {
          cancelAnimationFrame(cuadro);
          if (!e.isIntersecting || quieto) return;
          antes = performance.now();
          cuadro = requestAnimationFrame(pintar);
        });
        observador.observe(lienzo);
        if (!quieto) addEventListener("pointermove", mover, { passive: true });
        return () => {
          observador.disconnect();
          medida.disconnect();
          removeEventListener("pointermove", mover);
          cancelAnimationFrame(cuadro);
        };
      });

      // La misma condición que la variante "quema" de globals.css.
      mm.add("(prefers-reduced-motion: no-preference) and (min-height: 560px)", () => {
        const hoja = papel.current!;
        const borde = crearBorde(lienzo.current!);
        const alturas = new Float32Array(PUNTOS);
        let destino = 0;
        let p = 0;
        let cuadro = 0;
        let antes = 0;
        let enPantalla = false;

        const pintar = (ahora: number) => {
          const dt = Math.min(0.05, (ahora - antes) / 1000);
          antes = ahora;
          p += (destino - p) * (1 - Math.exp(-dt * 8));
          if (Math.abs(destino - p) < 0.0005) p = destino;
          const arde = p > 0 && p < 1;
          for (let i = 0; i < PUNTOS; i++) {
            const x = i / (PUNTOS - 1);
            const forma = onda(x * 3.2 + p * 0.9 + 5) * 0.24 + onda(x * 11 + 30) * 0.055 + onda(x * 37 + 70) * 0.014;
            alturas[i] = -0.36 + p * 1.42 + forma;
          }
          if (arde) {
            const puntos = Array.from(alturas, (y, i) => `${((i / (PUNTOS - 1)) * 100).toFixed(2)}% ${((1 - y) * 100).toFixed(2)}%`);
            hoja.style.clipPath = `polygon(0% 0%, 100% 0%, ${puntos.reverse().join(",")})`;
          } else hoja.style.clipPath = p ? "inset(0 0 100% 0)" : "";
          borde?.pintar(alturas, ahora / 1000, arde ? 1 : 0);
          // Solo se dibuja mientras hay fuego o falta por llegar.
          cuadro = (arde || p !== destino) && enPantalla ? requestAnimationFrame(pintar) : 0;
        };
        const avisar = ({ progress, isActive }: ScrollTrigger) => {
          enPantalla = isActive;
          destino = Math.min(1, Math.max(0, (progress - 0.32) / 0.4));
          quema.current!.dataset.tono = destino > 0.8 ? "blanco" : "calma";
          if (!isActive) p = destino;
          if (!cuadro) {
            antes = performance.now();
            cuadro = requestAnimationFrame(pintar);
          }
        };
        ScrollTrigger.create({
          trigger: quema.current,
          start: "top bottom",
          end: "bottom top",
          onUpdate: avisar,
          onToggle: avisar,
          onRefresh: avisar,
        });
        return () => {
          cancelAnimationFrame(cuadro);
          hoja.style.clipPath = "";
        };
      });
    },
    { scope: caja },
  );

  return (
    <div ref={caja}>
      <section id="inicio" data-tono="negro" className="bg-carbon text-white">
        <div className="relative flex min-h-svh flex-col justify-start gap-7 overflow-hidden px-5 pt-28 pb-52 sm:px-10 lg:justify-center lg:gap-12 lg:pt-18 lg:pb-[24vh]">
          <canvas ref={hoguera} aria-hidden="true" className="pointer-events-none absolute inset-0 size-full" />
          <h1 className="rotulo relative max-w-[8.6em] text-[clamp(2.9rem,min(8.5vw,18vh),11.5rem)] lg:max-w-none">
            El fuego no espera a que abras
          </h1>
          <div className="relative flex flex-col gap-10 lg:flex-row lg:items-center lg:justify-between lg:gap-20">
          <p className="max-w-[31rem] text-pretty text-lg leading-normal sm:text-xl sm:leading-normal">
            Instalamos y mantenemos sistemas de detección de incendios para naves, locales y edificios.
          </p>
          <PulsadorGrande />
          </div>
        </div>
        <p
          data-manifiesto
          className="px-5 pt-12 pb-28 text-pretty text-[clamp(1.8rem,4.2vw,4.5rem)] font-semibold leading-[1.12] tracking-[-0.03em] sm:px-10 lg:pt-24 lg:pb-48 lg:pl-[20%]"
        >
          {manifiesto.split(" ").map((palabra, i) => (
            <span key={i}>
              <span data-palabra>{palabra}</span>{" "}
            </span>
          ))}
        </p>
      </section>

      <section ref={quema} data-tono="calma" aria-label="Con y sin protección" className="quema:h-[380svh]">
        <div className="overflow-hidden quema:sticky quema:top-0 quema:h-svh">
          <div ref={papel} className={`bg-chapa quema:z-1 ${panel}`}>
            <h2 className={rotulo}>Sin protección, llegas tarde</h2>
            <Lista datos={sin} />
          </div>
          <div className={`bg-white ${panel}`}>
            <h2 className={rotulo}>Con protección, ganas tiempo</h2>
            <Lista datos={con} />
          </div>
          <canvas ref={lienzo} aria-hidden="true" className="pointer-events-none absolute inset-0 z-2 hidden size-full quema:block" />
        </div>
      </section>
    </div>
  );
}
