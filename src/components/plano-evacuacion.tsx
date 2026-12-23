import type { ReactNode } from "react";

// Símbolos de 24x24, compartidos por el plano y la leyenda.
const simbolos = {
  extintor: (
    <>
      <rect width="24" height="24" rx="2" className="fill-senal" />
      <rect x="8" y="9" width="8" height="12" rx="2" fill="#fff" />
      <path d="M12 9V5M8 5h7M8 5L5 9" stroke="#fff" strokeWidth="2" fill="none" />
    </>
  ),
  manguera: (
    <>
      <rect width="24" height="24" rx="2" className="fill-senal" />
      <circle cx="11" cy="11" r="6.5" stroke="#fff" strokeWidth="2" fill="none" />
      <circle cx="11" cy="11" r="2" fill="#fff" />
      <path d="M17.5 11V20" stroke="#fff" strokeWidth="2" />
    </>
  ),
  pulsador: (
    <>
      <rect width="24" height="24" rx="2" className="fill-senal" />
      <circle cx="12" cy="12" r="5" fill="#fff" />
    </>
  ),
  detector: (
    <>
      <circle cx="12" cy="12" r="10" fill="#fff" className="stroke-senal" strokeWidth="2.5" />
      <circle cx="12" cy="12" r="4" className="fill-senal" />
    </>
  ),
  salida: (
    <>
      <rect width="24" height="24" rx="2" className="fill-salida" />
      <path d="M5 12h13M12 6l6 6-6 6" stroke="#fff" strokeWidth="2.5" fill="none" />
    </>
  ),
} satisfies Record<string, ReactNode>;

type Simbolo = keyof typeof simbolos;

const equipos: [Simbolo, number, number][] = [
  ["extintor", 184, 246],
  ["extintor", 352, 290],
  ["manguera", 236, 290],
  ["pulsador", 58, 246],
  ["pulsador", 518, 290],
  ["detector", 66, 66],
  ["detector", 246, 66],
  ["detector", 510, 66],
  ["detector", 66, 470],
  ["detector", 510, 470],
];

const rutas = [
  "M130 150V280H14",
  "M170 420V280H14",
  "M310 150V280H586",
  "M480 150V280H586",
  "M430 420V280H586",
];

const leyenda: [Simbolo, string][] = [
  ["extintor", "Extintor"],
  ["manguera", "Manguera"],
  ["detector", "Detector de humo"],
  ["pulsador", "Pulsador de alarma"],
  ["salida", "Salida"],
];

export function PlanoEvacuacion() {
  return (
    <figure className="flex flex-col justify-center gap-7 bg-plano px-5 py-10 text-tinta sm:px-10 lg:px-12">
      <svg
        viewBox="0 30 600 500"
        role="img"
        aria-label="Plano de ejemplo de un negocio con extintores, manguera, detectores, pulsadores y rutas hacia dos salidas"
        className="mx-auto w-full max-w-[42rem]"
      >
        <rect x="40" y="40" width="520" height="480" fill="#fff" />

        {/* Mobiliario */}
        <g fill="none" stroke="#b9c2be" strokeWidth="2">
          <path d="M60 110h40v90H60zM160 60h40v60h-40z" />
          <path d="M250 110h30v80h-30zM345 60h38v120h-38z" />
          <path d="M420 60h60v34h-60zM515 120h28v90h-28z" />
          <path d="M60 370h70v26H60zM60 416h70v26H60zM215 370h66v26h-66zM215 416h66v26h-66zM215 462h66v26h-66z" />
          <path d="M320 350h26v140h-26zM366 350h26v140h-26zM476 350h26v100h-26z" />
        </g>

        {/* Hojas de las puertas */}
        <path
          d="M110 240V200A40 40 0 0 1 150 240M290 240V200A40 40 0 0 1 330 240M460 240V200A40 40 0 0 1 500 240M150 320V360A40 40 0 0 0 190 320M410 320V360A40 40 0 0 0 450 320"
          fill="none"
          stroke="#7d8984"
          strokeWidth="2"
        />

        {/* Muros */}
        <path
          d="M40 252V40H560V252M560 308V520H40V308M40 240H110M150 240H290M330 240H460M500 240H560M40 320H150M190 320H410M450 320H560M220 40V240M400 40V240M300 320V520"
          fill="none"
          className="stroke-tinta"
          strokeWidth="8"
          strokeLinecap="square"
        />

        {/* Rutas de evacuación */}
        <g fill="none" className="stroke-salida" strokeWidth="6" strokeLinejoin="round">
          {rutas.map((d) => (
            <path key={d} d={d} pathLength={1} className="ruta" />
          ))}
        </g>
        <path d="M20 266L0 280L20 294ZM580 266L600 280L580 294Z" className="fill-salida" />
        <g className="fill-salida">
          <circle cx="130" cy="150" r="7" />
          <circle cx="170" cy="420" r="7" />
          <circle cx="310" cy="150" r="7" />
          <circle cx="480" cy="150" r="7" />
          <circle cx="430" cy="420" r="7" />
        </g>

        {equipos.map(([tipo, x, y]) => (
          <g key={`${x}-${y}`} transform={`translate(${x} ${y})`}>
            {simbolos[tipo]}
          </g>
        ))}
      </svg>

      <figcaption className="mx-auto w-full max-w-[42rem]">
        <p className="font-bold">Así se ve un negocio preparado</p>
        <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-3">
          {leyenda.map(([tipo, nombre]) => (
            <li key={tipo} className="flex items-center gap-2">
              <svg viewBox="0 0 24 24" className="size-6 shrink-0" aria-hidden="true">
                {simbolos[tipo]}
              </svg>
              <span className="pt-0.5">{nombre}</span>
            </li>
          ))}
        </ul>
      </figcaption>
    </figure>
  );
}
