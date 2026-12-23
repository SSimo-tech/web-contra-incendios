import Image from "next/image";
import centralCableada from "@/imagenes/central-cableada.webp";
import central from "@/imagenes/central.webp";
import detector from "@/imagenes/detector.webp";
import pulsador from "@/imagenes/pulsador.webp";
import sirena from "@/imagenes/sirena.webp";

const servicios = [
  {
    imagen: detector,
    titulo: "Detectores",
    texto: "Vigilan el humo en cada zona y avisan a la central.",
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
    titulo: "Central vía radio Ajax",
    texto: "Recibe la señal de todos los equipos, activa las sirenas y te avisa en el móvil.",
  },
  {
    imagen: centralCableada,
    titulo: "Central cableada Detnov",
    texto: "Reúne los equipos conectados por cable y muestra en pantalla qué zona ha dado la alarma.",
  },
];

export function Servicios() {
  return (
    <section id="servicios" className="bg-white text-carbon">
      <div className="mx-auto max-w-7xl px-5 py-16 sm:px-10 lg:py-24">
        <h2 className="max-w-[20ch] text-balance text-[clamp(2rem,3.6vw,3.1rem)] font-extrabold leading-[1.06] tracking-[-0.025em]">
          Detección de incendios vía radio y cableada
        </h2>
        <ul className="mt-10 grid gap-x-6 gap-y-10 sm:grid-cols-6 lg:mt-14">
          {servicios.map(({ imagen, titulo, texto }) => (
            <li key={titulo} className="group sm:col-span-2 sm:nth-[n+4]:col-span-3">
              <div className="bg-[#d3d7d6] p-4">
                <Image
                  src={imagen}
                  alt=""
                  sizes="18rem"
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
