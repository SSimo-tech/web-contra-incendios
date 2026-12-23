import { empresa } from "@/config/empresa";
import { PlanoEvacuacion } from "./plano-evacuacion";

const espacios = [
  { etiqueta: "Local", mensaje: "un local" },
  { etiqueta: "Oficina", mensaje: "una oficina" },
  { etiqueta: "Nave", mensaje: "una nave" },
  { etiqueta: "Comunidad", mensaje: "una comunidad de vecinos" },
];

export function Hero() {
  return (
    <section className="grid flex-1 bg-senal lg:min-h-svh lg:grid-cols-[1.1fr_1fr]">
      <div className="flex flex-col px-5 pb-12 pt-6 sm:px-10 lg:px-14 lg:pb-14 lg:pt-8">
        <header className="flex min-h-11 items-center justify-between gap-4">
          <p className="text-xl font-extrabold tracking-tight">
            {empresa.nombre}
          </p>
          {empresa.telefono && (
            <a
              href={`tel:${empresa.telefono.replace(/\s/g, "")}`}
              className="flex min-h-11 items-center whitespace-nowrap font-bold underline decoration-2 underline-offset-4 hover:decoration-4 focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-white"
            >
              Llamar al {empresa.telefono}
            </a>
          )}
        </header>

        <div className="my-auto max-w-2xl pt-10 lg:py-10">
          <h1 className="text-balance text-[clamp(2.6rem,5.4vw,5rem)] font-black leading-[0.98] tracking-[-0.03em]">
            Que un incendio no cierre tu negocio
          </h1>
          <p className="mt-6 max-w-[34rem] text-pretty text-lg leading-relaxed sm:text-xl sm:leading-relaxed">
            Instalamos y mantenemos extintores, mangueras, detectores y alarmas.
            Cuéntanos qué espacio tienes y te preparamos un presupuesto.
          </p>

          <form
            action={`https://wa.me/${empresa.whatsapp}`}
            method="get"
            target="_blank"
            rel="noopener"
            className="mt-9"
          >
            <fieldset>
              <legend className="text-lg font-bold">
                ¿Qué quieres proteger?
              </legend>
              <div className="mt-3 grid max-w-[34rem] grid-cols-2 gap-2 sm:grid-cols-4">
                {espacios.map(({ etiqueta, mensaje }, i) => (
                  <label
                    key={etiqueta}
                    className="flex min-h-12 cursor-pointer items-center justify-center rounded-md border-2 border-white/60 px-3 pt-0.5 font-bold transition-colors hover:border-white has-checked:border-white has-checked:bg-senal-oscuro has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-white"
                  >
                    <input
                      type="radio"
                      name="text"
                      value={`Hola, quiero un presupuesto de protección contra incendios para ${mensaje}.`}
                      defaultChecked={i === 0}
                      className="sr-only"
                    />
                    {etiqueta}
                  </label>
                ))}
              </div>
            </fieldset>

            <button
              type="submit"
              className="mt-5 min-h-14 w-full max-w-[34rem] cursor-pointer rounded-md bg-white px-7 pt-0.5 text-lg font-extrabold text-senal-oscuro transition-colors hover:bg-tinta hover:text-white focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-white sm:w-auto"
            >
              Pedir presupuesto por WhatsApp
            </button>
          </form>
        </div>
      </div>

      <PlanoEvacuacion />
    </section>
  );
}
