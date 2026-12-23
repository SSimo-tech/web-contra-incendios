import { empresa } from "@/config/empresa";
import { FondoNave } from "./fondo-nave";
import { FormularioPresupuesto } from "./formulario-presupuesto";

export function HeroIndustrial() {
  return (
    <div className="flex flex-1 flex-col lg:min-h-svh">
      <header className="bg-white text-carbon">
        <div className="mx-auto flex min-h-20 max-w-7xl items-center justify-between gap-4 px-5 sm:px-10">
          <p className="flex items-center gap-2.5 text-xl font-black tracking-tight sm:text-2xl">
            <svg viewBox="0 0 24 32" className="h-9 w-auto shrink-0" aria-hidden="true">
              <path
                d="M13 0c1 6 9 10 9 20a10 10 0 0 1-20 1c0-5 3-7 4-11 2 1 3 3 3 5 3-4 5-9 4-15Z"
                className="fill-fuego"
              />
              <path d="M12 17c1 3 4 4 4 8a4 4 0 0 1-8 0c0-3 3-4 4-8Z" fill="#fff" />
            </svg>
            <span className="pt-1">{empresa.nombre}</span>
          </p>
          <div className="flex items-center gap-6">
            {empresa.telefono && (
              <a
                href={`tel:${empresa.telefono.replace(/\s/g, "")}`}
                className="hidden min-h-11 items-center whitespace-nowrap font-bold underline-offset-4 hover:underline focus-visible:outline-3 focus-visible:outline-carbon sm:flex"
              >
                {empresa.telefono}
              </a>
            )}
            <a
              href="#presupuesto"
              className="flex min-h-11 items-center whitespace-nowrap bg-fuego px-5 pt-0.5 font-bold transition-colors hover:bg-carbon hover:text-white focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-carbon"
            >
              Contactar
            </a>
          </div>
        </div>
      </header>

      <section className="relative isolate flex flex-1 items-center overflow-hidden bg-carbon text-white">
        <FondoNave />
        <div className="mx-auto grid w-full max-w-7xl gap-10 px-5 py-12 sm:px-10 lg:grid-cols-[1fr_26rem] lg:items-center lg:gap-14 lg:py-8 xl:grid-cols-[1fr_28rem]">
          <div>
            <h1 className="text-balance text-[clamp(2.1rem,4.3vw,3.9rem)] font-extrabold uppercase leading-[1.04] tracking-[-0.025em]">
              Protección contra incendios para naves, locales y edificios
            </h1>
            <p className="mt-6 max-w-[36rem] text-pretty text-lg leading-relaxed sm:text-xl sm:leading-relaxed">
              Instalamos y mantenemos{" "}
              <strong>extintores, mangueras, detectores y alarmas</strong> para
              empresas, comercios y comunidades.
            </p>
            <p className="mt-4 max-w-[36rem] text-pretty text-lg leading-relaxed sm:text-xl sm:leading-relaxed">
              Cuéntanos cómo es tu espacio y te preparamos un presupuesto a
              medida.
            </p>
          </div>
          <FormularioPresupuesto />
        </div>
      </section>
    </div>
  );
}
