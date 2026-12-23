"use client";
import { Canvas } from "@react-three/fiber";
import Escena from "@/components/3d/escena";
import { Detector, Extintor, Manguera, Pulsador } from "@/components/3d/equipos";
import { Estudio } from "@/components/3d/estudio";
const modelos: Record<string, React.ReactNode> = {
  extintor: <group position={[0, -1.6, 0]} rotation={[0, -0.35, 0]}><Extintor /></group>,
  manguera: <group rotation={[0.05, -0.5, 0]} position={[0, 0.12, 0]}><Manguera /></group>,
  detector: <group rotation={[0.95, 0.2, 0.25]} position={[0, -0.2, 0]} scale={1.4}><Detector /></group>,
  pulsador: <group rotation={[0.12, -0.5, 0.04]} scale={1.4}><Pulsador /></group>,
};
export default function Captura() {
  const m = new URLSearchParams(location.search).get("m") ?? "";
  return (
    <div style={{ position: "fixed", inset: 0 }}>
      <style>{"html,body{background:transparent!important}nextjs-portal{display:none}"}</style>
      {modelos[m] ? (
        <Canvas shadows dpr={1} camera={{ position: [0, 0.4, 9], fov: 24 }} gl={{ alpha: true, antialias: true }}><Estudio />{modelos[m]}</Canvas>
      ) : <Escena alListo={() => {}} />}
    </div>
  );
}
