"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import dynamic from "next/dynamic";
import Image, { type StaticImageData } from "next/image";
import { useRef, useState, useSyncExternalStore } from "react";
import centralCableada from "@/imagenes/central-cableada.webp";
import central from "@/imagenes/central.webp";
import conjunto from "@/imagenes/conjunto.webp";
import detector from "@/imagenes/detector.webp";
import pulsador from "@/imagenes/pulsador.webp";
import sirena from "@/imagenes/sirena.webp";
import { guion, LARGO, momento, tramo } from "./guion";
import { SinFallo } from "./sin-fallo";
import { actualizarTono } from "./tono";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const Escena = dynamic(() => import("./3d/escena"), { ssr: false });

const pasos: { imagen: StaticImageData; titulo: string; texto: string }[] = [
  {
    imagen: detector,
    titulo: "Detectores",
    texto: "Vigilan el humo en cada zona. En cuanto lo notan, avisan a la central.",
  },
  {
    imagen: pulsador,
    titulo: "Pulsadores",
    texto: "¿Alguien ve el peligro antes? Pulsa y da la alarma a mano.",
  },
  {
    imagen: centralCableada,
    titulo: "Central de incendios",
    texto: "Controla toda la instalación y muestra en pantalla qué zona ha dado la alarma.",
  },
  {
    imagen: sirena,
    titulo: "Sirenas",
    texto: "Avisan con sonido y luz para que todo el mundo se entere y pueda salir.",
  },
  {
    imagen: central,
    titulo: "Central vía radio",
    texto: "Recibe la señal de todos los equipos, activa las sirenas y te avisa en el móvil.",
  },
];

const consulta = "(prefers-reduced-motion: reduce)";
const suscribir = (avisar: () => void) => {
  const media = matchMedia(consulta);
  media.addEventListener("change", avisar);
  return () => media.removeEventListener("change", avisar);
};

let webgl: boolean | undefined;
const hayWebGL = () => (webgl ??= Boolean(document.createElement("canvas").getContext("webgl2")));
const nunca = () => () => {};

export function Historia() {
  const seccion = useRef<HTMLElement>(null);
  const alarma = useRef<HTMLDivElement>(null);
  const [listo, setListo] = useState(false);
  const [fallo, setFallo] = useState(false);
  const sin3D = !useSyncExternalStore(nunca, hayWebGL, () => true) || fallo;
  // Quien pide menos movimiento ve la lista con imágenes.
  const quieto = useSyncExternalStore(suscribir, () => matchMedia(consulta).matches, () => true);

  useGSAP(
    () => {
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        const caja = seccion.current!;
        const rotuloSirena = caja.querySelector<HTMLElement>("li:nth-child(4) h3")!;

        // Antesala: mientras se cruza la puerta desde la sección anterior, la historia espera en su primera pantalla.
        const antesala = caja.querySelector<HTMLElement>("[data-antesala]")!;
        const espera = () => antesala.offsetHeight - (antesala.firstElementChild as HTMLElement).offsetHeight;

        const mover = () => {
          const pantalla = caja.querySelector("li")!.offsetHeight / LARGO;
          const s = Math.max(0, (-caja.getBoundingClientRect().top - espera()) / pantalla);
          momento.s = s;
          // El rojo sale de la central y vuelve a ella cuando pasa la alarma.
          const rojo = tramo(...guion.sube, s) - tramo(...guion.baja, s);
          alarma.current!.style.setProperty("--radio", `${rojo * 130}%`);
          caja.dataset.tono = rojo > (innerWidth > innerHeight ? 0.45 : 0.15) ? "alarma" : "calma";
          rotuloSirena.style.fontStretch = `${62 + 63 * tramo(5.5, 6.5, s)}%`;
          actualizarTono();
        };
        ScrollTrigger.create({ trigger: caja, start: "top top", end: "bottom top", onUpdate: mover, onRefresh: mover });

        // El titular sale del humo.
        gsap.from("#titular", {
          opacity: 0,
          filter: "blur(28px)",
          fontStretch: "125%",
          scale: 1.12,
          transformOrigin: "0% 50%",
          ease: "power1.out",
          scrollTrigger: {
            trigger: caja,
            start: () => (espera() > 0 ? `top+=${espera() * 0.5} top` : "top 65%"),
            end: () => `top+=${espera()} top`,
            invalidateOnRefresh: true,
            scrub: 0.4,
          },
        });

        // Cada texto se apaga antes de pasar por debajo de la cabecera.
        gsap.utils.toArray<HTMLElement>("[data-texto]").forEach((texto) => {
          gsap.to(texto, {
            opacity: 0,
            ease: "none",
            scrollTrigger: { trigger: texto.closest("[data-acto]"), start: "bottom 98%", end: "bottom 65%", scrub: true },
          });
        });

        return () => {
          caja.dataset.tono = "calma";
          rotuloSirena.style.fontStretch = "";
        };
      });
    },
    { scope: seccion },
  );

  const imagen = `historia:pointer-events-none ${sin3D ? "" : "historia:hidden"}`;

  return (
    <section
      ref={seccion}
      id="historia"
      data-tono="calma"
      aria-labelledby="titular"
      className="relative grid overflow-x-clip bg-carbon text-white *:col-start-1 *:row-start-1 quema:pointer-events-none quema:-mt-[260lvh] quema:bg-transparent"
    >
      {/* Fondo que se inunda de rojo */}
      <div aria-hidden="true" className="hidden historia:block">
        <div data-paso className="sticky top-0 h-lvh bg-carbon bg-[radial-gradient(circle_at_50%_32%,#454b50,transparent_62%)] lg:bg-[radial-gradient(circle_at_71%_46%,#4a5156,transparent_46%)]">
        <div
          ref={alarma}
          className="h-full bg-senal [--radio:0%] [clip-path:circle(var(--radio)_at_50%_32%)] lg:[clip-path:circle(var(--radio)_at_71%_48%)]"
        />
        </div>
      </div>

      <div className="relative min-w-0">
        <div data-acto data-antesala className="lg:min-h-[46vw] historia:h-svh lg:historia:min-h-0 quema:h-[calc(160lvh+100svh)]!">
          <div data-paso className="px-5 sm:px-10 historia:h-full quema:sticky quema:top-0 quema:h-svh!">
          <div
            data-texto
            data-dentro
            className="flex flex-col gap-8 pt-24 pb-10 historia:h-full historia:justify-end lg:historia:justify-center lg:historia:pb-0"
          >
            <h2 id="titular" className="rotulo max-w-[7em] text-[clamp(3rem,min(7vw,20vh),9.5rem)]">
              Si hay humo, te enteras
            </h2>
            <p className="max-w-[31rem] max-sm:pr-14 text-pretty text-lg leading-normal sm:text-xl sm:leading-normal">
              Así trabaja un sistema de detección, desde el primer humo hasta el aviso en tu móvil.
            </p>
            <Image
              src={conjunto}
              alt="Central de incendios, central vía radio, sirena, detector de humo y pulsador de alarma"
              sizes="(min-width: 1024px) 40vw, 90vw"
              className={`mx-auto aspect-square w-full max-w-md lg:absolute lg:top-24 lg:right-10 lg:max-w-[40vw] ${imagen} max-lg:historia:hidden`}
            />
          </div>
          </div>
        </div>

        <ol id="servicios" className="scroll-mt-0">
          {pasos.map(({ imagen: foto, titulo, texto }) => (
            <li key={titulo} data-acto className="px-5 py-12 sm:px-10 historia:h-[170svh] historia:py-0">
              <div
                data-texto
                className="flex flex-col gap-5 lg:grid lg:grid-cols-2 lg:gap-x-10 lg:historia:flex historia:sticky historia:top-0 historia:h-svh historia:justify-end historia:pb-22 lg:historia:justify-center lg:historia:pb-0"
              >
                <Image
                  src={foto}
                  alt=""
                  sizes="(min-width: 1024px) 40vw, 80vw"
                  className={`aspect-square w-full max-w-xs lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:max-w-md lg:justify-self-center historia:absolute historia:top-24 historia:right-[10%] historia:w-[80%] lg:historia:top-1/2 lg:historia:right-10 lg:historia:w-[40vw] lg:historia:max-w-none lg:historia:-translate-y-1/2 ${imagen}`}
                />
                <h3 className="rotulo self-end max-lg:self-start lg:historia:self-start max-w-[6.5em] text-[clamp(2.9rem,6.6vw,7.5rem)]">{titulo}</h3>
                <p className="max-w-[27rem] max-sm:pr-14 text-pretty text-lg leading-normal sm:text-xl sm:leading-normal">{texto}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>

      {/* Equipos en 3D, por delante del texto */}
      <div aria-hidden="true" className="pointer-events-none hidden historia:block">
        <div data-paso className="sticky top-0 h-lvh overflow-hidden">
        <div data-dentro className={`h-full transition-opacity duration-500 ${listo && !sin3D ? "" : "opacity-0"}`}>
          {!quieto && !sin3D && (
            <SinFallo alFallar={() => setFallo(true)}>
              <Escena alListo={() => setListo(true)} />
            </SinFallo>
          )}
        </div>
        </div>
      </div>
    </section>
  );
}
