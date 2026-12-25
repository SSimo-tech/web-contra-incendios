"use client";

import Link from "next/link";
import { useEffect } from "react";
import { empresa } from "@/config/empresa";
import { Marca } from "./marca";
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
    <header className="cabecera fixed inset-x-0 top-0 z-20 flex h-18 items-center justify-between gap-4 px-5 sm:px-10">
      <Link href="#inicio" className="focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-current">
        <Marca />
      </Link>
      <nav aria-label="Principal" className="flex items-center gap-8">
        <Link href="#servicios" className={`hidden md:flex ${enlace}`}>
          Equipos
        </Link>
        <Link href="#por-que" className={`hidden md:flex ${enlace}`}>
          Por qué
        </Link>
        <Link href="#plano" className={`hidden md:flex ${enlace}`}>
          Tu espacio
        </Link>
        {empresa.telefono && (
          <a href={`tel:${empresa.telefono.replace(/\s/g, "")}`} className={`hidden sm:flex ${enlace}`}>
            {empresa.telefono}
          </a>
        )}
        <Link
          href="#presupuesto"
          className="flex min-h-11 items-center whitespace-nowrap bg-(--boton) px-5 font-bold text-(--boton-letra) transition-colors hover:bg-carbon hover:text-white focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-current"
        >
          <span className="sm:hidden">Presupuesto</span>
          <span className="hidden sm:inline">Pedir presupuesto</span>
        </Link>
      </nav>
    </header>
  );
}
