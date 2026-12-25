"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef } from "react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const peros = [
  ["Cuesta dinero", "Sí. Por eso el presupuesto es a medida y solo lleva los equipos que hacen falta."],
  ["Hay que instalarlo", "Con equipos vía radio se evita buena parte del cableado."],
  ["Pide mantenimiento", "Un equipo sin revisar puede fallar. De cuidarlos nos encargamos nosotros."],
  ["Puede haber falsas alarmas", "Elegir bien cada detector, ponerlo en su sitio y revisarlo ayuda a evitarlas."],
];

export function Dudas() {
  const caja = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      // Se llega cruzando la puerta de la sección anterior: el titular sale de la oscuridad.
      mm.add("(prefers-reduced-motion: no-preference) and (min-height: 560px)", () => {
        const antesala = caja.current!.querySelector<HTMLElement>("[data-antesala]")!;
        const espera = () => antesala.offsetHeight - (antesala.firstElementChild as HTMLElement).offsetHeight;
        gsap.from("h2", {
          opacity: 0,
          filter: "blur(24px)",
          scale: 1.12,
          transformOrigin: "0% 50%",
          ease: "power1.out",
          scrollTrigger: {
            trigger: caja.current,
            start: () => `top+=${espera() * 0.55} top`,
            end: () => `top+=${espera()} top`,
            invalidateOnRefresh: true,
            scrub: 0.4,
          },
        });
      });
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.utils.toArray<HTMLElement>("[data-pero]").forEach((fila) => {
          const linea = gsap
            .timeline({ scrollTrigger: { trigger: fila, start: "top 88%", end: "top 50%", scrub: 0.4 } })
            .from(fila.querySelector("[data-linea]"), { scaleX: 0, ease: "none", duration: 1 });
          // En pantallas estrechas ensanchar la letra cambiaría los saltos de línea y movería la página.
          if (innerWidth >= 1024) linea.from(fila.querySelector("h3"), { fontStretch: "62%", ease: "power2.out", duration: 1 }, 0);
        });
      });
    },
    { scope: caja },
  );

  return (
    // Con "quema" empieza debajo de la sección anterior y se descubre por la puerta (salvado.ts).
    <section
      ref={caja}
      data-siguiente
      data-tono="calma"
      aria-labelledby="titulo-dudas"
      className="relative grid overflow-x-clip bg-carbon text-white *:col-start-1 *:row-start-1 quema:pointer-events-none quema:-mt-[260lvh] quema:bg-transparent"
    >
      {/* El menú lleva aquí: al otro lado de la puerta */}
      <span id="dudas" className="absolute top-0 quema:top-[160lvh]" />
      <div aria-hidden="true">
        <div data-paso className="sticky top-0 h-lvh bg-carbon bg-[radial-gradient(circle_at_72%_40%,#3a4045,transparent_58%)]" />
      </div>
      <div className="relative min-w-0">
      <div data-antesala className="quema:h-[calc(160lvh+100svh)]">
        <div data-paso className="px-5 pt-28 sm:px-10 lg:pt-40 quema:sticky quema:top-0 quema:h-svh quema:pt-0!">
          <div data-dentro className="flex h-full flex-col justify-center gap-7 lg:gap-10">
            <h2 id="titulo-dudas" className="rotulo max-w-[8em] text-[min(10.6vw,4.6rem)] lg:text-[clamp(3.1rem,min(8.6vw,17vh),10.5rem)]">
              ¿Y los inconvenientes?
            </h2>
            <p className="max-w-[31rem] text-pretty text-xl leading-normal sm:text-2xl sm:leading-normal">
              También los hay. Mejor que los sepas por nosotros.
            </p>
          </div>
        </div>
      </div>
      <ul className="px-5 pt-14 pb-20 sm:px-10 lg:pb-32 quema:pointer-events-auto quema:pt-0">
        {peros.map(([titulo, texto]) => (
          <li key={titulo} data-pero className="relative grid items-baseline gap-x-10 gap-y-2 py-7 lg:grid-cols-[1.5fr_1fr] lg:py-9">
            <span data-linea aria-hidden="true" className="absolute inset-x-0 top-0 h-0.5 origin-left bg-white/70" />
            <h3 className="text-[clamp(1.8rem,4vw,4rem)] font-extrabold leading-none tracking-[-0.04em]">{titulo}</h3>
            <p className="max-w-[30rem] text-pretty text-lg leading-snug">{texto}</p>
          </li>
        ))}
      </ul>
      </div>
    </section>
  );
}
