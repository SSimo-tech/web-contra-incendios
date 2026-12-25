import { PlanoEvacuacion } from "./plano-evacuacion";

export function Plano() {
  return (
    <section id="plano" data-tono="blanco" className="scroll-mt-0 bg-white px-5 pt-28 pb-20 text-carbon sm:px-10 lg:pt-36 lg:pb-32">
      <h2 className="rotulo max-w-[8em] text-[clamp(2.9rem,6.6vw,7.5rem)]">Cada equipo, en su sitio</h2>
      <p className="mt-7 mb-12 max-w-[36rem] text-pretty text-lg leading-normal sm:text-xl sm:leading-normal lg:mb-20">
        También instalamos y mantenemos extintores y mangueras. Miramos cómo es tu espacio y te proponemos qué hace falta
        y dónde ponerlo.
      </p>
      <PlanoEvacuacion />
    </section>
  );
}
