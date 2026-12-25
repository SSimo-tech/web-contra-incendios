"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { MouseEvent } from "react";

/** Pulsador de alarma dibujado. Al pasar por encima, las flechas empujan y la tecla se hunde. */
function Pulsador({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 100 100" className={`shrink-0 ${className}`} aria-hidden="true">
      <rect width="100" height="100" rx="13" className="fill-senal" />
      <rect x="1.5" y="1.5" width="97" height="97" rx="11.5" fill="none" stroke="#fff" strokeOpacity="0.75" strokeWidth="3" />
      <rect x="16" y="16" width="68" height="68" rx="5" className="fill-carbon" />
      <g className="origin-center transition-transform duration-200 group-hover:scale-94 group-active:scale-88">
        <rect x="20" y="20" width="60" height="60" rx="2" fill="#fff" />
        <circle cx="50" cy="50" r="8" className="fill-carbon" />
        <path d="M23 47h8v-6l9 9-9 9v-6h-8z" className="fill-carbon transition-transform duration-200 group-hover:translate-x-0.5" />
        <path d="M77 47h-8v-6l-9 9 9 9v-6h8z" className="fill-carbon transition-transform duration-200 group-hover:-translate-x-0.5" />
      </g>
    </svg>
  );
}

function usePulsar() {
  const router = useRouter();
  return async (e: MouseEvent<HTMLAnchorElement>) => {
    const destino = document.getElementById("presupuesto");
    if (!destino || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    if (document.querySelector("[data-inundacion]")) return;
    const ir = () => {
      router.push("#presupuesto", { scroll: false });
      destino.scrollIntoView();
      destino.focus({ preventScroll: true });
    };
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return ir();

    // El rojo sale del pulsador, llena la pantalla y se funde con la sección del formulario.
    const { left, top, width, height } = (e.currentTarget.querySelector("svg") ?? e.currentTarget).getBoundingClientRect();
    const centro = `${left + width / 2}px ${top + height / 2}px`;
    const capa = document.createElement("div");
    capa.dataset.inundacion = "";
    capa.className = "pointer-events-none fixed inset-0 z-30 bg-senal";
    document.body.append(capa);
    try {
      await capa.animate([{ clipPath: `circle(0px at ${centro})` }, { clipPath: `circle(150vmax at ${centro})` }], {
        duration: 750,
        easing: "cubic-bezier(0.7, 0, 0.3, 1)",
        fill: "forwards",
      }).finished;
      ir();
      await capa.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 350, delay: 80, fill: "both" }).finished;
    } finally {
      capa.remove();
    }
  };
}

export function PulsadorGrande() {
  return (
    <Link
      href="#presupuesto"
      onClick={usePulsar()}
      className="group inline-flex items-center gap-7 focus-visible:outline-3 focus-visible:outline-offset-8 focus-visible:outline-white sm:gap-10"
    >
      <span className="relative">
        <span aria-hidden="true" className="onda-cta" />
        <span aria-hidden="true" className="onda-cta [animation-delay:1.2s]" />
        <Pulsador className="relative size-24 sm:size-32" />
      </span>
      <span>
        <span className="block max-w-[9em] text-balance text-2xl font-extrabold leading-[1.02] tracking-[-0.03em] [font-stretch:112%] sm:text-4xl">
          Pulsa tú antes que el fuego
        </span>
        <span className="mt-2 block text-lg font-semibold underline decoration-2 underline-offset-6 group-hover:decoration-4 sm:text-xl">
          Pedir presupuesto
        </span>
      </span>
    </Link>
  );
}

export function PulsadorMenu() {
  return (
    <Link
      href="#presupuesto"
      onClick={usePulsar()}
      className="group flex min-h-11 items-center gap-3 whitespace-nowrap font-bold focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-current"
    >
      <span className="sr-only underline-offset-4 group-hover:underline sm:not-sr-only">Pedir presupuesto</span>
      <Pulsador className="size-11" />
    </Link>
  );
}
