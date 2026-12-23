import Link from "next/link";
import type { ReactNode } from "react";
import { empresa } from "@/config/empresa";
import { Marca } from "./cabecera";
import { Pie } from "./contacto";

type Dato = "titular" | "nif" | "domicilio" | "email";

const nombres: Record<Dato, string> = {
  titular: "nombre del titular",
  nif: "NIF",
  domicilio: "domicilio",
  email: "correo electrónico",
};

/** Escribe un dato de la empresa, o lo marca como pendiente si falta. */
export function DatoEmpresa({ dato }: { dato: Dato }) {
  const valor = empresa[dato];
  if (!valor) return <mark className="bg-[#ffe08a] px-1">Pendiente: {nombres[dato]}</mark>;
  if (dato === "email") return <a href={`mailto:${valor}`}>{valor}</a>;
  return <>{valor}</>;
}

export function DatosTitular() {
  return (
    <ul>
      <li>Titular: <DatoEmpresa dato="titular" /></li>
      <li>Nombre comercial: {empresa.nombre}</li>
      <li>NIF: <DatoEmpresa dato="nif" /></li>
      <li>Domicilio: <DatoEmpresa dato="domicilio" /></li>
      <li>Correo electrónico: <DatoEmpresa dato="email" /></li>
      {empresa.telefono && <li>Teléfono: {empresa.telefono}</li>}
      {empresa.registroMercantil && <li>Datos registrales: {empresa.registroMercantil}</li>}
      {empresa.habilitacion && <li>Empresa de protección contra incendios, registro n.º {empresa.habilitacion}</li>}
    </ul>
  );
}

export function PaginaLegal({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <>
      <header className="bg-senal text-white">
        <div className="mx-auto flex min-h-20 max-w-7xl items-center justify-between gap-4 px-5 sm:px-10">
          <Marca />
          <Link
            href="/"
            className="flex min-h-11 items-center font-semibold underline underline-offset-4 focus-visible:outline-3 focus-visible:outline-white"
          >
            Volver al inicio
          </Link>
        </div>
      </header>
      <main className="flex-1 bg-white text-carbon">
        <article className="mx-auto max-w-[46rem] px-5 py-14 text-[1.0625rem] leading-relaxed sm:px-10 lg:py-20 [&_a]:text-senal-oscuro [&_a]:underline [&_a]:underline-offset-2 [&_h2]:mt-10 [&_h2]:mb-3 [&_h2]:text-2xl [&_h2]:font-extrabold [&_h2]:leading-tight [&_li]:mt-1.5 [&_p]:mt-3 [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:pl-5 wrap-break-word">
          <h1 className="text-balance text-[clamp(2.2rem,4.5vw,3.25rem)] font-extrabold leading-[1.05] tracking-[-0.025em]">
            {titulo}
          </h1>
          {children}
          <p className="mt-10!">Última actualización: 23 de diciembre de 2026.</p>
        </article>
      </main>
      <Pie />
    </>
  );
}
