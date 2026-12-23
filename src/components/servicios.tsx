import Image from "next/image";
import central from "@/imagenes/central.webp";
import detector from "@/imagenes/detector.webp";
import pulsador from "@/imagenes/pulsador.webp";
import sirena from "@/imagenes/sirena.webp";

const servicios = [
  {
    imagen: detector,
    titulo: "Detectores",
    texto: "Vigilan el humo en cada zona y avisan a la central por radio.",
  },
  {
    imagen: pulsador,
    titulo: "Pulsadores",
    texto: "Cualquier persona puede dar la alarma a mano en cuanto ve el peligro.",
  },
  {
    imagen: sirena,
    titulo: "Sirenas",
    texto: "Avisan con sonido y luz para que todo el mundo se entere y pueda salir.",
  },
  {
    imagen: central,
    titulo: "Central",
    texto: "Recibe la señal de todos los equipos, activa las sirenas y te avisa en el móvil.",
  },
];

export function Servicios() {
  return (
    <section id="servicios" className="bg-white text-carbon">
      <div className="mx-auto max-w-7xl px-5 py-16 sm:px-10 lg:py-24">
        <h2 className="max-w-[20ch] text-balance text-[clamp(2rem,3.6vw,3.1rem)] font-extrabold leading-[1.06] tracking-[-0.025em]">
          Detección de incendios vía radio
        </h2>
        <ul className="mt-10 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:mt-14 lg:grid-cols-4">
          {servicios.map(({ imagen, titulo, texto }) => (
            <li key={titulo} className="group">
              <div className="bg-[#d3d7d6] p-4">
                <Image
                  src={imagen}
                  alt=""
                  sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                  className="mx-auto aspect-square w-full max-w-72 transition-transform duration-500 motion-safe:group-hover:scale-105"
                />
              </div>
              <h3 className="mt-5 text-2xl font-extrabold tracking-[-0.015em]">{titulo}</h3>
              <p className="mt-2 text-pretty leading-relaxed">{texto}</p>
            </li>
          ))}
        </ul>
        <p className="mt-12 border-t border-carbon/25 pt-6 text-lg">
          También instalamos y mantenemos <strong>extintores y mangueras</strong>.
        </p>
      </div>
    </section>
  );
}
