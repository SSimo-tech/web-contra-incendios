"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import conjunto from "@/imagenes/conjunto.webp";
import { Component, useState, useSyncExternalStore, type ReactNode } from "react";

const Escena = dynamic(() => import("./3d/escena"), { ssr: false });

// Si el navegador no puede con el 3D, se queda la imagen fija.
class SinFallo extends Component<{ children: ReactNode; alFallar: () => void }, { fallo: boolean }> {
  state = { fallo: false };
  static getDerivedStateFromError() {
    return { fallo: true };
  }
  componentDidCatch() {
    this.props.alFallar();
  }
  render() {
    return this.state.fallo ? null : this.props.children;
  }
}

const consulta = "(prefers-reduced-motion: reduce)";
const suscribir = (avisar: () => void) => {
  const media = matchMedia(consulta);
  media.addEventListener("change", avisar);
  return () => media.removeEventListener("change", avisar);
};

export function Imagen3D() {
  const [listo, setListo] = useState(false);
  // Quien pide menos movimiento ve la imagen fija.
  const quieto = useSyncExternalStore(suscribir, () => matchMedia(consulta).matches, () => true);
  const enVivo = listo && !quieto;

  return (
    <div className="relative aspect-square w-full mask-x-from-94%">
      <Image
        src={conjunto}
        alt="Central de incendios, central vía radio, sirena, detector de humo y pulsador de alarma en 3D"
        fill
        preload
        sizes="(min-width: 1024px) 50vw, 100vw"
        className={enVivo ? "opacity-0" : ""}
      />
      {!quieto && (
        <div aria-hidden="true" className={enVivo ? "" : "opacity-0"}>
          <SinFallo alFallar={() => setListo(false)}>
            <Escena alListo={() => setListo(true)} />
          </SinFallo>
        </div>
      )}
    </div>
  );
}
