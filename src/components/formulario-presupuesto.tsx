"use client";

import type { ComponentProps } from "react";
import { empresa } from "@/config/empresa";

const campo =
  "mt-1.5 block w-full border border-white/45 bg-white/10 px-3.5 py-2.5 text-base text-white hover:border-white/70 focus-visible:border-fuego focus-visible:outline-2 focus-visible:outline-fuego";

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
      id="presupuesto"
      onSubmit={enviarPorWhatsApp}
      className="scroll-mt-6 bg-black p-6 sm:p-8"
    >
      <h2 className="text-balance text-3xl font-extrabold uppercase leading-[1.05] tracking-[-0.02em]">
        Solicita tu presupuesto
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
          ¿Qué necesitas? <span className="font-normal text-white/75">(opcional)</span>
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
                  className="size-5 accent-fuego focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fuego"
                />
                <span className="pt-0.5">{tipo}</span>
              </label>
            ))}
          </div>
        </fieldset>
      </div>

      <button
        type="submit"
        className="mt-4 min-h-13 w-full cursor-pointer bg-fuego px-6 pt-0.5 text-lg font-extrabold text-carbon transition-colors hover:bg-white focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-white"
      >
        Enviar por WhatsApp
      </button>
    </form>
  );
}
