import Link from "next/link";
import { empresa } from "@/config/empresa";
import { Marca } from "./marca";
import { FormularioPresupuesto } from "./formulario-presupuesto";

const pasos = [
  ["Nos escribes", "Cuéntanos qué espacio tienes y qué te preocupa."],
  ["Preparamos tu presupuesto", "A medida, con los equipos que hacen falta."],
  ["Instalamos y mantenemos", "Colocamos los equipos y seguimos cuidándolos."],
];

export function Contacto() {
  return (
    <section id="presupuesto" tabIndex={-1} data-tono="rojo" className="outline-none scroll-mt-0 bg-senal text-white">
      <div className="grid gap-12 px-5 pt-28 pb-16 sm:px-10 lg:grid-cols-[1fr_30rem] lg:gap-20 lg:pt-32 lg:pb-24">
        <div>
          <h2 className="rotulo max-w-[7em] text-[clamp(2.9rem,6.6vw,7.5rem)]">
            Cuéntanos qué proteger
          </h2>
          <ol className="mt-10 grid max-w-[34rem] gap-7">
            {pasos.map(([titulo, texto], i) => (
              <li key={titulo} className="grid grid-cols-[3rem_1fr] gap-5">
                <span aria-hidden="true" className="flex size-12 items-center justify-center bg-white text-xl text-senal-oscuro font-extrabold">
                  {i + 1}
                </span>
                <div>
                  <h3 className="text-xl font-bold">{titulo}</h3>
                  <p className="mt-1 leading-relaxed text-white">{texto}</p>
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
    // El margen inferior deja sitio a la etiqueta que Netlify pone en la esquina.
    <footer className="bg-carbon text-white">
      <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-3 px-5 pt-8 pb-24 sm:px-10">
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
