import { Cabecera } from "@/components/cabecera";
import { Contacto, Pie } from "@/components/contacto";
import { Dudas } from "@/components/dudas";
import { Historia } from "@/components/historia";
import { Llamas } from "@/components/llamas";
import { Plano } from "@/components/plano";
import { Portada } from "@/components/portada";

export default function Home() {
  return (
    <>
      <Cabecera />
      <main className="flex flex-1 flex-col overflow-x-clip">
        <Portada />
        <Historia />
        <Plano />
        <Dudas />
        <Contacto />
      </main>
      <Pie />
      <Llamas />
    </>
  );
}
