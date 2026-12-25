import { Cabecera } from "@/components/cabecera";
import { Contacto, Pie } from "@/components/contacto";
import { Dudas } from "@/components/dudas";
import { Llamas } from "@/components/llamas";
import { Portada } from "@/components/portada";

export default function Home() {
  return (
    <>
      <Cabecera />
      <main className="flex flex-1 flex-col overflow-x-clip">
        <Portada />
        <Dudas />
        <Contacto />
      </main>
      <Pie />
      <Llamas />
    </>
  );
}
