"use client";

import { useEffect } from "react";
import { empresa } from "@/config/empresa";
import { Ancla } from "./ancla";
import { Marca } from "./marca";
import { PulsadorMenu } from "./pulsador-cta";
import { actualizarTono } from "./tono";

const enlace =
  "min-h-11 items-center whitespace-nowrap font-semibold underline-offset-4 hover:underline focus-visible:outline-3 focus-visible:outline-current";

export function Cabecera() {
  useEffect(() => {
    actualizarTono();
    addEventListener("scroll", actualizarTono, { passive: true });
    return () => {
      removeEventListener("scroll", actualizarTono);
      delete document.documentElement.dataset.tono;
    };
  }, []);

  return (
    <header className="cabecera fixed inset-x-0 top-0 z-20 grid h-18 grid-cols-[1fr_auto_1fr] items-center gap-4 px-5 sm:px-10">
      <nav aria-label="Principal" className="flex items-center gap-7">
        <Ancla href="#servicios" className={`hidden md:flex ${enlace}`}>
          Equipos
        </Ancla>
        <Ancla href="#plano" className={`hidden md:flex ${enlace}`}>
          Tu espacio
        </Ancla>
        <Ancla href="#dudas" className={`hidden lg:flex ${enlace}`}>
          Dudas
        </Ancla>
        {empresa.telefono && (
          <a href={`tel:${empresa.telefono.replace(/\s/g, "")}`} className={`hidden xl:flex ${enlace}`}>
            {empresa.telefono}
          </a>
        )}
      </nav>
      <Ancla href="#inicio" className="focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-current">
        <Marca />
      </Ancla>
      <div className="justify-self-end">
        <PulsadorMenu />
      </div>
    </header>
  );
}
