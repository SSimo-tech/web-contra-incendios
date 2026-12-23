import Image from "next/image";

const servicios = [
  {
    imagen: "extintor",
    titulo: "Extintores",
    texto: "Elegimos el tipo adecuado para cada zona, los colocamos y nos ocupamos de su mantenimiento.",
  },
  {
    imagen: "manguera",
    titulo: "Mangueras",
    texto: "Instalamos y mantenemos bocas de incendio equipadas para naves, garajes y edificios.",
  },
  {
    imagen: "detector",
    titulo: "Detectores",
    texto: "Detectores de humo repartidos según el uso y la distribución de tu espacio.",
  },
  {
    imagen: "pulsador",
    titulo: "Alarmas",
    texto: "Pulsadores y avisadores para que todo el mundo se entere a tiempo y pueda salir.",
  },
];

export function Servicios() {
  return (
    <section id="servicios" className="bg-white text-carbon">
      <div className="mx-auto max-w-7xl px-5 py-16 sm:px-10 lg:py-24">
        <h2 className="max-w-[20ch] text-balance text-[clamp(2rem,3.6vw,3.1rem)] font-extrabold leading-[1.06] tracking-[-0.025em]">
          Todo el equipo que necesita tu espacio
        </h2>
        <ul className="mt-10 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:mt-14 lg:grid-cols-4">
          {servicios.map(({ imagen, titulo, texto }) => (
            <li key={imagen} className="group">
              <div className="bg-[#e6e8e7] p-4">
                <Image
                  src={`/equipos/${imagen}.webp`}
                  alt=""
                  width={1000}
                  height={1000}
                  sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                  className="mx-auto aspect-square w-full max-w-72 transition-transform duration-500 motion-safe:group-hover:scale-105"
                />
              </div>
              <h3 className="mt-5 text-2xl font-extrabold tracking-[-0.015em]">{titulo}</h3>
              <p className="mt-2 text-pretty leading-relaxed">{texto}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
