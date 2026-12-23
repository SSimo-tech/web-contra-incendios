"use client";

import { ContactShadows } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { useEffect, useRef, useState, type ReactNode } from "react";
import type { Group } from "three";
import { Central, CentralCableada, Detector, Pulsador, Sirena } from "./equipos";
import { Estudio } from "./estudio";

type Vector = [number, number, number];

function Flotante({ posicion, giro, escala, fase, children }: {
  posicion: Vector;
  giro: Vector;
  escala: number;
  fase: number;
  children: ReactNode;
}) {
  const ref = useRef<Group>(null);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.elapsedTime * 0.8;
    ref.current.position.y = posicion[1] + (Math.sin(t + fase) - Math.sin(fase)) * 0.06;
    ref.current.rotation.z = giro[2] + (Math.sin(t * 0.7 + fase) - Math.sin(fase)) * 0.04;
  });
  return (
    <group ref={ref} position={posicion} rotation={giro} scale={escala}>
      {children}
    </group>
  );
}

function Conjunto() {
  const ref = useRef<Group>(null);
  const raton = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const mover = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      raton.current = { x: (e.clientX / innerWidth) * 2 - 1, y: (e.clientY / innerHeight) * 2 - 1 };
    };
    addEventListener("pointermove", mover, { passive: true });
    return () => removeEventListener("pointermove", mover);
  }, []);

  useFrame(({ clock }, delta) => {
    if (!ref.current) return;
    const suavidad = 1 - Math.exp(-4 * delta);
    const y = raton.current.x * 0.4 + Math.sin(clock.elapsedTime * 0.45) * 0.14;
    const x = raton.current.y * 0.08;
    ref.current.rotation.y += (y - ref.current.rotation.y) * suavidad;
    ref.current.rotation.x += (x - ref.current.rotation.x) * suavidad;
  });

  return (
    <group ref={ref} scale={0.94} position={[-0.06, 0, 0]}>
      <Flotante posicion={[0.14, 0.08, -0.8]} giro={[0, -0.2, 0]} escala={1.12} fase={1}>
        <CentralCableada />
      </Flotante>
      <group position={[1.02, -1.08, 0.55]} rotation={[-0.1, -0.36, 0]} scale={0.6}>
        <Central />
      </group>
      <Flotante posicion={[1.42, 1.5, 0.2]} giro={[0, -0.42, -0.1]} escala={0.56} fase={0}>
        <Sirena />
      </Flotante>
      <Flotante posicion={[-1.36, 1.5, 0.1]} giro={[0.8, 0, 0.24]} escala={0.6} fase={2}>
        <Detector />
      </Flotante>
      <Flotante posicion={[-1.1, -1.05, 0.6]} giro={[-0.04, 0.36, 0.08]} escala={0.56} fase={4}>
        <Pulsador />
      </Flotante>
      <ContactShadows position={[0, -1.76, 0]} scale={7} blur={2.2} opacity={0.65} far={2.5} color="#3a0408" />
    </group>
  );
}

function Aviso({ alListo }: { alListo: () => void }) {
  const cuadros = useRef(0);
  useFrame(() => {
    if (++cuadros.current === 3) alListo();
  });
  return null;
}

export default function Escena({ alListo }: { alListo: () => void }) {
  const caja = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);

  // Fuera de pantalla no se dibuja, para no gastar batería.
  useEffect(() => {
    const observador = new IntersectionObserver(([e]) => setVisible(e.isIntersecting));
    if (caja.current) observador.observe(caja.current);
    return () => observador.disconnect();
  }, []);

  return (
    <div ref={caja} className="absolute inset-0">
      <Canvas
        shadows="percentage"
        dpr={[1, 1.75]}
        frameloop={visible ? "always" : "never"}
        camera={{ position: [0, 0.35, 9.2], fov: 27 }}
        gl={{ antialias: true, alpha: true }}
        style={{ pointerEvents: "none" }}
      >
        <Estudio />
        <Conjunto />
        <Aviso alListo={alListo} />
      </Canvas>
    </div>
  );
}
