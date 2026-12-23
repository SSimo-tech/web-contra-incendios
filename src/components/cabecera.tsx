import { empresa } from "@/config/empresa";

export function Marca() {
  return (
    <p className="flex items-center gap-2.5 text-xl font-black tracking-tight sm:text-2xl">
      <svg viewBox="0 0 24 32" className="h-9 w-auto shrink-0" aria-hidden="true">
        <path
          d="M13 0c1 6 9 10 9 20a10 10 0 0 1-20 1c0-5 3-7 4-11 2 1 3 3 3 5 3-4 5-9 4-15Z"
          fill="currentColor"
        />
        <path d="M12 17c1 3 4 4 4 8a4 4 0 0 1-8 0c0-3 3-4 4-8Z" className="fill-senal" />
      </svg>
      <span className="pt-1">{empresa.nombre}</span>
    </p>
  );
}

const enlace =
  "min-h-11 items-center whitespace-nowrap font-semibold underline-offset-4 hover:underline focus-visible:outline-3 focus-visible:outline-white";

export function Cabecera() {
  return (
    <header className="relative z-10 mx-auto flex min-h-20 w-full max-w-7xl items-center justify-between gap-4 px-5 sm:px-10">
      <Marca />
      <nav aria-label="Principal" className="flex items-center gap-7">
        <a href="#servicios" className={`hidden md:flex ${enlace}`}>
          Servicios
        </a>
        {empresa.telefono && (
          <a href={`tel:${empresa.telefono.replace(/\s/g, "")}`} className={`hidden sm:flex ${enlace}`}>
            {empresa.telefono}
          </a>
        )}
        <a
          href="#presupuesto"
          className="flex min-h-11 items-center whitespace-nowrap border-2 border-white px-5 pt-0.5 font-bold transition-colors hover:bg-white hover:text-senal-oscuro focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          Contactar
        </a>
      </nav>
    </header>
  );
}
