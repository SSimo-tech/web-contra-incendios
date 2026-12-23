"use client";

import Link from "next/link";
import type { ComponentProps } from "react";
import { empresa } from "@/config/empresa";

const campo =
  "mt-1.5 block w-full border border-carbon/50 bg-white px-3.5 py-2.5 text-base text-carbon hover:border-carbon focus-visible:border-senal focus-visible:outline-2 focus-visible:outline-senal";

const tiposCliente = ["Empresa", "Autónomo", "Particular"];

// No hay servidor: los datos se envían como mensaje de WhatsApp.
const enviarPorWhatsApp: ComponentProps<"form">["onSubmit"] = (evento) => {
  evento.preventDefault();
  const datos = new FormData(evento.currentTarget);
  const consulta = String(datos.get("consulta")).trim();

  const mensaje = [
    "Hola, quiero un presupuesto de protección contra incendios.",
    `Nombre: ${datos.get("nombre")}`,
    `Teléfono: ${datos.get("telefono")}`,
    `Tipo de cliente: ${datos.get("tipo")}`,
    consulta && `Consulta: ${consulta}`,
  ]
    .filter(Boolean)
    .join("\n");

  window.open(
    `https://wa.me/${empresa.whatsapp}?text=${encodeURIComponent(mensaje)}`,
    "_blank",
    "noopener",
  );
};

export function FormularioPresupuesto() {
  return (
    <form
      onSubmit={enviarPorWhatsApp}
      className="self-start bg-white p-6 text-carbon sm:p-10"
    >
      <h2 className="text-balance text-2xl font-extrabold leading-tight tracking-[-0.015em]">
        Cuéntanos qué necesitas
      </h2>

      <div className="mt-5 grid gap-4">
        <label className="font-semibold">
          Nombre o empresa
          <input name="nombre" type="text" autoComplete="name" required className={campo} />
        </label>
        <label className="font-semibold">
          Teléfono
          <input name="telefono" type="tel" autoComplete="tel" required className={campo} />
        </label>
        <label className="font-semibold">
          Tu consulta <span className="font-normal text-carbon/70">(opcional)</span>
          <textarea name="consulta" rows={2} className={`${campo} resize-y`} />
        </label>

        <fieldset>
          <legend className="font-semibold">Soy</legend>
          <div className="mt-1 flex flex-wrap gap-x-6">
            {tiposCliente.map((tipo, i) => (
              <label key={tipo} className="flex min-h-11 cursor-pointer items-center gap-2.5">
                <input
                  type="radio"
                  name="tipo"
                  value={tipo}
                  defaultChecked={i === 0}
                  className="size-5 accent-senal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-senal"
                />
                <span className="pt-0.5">{tipo}</span>
              </label>
            ))}
          </div>
        </fieldset>
      </div>

      <button
        type="submit"
        className="mt-4 min-h-13 w-full cursor-pointer bg-senal px-6 pt-0.5 text-lg font-extrabold text-white transition-colors hover:bg-senal-oscuro focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-carbon"
      >
        Enviar por WhatsApp
      </button>
      <p className="mt-4 text-[0.9375rem] leading-snug">
        Usaremos tus datos solo para responderte y preparar tu presupuesto. Más información y tus derechos en la{" "}
        <Link href="/privacidad" className="underline underline-offset-2 hover:text-senal-oscuro">
          política de privacidad
        </Link>
        .
      </p>
    </form>
  );
}
