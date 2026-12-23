import { Contacto, Pie } from "@/components/contacto";
import { Hero3D } from "@/components/hero-3d";
import { Servicios } from "@/components/servicios";

export default function Home() {
  return (
    <>
      <main className="flex flex-1 flex-col">
        <Hero3D />
        <Servicios />
        <Contacto />
      </main>
      <Pie />
    </>
  );
}
