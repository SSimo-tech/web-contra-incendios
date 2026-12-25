"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type SubmitEvent } from "react";
import { crearBorde, perfil, PUNTOS, recorte } from "./fuego-borde";
import { LogoWhatsApp, TelefonoAntiguo } from "./iconos";
import { enlaceWhatsApp } from "./whatsapp";

const APARECE = 60_000; // Un minuto después de entrar.
const SE_VA = 5 * 60_000; // Cinco minutos después de aparecer.
const VISTO = "llamada-vista";

/** Abre la ventana desde cualquier parte de la página. */
export const abrirLlamada = () => dispatchEvent(new Event("abrir-llamada"));

export function BotonLlamada() {
  return (
    <button
      type="button"
      onClick={abrirLlamada}
      aria-haspopup="dialog"
      className="descuelga flex min-h-11 cursor-pointer items-center gap-3 whitespace-nowrap font-bold underline-offset-4 hover:underline focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-current"
    >
      <span className="sr-only sm:not-sr-only">Agenda tu llamada</span>
      <TelefonoAntiguo className="size-11" />
    </button>
  );
}

/** Quema la hoja (de 0 a 1) o la rehace desde las cenizas (de 1 a 0). */
function crearQuema(hoja: HTMLElement, lienzo: HTMLCanvasElement) {
  const borde = crearBorde(lienzo);
  const alturas = new Float32Array(PUNTOS);
  let cuadro = 0;
  return (desde: number, hasta: number, ms: number, alAcabar?: () => void) => {
    cancelAnimationFrame(cuadro);
    let inicio = 0;
    const pintar = (ahora: number) => {
      inicio ||= ahora;
      const t = Math.min(1, (ahora - inicio) / ms);
      const p = desde + (hasta - desde) * (t * t * (3 - 2 * t));
      perfil(alturas, p);
      hoja.style.clipPath = p <= 0 ? "" : p >= 1 ? "inset(0 0 100% 0)" : recorte(alturas);
      borde?.pintar(alturas, ahora / 1000, p > 0 && p < 1 ? 1 : 0);
      if (t < 1) cuadro = requestAnimationFrame(pintar);
      else alAcabar?.();
    };
    hoja.style.clipPath = desde ? "inset(0 0 100% 0)" : "";
    cuadro = requestAnimationFrame(pintar);
  };
}

const marcarVisto = () => {
  try {
    sessionStorage.setItem(VISTO, "1");
  } catch {}
};
const yaVisto = () => {
  try {
    return sessionStorage.getItem(VISTO) !== null;
  } catch {
    return false;
  }
};

const campo =
  "mt-1.5 block w-full border border-carbon/50 bg-white px-3.5 py-2.5 text-base text-carbon hover:border-carbon focus-visible:border-senal focus-visible:outline-2 focus-visible:outline-senal";

const franjas = ["Mañana", "Tarde", "Me da igual"];

export function Llamada() {
  const dialogo = useRef<HTMLDialogElement>(null);
  const hoja = useRef<HTMLDivElement>(null);
  const lienzo = useRef<HTMLCanvasElement>(null);
  const titulo = useRef<HTMLHeadingElement>(null);
  const cerrar = useRef(() => {});
  const [estado, setEstado] = useState<"listo" | "enviando" | "enviado" | "error">("listo");
  const [mensaje, setMensaje] = useState("");

  useEffect(() => {
    const d = dialogo.current!;
    const quieto = matchMedia("(prefers-reduced-motion: reduce)");
    let quemar: ReturnType<typeof crearQuema> | undefined;
    let cerrando = false;
    let espera = 0;
    let marcha = 0;

    const abrir = () => {
      if (d.open) return;
      clearTimeout(espera);
      d.showModal();
      titulo.current!.focus({ preventScroll: true });
      marcarVisto();
      if (quieto.matches) return;
      quemar ??= crearQuema(hoja.current!, lienzo.current!);
      quemar(1, 0, 1500);
    };
    const irse = () => {
      if (!d.open || cerrando) return;
      clearTimeout(marcha);
      const fin = () => {
        cerrando = false;
        d.classList.remove("se-va");
        d.close();
      };
      if (quieto.matches || !quemar) return fin();
      cerrando = true;
      d.classList.add("se-va");
      quemar(0, 1, 900, fin);
    };
    cerrar.current = irse;

    // Se va sola, salvo que alguien esté rellenando sus datos.
    const caducar = () => {
      const escrito = [...d.querySelectorAll<HTMLInputElement>("input[type=email], input[type=tel]")].some((i) => i.value);
      if (escrito) marcha = window.setTimeout(caducar, 60_000);
      else irse();
    };
    // Solo en la página principal, una vez por visita y sin interrumpir a quien escribe.
    const aparecer = () => {
      if (yaVisto()) return;
      const ocupado = document.activeElement?.matches("input, textarea") || !document.getElementById("inicio");
      if (ocupado) {
        espera = window.setTimeout(aparecer, 10_000);
        return;
      }
      abrir();
      marcha = window.setTimeout(caducar, SE_VA);
    };
    espera = window.setTimeout(aparecer, APARECE);

    const escape = (e: Event) => {
      e.preventDefault();
      irse();
    };
    const fuera = (e: MouseEvent) => {
      if (e.target === d) irse();
    };
    addEventListener("abrir-llamada", abrir);
    d.addEventListener("cancel", escape);
    d.addEventListener("click", fuera);
    return () => {
      clearTimeout(espera);
      clearTimeout(marcha);
      removeEventListener("abrir-llamada", abrir);
      d.removeEventListener("cancel", escape);
      d.removeEventListener("click", fuera);
    };
  }, []);

  const enviar = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (estado === "enviando") return;
    const datos = new FormData(e.currentTarget);
    setMensaje(
      `Hola, quiero que me llaméis.\nTeléfono: ${datos.get("telefono")}\nCorreo: ${datos.get("email")}\nPrefiero: ${datos.get("franja")}`,
    );
    setEstado("enviando");
    try {
      const respuesta = await fetch("/", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams([...datos].map(([clave, valor]) => [clave, String(valor)])),
      });
      if (!respuesta.ok) throw new Error(String(respuesta.status));
      setEstado("enviado");
      titulo.current?.focus({ preventScroll: true });
    } catch {
      setEstado("error");
    }
  };

  const enviado = estado === "enviado";

  return (
    <dialog
      ref={dialogo}
      aria-labelledby="titulo-llamada"
      className="llamada m-auto max-h-none w-[min(94vw,58rem)] max-w-none overflow-visible bg-transparent p-0 text-carbon"
    >
      <span aria-hidden="true" className="chispas">
        {Array.from({ length: 14 }, (_, i) => (
          <i key={i} style={{ "--a": `${i * 25.7 + (i % 3) * 9}deg`, "--l": `${19 + ((i * 7) % 5) * 5}rem`, "--t": `${(i % 5) * 90}ms` } as React.CSSProperties} />
        ))}
      </span>
      <div ref={hoja} className="relative">
      <div className="grid max-h-[92svh] overflow-y-auto overscroll-contain bg-white md:grid-cols-[1fr_1.05fr]">
        <div className="relative flex items-center gap-5 overflow-hidden bg-senal px-5 py-4 pr-16 text-white md:flex-col md:items-start md:justify-between md:gap-10 md:p-10">
          <span className={`relative ${enviado ? "" : "suena"}`}>
            <span aria-hidden="true" className="onda-timbre" />
            <span aria-hidden="true" className="onda-timbre [animation-delay:0.9s]" />
            <TelefonoAntiguo className="relative size-16 md:size-44" />
          </span>
          <h2
            ref={titulo}
            id="titulo-llamada"
            tabIndex={-1}
            className="rotulo text-[min(1.65rem,6.2vw)] outline-none md:text-[clamp(2.6rem,4.4vw,3.6rem)]"
          >
            {enviado ? "Hecho. Te llamamos" : "Que suene el teléfono, no la alarma"}
          </h2>
        </div>

        <div className="p-5 md:p-10">
          {enviado ? (
            <div className="flex h-full flex-col justify-center gap-6">
              <p role="status" className="text-xl leading-snug">
                Hemos recibido tus datos. Ten el teléfono a mano: te llamaremos para hablar de tu negocio.
              </p>
              <button type="button" onClick={() => cerrar.current()} className="boton-llamada">
                Seguir viendo la web
              </button>
            </div>
          ) : (
            <form name="llamada" method="POST" action="/" data-netlify="true" data-netlify-honeypot="web" onSubmit={enviar}>
              <input type="hidden" name="form-name" value="llamada" />
              <p hidden>
                <label>
                  No rellenes esto <input name="web" tabIndex={-1} autoComplete="off" />
                </label>
              </p>
              <p className="text-pretty text-lg leading-snug max-md:[@media(max-height:700px)]:hidden">Déjanos tus datos y te llamamos para ver qué necesita tu negocio.</p>
              <div className="mt-4 grid gap-3 md:mt-6 md:gap-4">
                <label className="font-semibold">
                  Teléfono
                  <input
                    name="telefono"
                    type="tel"
                    autoComplete="tel"
                    required
                    pattern="[0-9+ .\(\)\-]{9,20}"
                    title="Escribe un teléfono de al menos 9 cifras"
                    className={campo}
                  />
                </label>
                <label className="font-semibold">
                  Correo electrónico
                  <input name="email" type="email" autoComplete="email" required className={campo} />
                </label>
                <fieldset>
                  <legend className="font-semibold">¿Cuándo te viene bien?</legend>
                  <div className="mt-1 flex flex-wrap gap-x-4">
                    {franjas.map((franja) => (
                      <label key={franja} className="flex min-h-11 cursor-pointer items-center gap-2">
                        <input type="radio" name="franja" value={franja} defaultChecked={franja === "Me da igual"} className="size-5 accent-senal" />
                        {franja}
                      </label>
                    ))}
                  </div>
                </fieldset>
              </div>
              <button type="submit" disabled={estado === "enviando"} className="boton-llamada mt-3 md:mt-5">
                {estado === "enviando" ? "Enviando…" : "Quiero que me llaméis"}
              </button>
              <div role="alert">
                {estado === "error" && (
                  <p className="mt-3 border-2 border-senal p-3 font-semibold leading-snug">
                    No se ha podido enviar.{" "}
                    <a href={enlaceWhatsApp(mensaje)} target="_blank" rel="noopener" className="inline-flex items-center gap-1.5 underline underline-offset-2">
                      <LogoWhatsApp className="size-5" />
                      Envíalo por WhatsApp
                    </a>
                  </p>
                )}
              </div>
              <p className="mt-3 text-[0.9375rem] leading-snug">
                Usaremos tus datos solo para llamarte y preparar tu presupuesto. Más información en la{" "}
                <Link href="/privacidad" onClick={() => cerrar.current()} className="underline underline-offset-2 hover:text-senal-oscuro">
                  política de privacidad
                </Link>
                .
              </p>
            </form>
          )}
        </div>
      </div>
        <button
          type="button"
          onClick={() => cerrar.current()}
          aria-label="Cerrar"
          className="absolute top-3 right-3 flex size-11 cursor-pointer items-center justify-center text-white hover:bg-black/15 focus-visible:outline-3 focus-visible:outline-current md:text-carbon"
        >
          <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
            <path d="M4 4l16 16M20 4L4 20" />
          </svg>
        </button>
      </div>
      <canvas ref={lienzo} aria-hidden="true" className="pointer-events-none absolute inset-0 size-full" />
    </dialog>
  );
}
