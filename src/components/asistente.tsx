"use client";

import { useEffect, useRef, useState, type SubmitEvent } from "react";
import { usePathname, useRouter } from "next/navigation";
import { LogoWhatsApp } from "./iconos";
import { abrirLlamada } from "./llamada";
import { responder, saludo, sugerencias, type Accion, type Respuesta } from "./respuestas";
import { enlaceWhatsApp } from "./whatsapp";

type Mensaje = Respuesta & { id: number; mio?: boolean };

const hola = "Hola, quiero información sobre protección contra incendios.";
const boton =
  "min-h-11 cursor-pointer border border-carbon/45 bg-white px-3.5 py-1.5 text-left font-semibold leading-tight hover:border-senal hover:text-senal-oscuro focus-visible:outline-2 focus-visible:outline-senal";
const redondo =
  "flex size-13 cursor-pointer items-center justify-center rounded-full border-2 border-white shadow-[0_4px_18px_rgb(0_0_0/0.4)] transition-transform duration-200 hover:scale-108 focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-senal sm:size-15";

const nombres: Record<Accion, string> = {
  llamada: "Agenda tu llamada",
  whatsapp: "Abrir WhatsApp",
  presupuesto: "Pedir presupuesto",
  servicios: "Ver los equipos",
  plano: "Ver el plano",
};

/** Botones flotantes de WhatsApp y del asistente. */
export function Asistente() {
  const [abierto, setAbierto] = useState(false);
  const [mensajes, setMensajes] = useState<Mensaje[]>([{ ...saludo, id: 0 }]);
  const [piensa, setPiensa] = useState(false);
  const lista = useRef<HTMLDivElement>(null);
  const entrada = useRef<HTMLInputElement>(null);
  const lanzador = useRef<HTMLButtonElement>(null);
  const espera = useRef(0);
  const enInicio = usePathname() === "/";
  const router = useRouter();

  useEffect(() => {
    lista.current?.scrollTo({ top: lista.current.scrollHeight });
  }, [mensajes, piensa, abierto]);
  useEffect(() => () => clearTimeout(espera.current), []);

  const cerrar = () => {
    setAbierto(false);
    lanzador.current?.focus();
  };

  const preguntar = (texto: string) => {
    if (!texto.trim() || piensa) return;
    setMensajes((m) => [...m, { id: m.length, texto: texto.trim(), mio: true }]);
    setPiensa(true);
    espera.current = window.setTimeout(() => {
      setPiensa(false);
      setMensajes((m) => [...m, { ...responder(texto), id: m.length }]);
    }, 550);
  };

  const enviar = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!entrada.current) return;
    preguntar(entrada.current.value);
    entrada.current.value = "";
  };

  const hacer = (accion: Accion) => {
    if (accion === "llamada") {
      setAbierto(false);
      return abrirLlamada();
    }
    if (accion === "whatsapp") return void window.open(enlaceWhatsApp(hola), "_blank", "noopener");
    if (!enInicio) return router.push(`/#${accion}`);
    // En el móvil el chat tapa la página: se aparta para dejar ver la sección.
    if (innerWidth < 640) setAbierto(false);
    document.getElementById(accion)?.scrollIntoView();
  };

  return (
    <div data-asistente className="fixed right-4 bottom-[4.75rem] z-25 sm:right-6">
      {abierto && (
        <div
          role="dialog"
          aria-label="Asistente de MHDFire"
          onKeyDown={(e) => e.key === "Escape" && cerrar()}
          className="chat absolute right-0 bottom-0 flex h-[min(34rem,calc(100svh-10.5rem))] w-[min(24rem,calc(100vw-2rem))] flex-col bg-white text-carbon shadow-[0_18px_60px_rgb(0_0_0/0.5)] sm:right-19"
        >
          <div className="flex items-center justify-between bg-senal py-2 pr-2 pl-4 text-white">
            <p className="font-bold leading-tight">
              Asistente MHDFire
              <span className="block text-sm font-medium">Respuestas automáticas</span>
            </p>
            <button
              type="button"
              onClick={cerrar}
              aria-label="Cerrar el chat"
              className="flex size-11 cursor-pointer items-center justify-center hover:bg-black/15 focus-visible:outline-3 focus-visible:outline-white"
            >
              <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden="true">
                <path d="M4 4l16 16M20 4L4 20" />
              </svg>
            </button>
          </div>

          <div ref={lista} role="log" aria-live="polite" tabIndex={0} aria-label="Conversación" className="flex-1 overflow-y-auto overscroll-contain p-4 leading-snug focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-senal">
            {mensajes.map(({ id, texto, mio, acciones }) => (
              <div key={id} className={`mb-4 max-w-[88%] ${mio ? "ml-auto w-fit bg-carbon px-3.5 py-2.5 text-white" : ""}`}>
                <p>
                  <span className="sr-only">{mio ? "Tú: " : "Asistente: "}</span>
                  {texto}
                </p>
                {acciones && (
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {acciones.map((accion) => (
                      <button key={accion} type="button" onClick={() => hacer(accion)} className={boton}>
                        {nombres[accion]}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {mensajes.length === 1 && !piensa && (
              <div className="flex flex-col items-start gap-2">
                {sugerencias.map((texto) => (
                  <button key={texto} type="button" onClick={() => preguntar(texto)} className={boton}>
                    {texto}
                  </button>
                ))}
              </div>
            )}
            {piensa && (
              <p className="escribe" aria-label="Escribiendo">
                <i />
                <i />
                <i />
              </p>
            )}
          </div>

          <form onSubmit={enviar} className="flex border-t border-carbon/25">
            <input
              ref={entrada}
              name="pregunta"
              autoComplete="off"
              maxLength={300}
              aria-label="Escribe tu pregunta"
              placeholder="Escribe tu pregunta"
              className="min-h-13 min-w-0 flex-1 px-4 text-base placeholder:text-carbon/70 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-senal"
            />
            <button type="submit" className="cursor-pointer bg-carbon px-5 font-bold text-white hover:bg-senal focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-white">
              Enviar
            </button>
          </form>
        </div>
      )}

      <div className={`flotantes flex flex-col gap-3 ${abierto ? "max-sm:hidden" : ""}`}>
        <a href={enlaceWhatsApp(hola)} target="_blank" rel="noopener" aria-label="Escríbenos por WhatsApp" className={`${redondo} bg-[#25d366] text-white`}>
          <LogoWhatsApp className="size-7 sm:size-8" />
        </a>
        <button
          ref={lanzador}
          type="button"
          onClick={() => setAbierto(!abierto)}
          aria-expanded={abierto}
          aria-label={abierto ? "Cerrar el asistente" : "Abrir el asistente"}
          className={`${redondo} bg-senal text-white`}
        >
          <svg viewBox="0 0 32 32" className="size-7 sm:size-8" fill="currentColor" aria-hidden="true">
            <path fillRule="evenodd" d="M5 5h22a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H15l-7 6v-6H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2zm5 7.200a1.900 1.900 0 1 0 0 3.800 1.900 1.900 0 0 0 0-3.800zm6 0a1.900 1.900 0 1 0 0 3.800 1.900 1.900 0 0 0 0-3.800zm6 0a1.900 1.900 0 1 0 0 3.800 1.900 1.900 0 0 0 0-3.800z" />
          </svg>
        </button>
      </div>
    </div>
  );
}
