"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef, type RefObject } from "react";
import { crearBorde, perfil, PUNTOS, recorte } from "./fuego-borde";
import { crearHoguera } from "./hoguera";
import { encenderEmpresa } from "./incendio";
import { PulsadorGrande } from "./pulsador-cta";
import { Salvada } from "./salvada";
import { CRUZA, paso } from "./salvado";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const manifiesto =
  "Le basta un enchufe. Una chispa. Una noche sin nadie. Y todo lo que has levantado en años depende de cuánto tarde alguien en darse cuenta.";

const sin = [
  ["Nadie da el aviso", "De noche o en festivo, el fuego crece a solas."],
  ["El negocio se para", "Limpiar, reparar y reponer lleva tiempo. Tus clientes no siempre esperan."],
  ["Pierdes lo que no se compra", "Archivos, encargos y años de trabajo."],
  ["Y luego, los papeles", "Si te faltaba algo obligatorio, el problema se hace más grande."],
];

const con = [
  ["Hay aviso a cualquier hora", "Los detectores vigilan también cuando no queda nadie."],
  ["Tu gente sale antes", "Las sirenas avisan a todos a la vez."],
  ["Se actúa a tiempo", "Un fuego pequeño se controla mejor que uno grande."],
  ["Tienes los equipos al día", "Instalados, revisados y listos para cuando hagan falta."],
];

function Lista({ datos }: { datos: string[][] }) {
  return (
    <ul className="grid gap-x-10 gap-y-5 *:quema:max-sm:col-start-1 *:quema:max-sm:row-start-1 sm:grid-cols-2 sm:gap-y-7 lg:grid-cols-4">
      {datos.map(([titulo, texto]) => (
        <li key={titulo}>
          <h3 className="text-balance text-[1.75rem] font-bold leading-[1.08] tracking-tight lg:text-[clamp(1.7rem,2.35vw,2.6rem)]">{titulo}</h3>
          <p className="mt-1 max-w-[29rem] text-pretty text-xl leading-snug sm:mt-2">{texto}</p>
        </li>
      ))}
    </ul>
  );
}

const panel =
  "flex flex-col justify-center gap-7 px-5 pt-20 pb-14 max-sm:[@media(max-height:700px)]:gap-4 max-sm:[@media(max-height:700px)]:pb-4 sm:gap-[7vh] sm:pt-24 sm:px-10 quema:absolute quema:inset-0";
const rotulo = "rotulo max-w-[8.6em] text-[min(10.6vw,3.1rem)] lg:text-[clamp(3.1rem,min(6.9vw,12vh),8.4rem)]";

function Cabecera({ titulo, hora, nota, reloj }: {
  titulo: string;
  hora: string;
  nota: string;
  reloj?: RefObject<HTMLSpanElement | null>;
}) {
  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between lg:gap-10">
      <h2 data-titulo className={rotulo}>{titulo}</h2>
      <p data-reloj className="flex items-end gap-3 text-lg font-semibold leading-tight lg:flex-col lg:gap-3 lg:text-2xl">
        <span
          ref={reloj}
          data-hora
          aria-hidden="true"
          className="text-[min(23.5vw,15vh)] font-extrabold leading-[0.74] tracking-[-0.05em] tabular-nums [font-stretch:100%] lg:text-[min(13.2vw,28vh)]"
        >
          {hora}
        </span>
        <span data-nota className="max-w-[9em] lg:max-w-none">{nota}</span>
      </p>
    </div>
  );
}

/** Portada: el fuego ya está encendido al entrar. Al bajar, la página arde y descubre los beneficios. */
export function Portada() {
  const caja = useRef<HTMLDivElement>(null);
  const portada = useRef<HTMLElement>(null);
  const avance = useRef(0);
  const quema = useRef<HTMLElement>(null);
  const reloj = useRef<HTMLSpanElement>(null);
  const papel = useRef<HTMLDivElement>(null);
  const lienzo = useRef<HTMLCanvasElement>(null);
  const hoguera = useRef<HTMLCanvasElement>(null);
  const nave = useRef<HTMLCanvasElement>(null);
  const incendio = useRef<ReturnType<typeof encenderEmpresa>>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      const colores = ["#5d5855", "#ff6a1a", "#ffd27a", "#ffffff"];
      // En pantallas muy bajas la portada no se fija; solo prenden las palabras.
      mm.add("(prefers-reduced-motion: no-preference) and (max-height: 559.98px)", () => {
        // Las palabras prenden una a una y se quedan encendidas.
        gsap
          .timeline({ scrollTrigger: { trigger: "[data-manifiesto]", start: "top 78%", end: "bottom 55%", scrub: 0.4 } })
          .fromTo("[data-palabra]", { color: colores[0] }, {
            keyframes: { color: colores },
            ease: "none",
            duration: 4,
            stagger: 1,
          });
      });

      // Al bajar: la descarga apaga el fuego, el humo se traga el titular y de él sale el texto.
      mm.add("(prefers-reduced-motion: no-preference) and (min-height: 560px)", () => {
        const palabras = gsap.utils.toArray<HTMLElement>("[data-palabra]");
        const paso = 0.4 / palabras.length;
        gsap
          .timeline({
            defaults: { ease: "none" },
            scrollTrigger: {
              trigger: portada.current,
              start: "top top",
              end: "bottom bottom",
              scrub: 0.3,
              onUpdate: ({ progress }) => (avance.current = progress),
              onRefresh: ({ progress }) => (avance.current = progress),
            },
          })
          .to("[data-titular]", { autoAlpha: 0, yPercent: -7, filter: "blur(14px)", duration: 0.17, ease: "power1.in" }, 0.2)
          .fromTo("[data-manifiesto]", { opacity: 0 }, { opacity: 1, duration: 0.08 }, 0.39)
          .fromTo(palabras, { color: colores[0] }, { keyframes: { color: colores }, duration: paso * 4, stagger: paso }, 0.42)
          .to({}, { duration: 0.01 }, 0.99);
        return () => {
          avance.current = 0;
        };
      });

      mm.add({ quieto: "(prefers-reduced-motion: reduce)", vivo: "(prefers-reduced-motion: no-preference)" }, (contexto) => {
        const lienzo = hoguera.current!;
        const fuego = crearHoguera(lienzo);
        if (!fuego) return;
        let tiempo = 20;
        let fuerza = 0;
        let apaga = 0;
        let chorro = 0;
        let cuadro = 0;
        let antes = 0;
        let lentos = 0;
        let raton: [number, number] = [-9, -9];
        let soplo: [number, number] = [0, 0];

        const avanzar = (dt: number) => {
          tiempo += dt;
          fuerza = Math.min(1, fuerza + dt / 1.2);
          // La descarga sigue al scroll, pero nunca más deprisa de lo que se puede ver.
          const meta = gsap.utils.clamp(0, 1, (avance.current - 0.03) / 0.32);
          const salto = gsap.utils.clamp(-dt * 1.6, dt * 1.6, meta - apaga);
          apaga += salto;
          chorro += ((salto > 0.0002 ? 1 : 0) - chorro) * Math.min(1, dt * 9);
          const humo = 1 - 0.94 * gsap.utils.clamp(0, 1, (avance.current - 0.33) / 0.14);
          fuego.simular(dt, tiempo, { fuerza, raton, soplo, apaga, chorro, humo });
          soplo = [0, 0];
        };
        // Quien pide menos movimiento ve una foto fija del fuego.
        const foto = () => {
          fuego.ajustar();
          for (let i = 0; i < 160; i++) avanzar(1 / 60);
          fuego.pintar(tiempo, 1);
        };
        const quieto = contexto.conditions!.quieto;
        if (quieto) foto();
        else fuego.ajustar();

        const pintar = (ahora: number) => {
          const ms = ahora - antes;
          antes = ahora;
          lentos = Math.max(0, lentos + (ms > 26 && ms < 200 ? 1 : -0.5));
          if (lentos > 45) {
            fuego.aligerar();
            lentos = 0;
          }
          avanzar(Math.min(1 / 30, Math.max(0.004, ms / 1000)));
          fuego.pintar(tiempo, fuerza);
          cuadro = requestAnimationFrame(pintar);
        };
        // El ratón remueve el aire: las llamas se apartan a su paso.
        const mover = (e: PointerEvent) => {
          const { left, bottom, height } = lienzo.getBoundingClientRect();
          const nuevo: [number, number] = [(e.clientX - left) / height, (bottom - e.clientY) / height];
          if (raton[0] > -9) {
            soplo = [soplo[0] + (nuevo[0] - raton[0]) * 5, soplo[1] + (nuevo[1] - raton[1]) * 5];
            soplo = [gsap.utils.clamp(-0.6, 0.6, soplo[0]), gsap.utils.clamp(-0.6, 0.6, soplo[1])];
          }
          raton = nuevo;
        };
        // En el móvil la barra del navegador cambia el alto sin parar; solo cuenta el ancho.
        let ancho = lienzo.clientWidth;
        const medida = new ResizeObserver(() => {
          if (lienzo.clientWidth === ancho) return;
          ancho = lienzo.clientWidth;
          if (quieto) foto();
          else fuego.ajustar();
        });
        medida.observe(lienzo);
        const observador = new IntersectionObserver(([e]) => {
          cancelAnimationFrame(cuadro);
          if (!e.isIntersecting || quieto) return;
          antes = performance.now();
          cuadro = requestAnimationFrame(pintar);
        });
        observador.observe(lienzo);
        if (!quieto) addEventListener("pointermove", mover, { passive: true });
        return () => {
          observador.disconnect();
          medida.disconnect();
          removeEventListener("pointermove", mover);
          cancelAnimationFrame(cuadro);
        };
      });

      mm.add({ quieto: "(prefers-reduced-motion: reduce)", vivo: "(prefers-reduced-motion: no-preference)" }, (contexto) => {
        const encendido = encenderEmpresa(nave.current!, Boolean(contexto.conditions!.quieto));
        encendido.poner(1);
        incendio.current = encendido;
        return () => {
          encendido.soltar();
          incendio.current = null;
        };
      });

      // La misma condición que la variante "quema" de globals.css.
      mm.add("(prefers-reduced-motion: no-preference) and (min-height: 560px)", () => {
        const hoja = papel.current!;
        const borde = crearBorde(lienzo.current!);
        const perdidas = gsap.utils.toArray<HTMLElement>("li", hoja);
        const alturas = new Float32Array(PUNTOS);
        let destino = 0;
        let p = 0;
        let cuadro = 0;
        let antes = 0;
        let enPantalla = false;

        const pintar = (ahora: number) => {
          const dt = Math.min(0.05, (ahora - antes) / 1000);
          antes = ahora;
          p += (destino - p) * (1 - Math.exp(-dt * 8));
          if (Math.abs(destino - p) < 0.0005) p = destino;
          const arde = p > 0 && p < 1;
          perfil(alturas, p);
          hoja.style.clipPath = arde ? recorte(alturas) : p ? "inset(0 0 100% 0)" : "";
          borde?.pintar(alturas, ahora / 1000, arde ? 1 : 0);
          // Solo se dibuja mientras hay fuego o falta por llegar.
          cuadro = (arde || p !== destino) && enPantalla ? requestAnimationFrame(pintar) : 0;
        };
        const avisar = ({ progress, isActive, start, end }: ScrollTrigger) => {
          enPantalla = isActive;
          // Pantallas recorridas desde que la escena queda fija.
          const v = (progress * (end - start)) / innerHeight - 1;
          destino = Math.min(1, Math.max(0, (v - 2.4) / 1.4));
          // Al final ya se ha cruzado la puerta y se está en la sección siguiente.
          quema.current!.dataset.tono = paso.q > CRUZA ? "calma" : destino > 0.8 ? "blanco" : "negro";
          // La noche pasa: de las 03:00 a las 08:00, y cada hora se pierde algo más.
          const noche = Math.min(1, Math.max(0, v / 2));
          incendio.current?.poner(noche, v > 4.2);
          const minutos = Math.round(180 + noche * 300);
          reloj.current!.textContent = `0${Math.floor(minutos / 60)}:${String(minutos % 60).padStart(2, "0")}`;
          reloj.current!.style.color = `color-mix(in srgb, #ff4a2e ${Math.round(noche * 100)}%, #fff)`;
          perdidas.forEach((fila, i) => {
            const entra = Math.min(1, Math.max(0, noche * 4.4 - i));
            // En el móvil se relevan en el mismo sitio, para dejar ver la nave.
            const sale = i < perdidas.length - 1 ? Math.min(1, Math.max(0, (noche * 4.4 - i - 0.9) * 5)) : 0;
            fila.style.opacity = String(innerWidth < 640 ? Math.min(1, entra * 4) * (1 - sale) : 0.2 + 0.8 * entra);
          });
          if (!isActive) p = destino;
          if (!cuadro) {
            antes = performance.now();
            cuadro = requestAnimationFrame(pintar);
          }
        };
        ScrollTrigger.create({
          trigger: quema.current,
          start: "top bottom",
          end: "bottom top",
          onUpdate: avisar,
          onToggle: avisar,
          onRefresh: avisar,
        });
        return () => {
          cancelAnimationFrame(cuadro);
          hoja.style.clipPath = "";
          reloj.current!.textContent = "08:00";
          reloj.current!.style.color = "";
          perdidas.forEach((fila) => (fila.style.opacity = ""));
        };
      });
    },
    { scope: caja },
  );

  return (
    <div ref={caja}>
      <section ref={portada} id="inicio" data-tono="fuego" className="bg-carbon text-white quema:h-[380svh]">
        <div className="relative overflow-hidden quema:sticky quema:top-0 quema:h-svh">
        <div className="relative quema:absolute quema:inset-0">
          <canvas ref={hoguera} aria-hidden="true" className="pointer-events-none absolute inset-0 size-full" />
          <div
            data-titular
            className="relative flex min-h-svh flex-col justify-start gap-7 px-5 pt-28 pb-40 sm:px-10 lg:justify-center lg:gap-12 lg:pt-18 lg:pb-[20vh] quema:h-full quema:min-h-0 quema:max-lg:pb-0"
          >
          <h1 className="rotulo relative max-w-[8.6em] text-[clamp(2.9rem,min(8.5vw,18vh),11.5rem)] lg:max-w-none">
            El fuego no espera a que abras
          </h1>
          <div className="relative flex flex-col gap-10 lg:flex-row lg:items-center lg:justify-between lg:gap-20">
          <p className="max-w-[31rem] text-pretty text-lg leading-normal sm:text-xl sm:leading-normal">
            Instalamos y mantenemos sistemas de detección de incendios para naves, locales y edificios.
          </p>
          <PulsadorGrande />
          </div>
          </div>
        </div>
        <p
          data-manifiesto
          className="px-5 pt-12 pb-28 text-pretty text-[clamp(1.8rem,4.2vw,4.5rem)] font-semibold leading-[1.12] tracking-[-0.03em] sm:px-10 lg:pt-24 lg:pb-48 lg:pl-[20%] quema:pointer-events-none quema:absolute quema:inset-x-0 quema:top-1/2 quema:-translate-y-1/2 quema:py-0 quema:opacity-0"
        >
          {manifiesto.split(" ").map((palabra, i) => (
            <span key={i}>
              <span data-palabra>{palabra}</span>{" "}
            </span>
          ))}
        </p>
        </div>
      </section>

      <section ref={quema} data-tono="negro" aria-label="Con y sin protección" className="isolate quema:h-[1050svh]">
        <div className="overflow-hidden quema:sticky quema:top-0 quema:h-svh">
          <div ref={papel} className={`relative bg-carbon text-white quema:z-1 ${panel} justify-start! pb-[46svh]! lg:pt-[12vh]! quema:pb-0!`}>
            <canvas ref={nave} aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-svh w-full" />
            <div aria-hidden="true" className="absolute inset-0 bg-linear-to-b from-carbon/85 from-42% to-transparent to-68%" />
            <div className="relative flex flex-col gap-7 [text-shadow:0_1px_18px_rgb(10_8_8/0.8)] sm:gap-[5.5vh]">
              <Cabecera titulo="Sin protección, llegas tarde" hora="08:00" nota="El fuego empezó a las 03:00" reloj={reloj} />
              <Lista datos={sin} />
            </div>
          </div>
          <Salvada className={`relative overflow-hidden bg-white ${panel} quema:justify-start! quema:pb-0! quema:lg:pt-[12vh]!`}>
            <div aria-hidden="true" className="absolute inset-0 hidden will-change-transform bg-linear-to-b from-white from-46% to-white/0 to-58% quema:block [@media(max-height:719px)]:from-58% [@media(max-height:719px)]:to-68%" data-velo />
            <div className="relative flex flex-col gap-7 sm:gap-[5.5vh]">
              <Cabecera titulo="Con protección, ganas tiempo" hora="03:00" nota="Salta el aviso" />
              <Lista datos={con} />
            </div>
          </Salvada>
          <canvas ref={lienzo} aria-hidden="true" className="pointer-events-none absolute inset-0 z-2 hidden size-full quema:block" />
        </div>
      </section>
    </div>
  );
}
