import Link from "next/link";
import { empresa } from "@/config/empresa";
import { Marca } from "./cabecera";
import { FormularioPresupuesto } from "./formulario-presupuesto";

const pasos = [
  ["Nos escribes", "Cuéntanos qué espacio tienes y qué te preocupa."],
  ["Preparamos tu presupuesto", "A medida, con los equipos que hacen falta."],
  ["Instalamos y mantenemos", "Colocamos los equipos y seguimos cuidándolos."],
];

export function Contacto() {
  return (
    <section id="presupuesto" className="bg-carbon text-white">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 sm:px-10 lg:grid-cols-[1fr_30rem] lg:gap-20 lg:py-24">
        <div>
          <h2 className="max-w-[16ch] text-balance text-[clamp(2rem,3.6vw,3.1rem)] font-extrabold leading-[1.06] tracking-[-0.025em]">
            Pide presupuesto para tu negocio
          </h2>
          <ol className="mt-10 grid max-w-[34rem] gap-7">
            {pasos.map(([titulo, texto], i) => (
              <li key={titulo} className="grid grid-cols-[3rem_1fr] gap-5">
                <span aria-hidden="true" className="flex size-12 items-center justify-center bg-senal pt-0.5 text-xl font-extrabold">
                  {i + 1}
                </span>
                <div>
                  <h3 className="text-xl font-bold">{titulo}</h3>
                  <p className="mt-1 leading-relaxed text-white/85">{texto}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
        <FormularioPresupuesto />
      </div>
    </section>
  );
}

export function Pie() {
  return (
    <footer className="bg-senal text-white">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-8 gap-y-3 px-5 py-8 sm:px-10">
        <Marca />
        <p>Instalación y mantenimiento de equipos contra incendios</p>
        <nav aria-label="Información legal" className="flex flex-wrap gap-x-6">
          <Link href="/aviso-legal" className="flex min-h-11 items-center underline underline-offset-4">
            Aviso legal
          </Link>
          <Link href="/privacidad" className="flex min-h-11 items-center underline underline-offset-4">
            Política de privacidad
          </Link>
        </nav>
        {empresa.telefono && (
          <a href={`tel:${empresa.telefono.replace(/\s/g, "")}`} className="font-bold underline underline-offset-4">
            {empresa.telefono}
          </a>
        )}
      </div>
    </footer>
  );
}
