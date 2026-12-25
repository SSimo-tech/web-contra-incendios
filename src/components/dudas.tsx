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
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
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
    <section ref={caja} id="dudas" data-tono="blanco" className="bg-white px-5 pt-28 pb-16 sm:px-10 lg:pt-40 lg:pb-24">
      <h2 className="rotulo max-w-[8.6em] text-[min(9.4vw,2.7rem)] lg:text-[clamp(2.9rem,min(6.6vw,11vh),7.5rem)]">¿Y los inconvenientes?</h2>
      <p className="mt-7 max-w-[31rem] text-pretty text-lg leading-normal sm:text-xl sm:leading-normal">
        También los hay. Mejor que los sepas por nosotros.
      </p>
      <ul className="mt-14 lg:mt-24">
        {peros.map(([titulo, texto]) => (
          <li key={titulo} data-pero className="relative grid items-baseline gap-x-10 gap-y-2 py-7 lg:grid-cols-[1.5fr_1fr] lg:py-9">
            <span data-linea aria-hidden="true" className="absolute inset-x-0 top-0 h-0.5 origin-left bg-carbon" />
            <h3 className="text-[clamp(1.8rem,4vw,4rem)] font-extrabold leading-none tracking-[-0.04em]">{titulo}</h3>
            <p className="max-w-[30rem] text-pretty text-lg leading-snug">{texto}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
