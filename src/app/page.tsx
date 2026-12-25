import { Cabecera } from "@/components/cabecera";
import { Contacto, Pie } from "@/components/contacto";
import { Historia } from "@/components/historia";
import { Llamas } from "@/components/llamas";
import { Plano } from "@/components/plano";

export default function Home() {
  return (
    <>
      <Cabecera />
      <main className="flex flex-1 flex-col">
        <Historia />
        <Plano />
        <Contacto />
      </main>
      <Pie />
      <Llamas />
    </>
  );
}
