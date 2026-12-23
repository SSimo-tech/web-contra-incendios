import { Cabecera } from "./cabecera";
import { Imagen3D } from "./imagen-3d";

export function Hero3D() {
  return (
    <div className="flex flex-col overflow-hidden bg-senal text-white lg:min-h-svh">
      <Cabecera />
      <section className="mx-auto grid w-full max-w-7xl flex-1 items-center gap-x-6 px-5 pb-8 pt-8 sm:px-10 lg:grid-cols-[1fr_1.08fr] lg:py-4">
        <div>
          <h1 className="text-balance text-[clamp(2.4rem,4.6vw,4.1rem)] font-extrabold leading-[1.03] tracking-[-0.03em]">
            Protección contra incendios para naves, locales y edificios
          </h1>
          <p className="mt-6 max-w-[34rem] text-pretty text-lg leading-relaxed sm:text-xl sm:leading-relaxed">
            Instalamos sistemas de detección vía radio Ajax: detectores,
            pulsadores, sirenas y central, comunicados sin cables entre ellos.
          </p>
          <div className="mt-8 flex flex-wrap gap-x-7 gap-y-3">
            <a
              href="#presupuesto"
              className="flex min-h-14 items-center bg-white px-7 pt-0.5 text-lg font-extrabold text-senal-oscuro transition-colors hover:bg-carbon hover:text-white focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-white"
            >
              Pedir presupuesto
            </a>
            <a
              href="#servicios"
              className="flex min-h-14 items-center pt-0.5 text-lg font-bold underline decoration-2 underline-offset-6 hover:decoration-4 focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-white"
            >
              Ver servicios
            </a>
          </div>
        </div>
        <div className="mx-auto w-full max-w-[34rem] lg:max-w-[min(100%,calc(100svh-6rem))]">
          <Imagen3D />
        </div>
      </section>
    </div>
  );
}
