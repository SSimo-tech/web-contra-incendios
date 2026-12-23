"use client";

import { Environment, Lightformer } from "@react-three/drei";

/** Luces de estudio: paneles blancos que se reflejan en la pintura y el metal. */
export function Estudio() {
  return (
    <>
      <ambientLight intensity={0.35} />
      <directionalLight
        position={[-4, 7, 6]}
        intensity={2.2}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-4}
        shadow-camera-right={4}
        shadow-camera-top={4}
        shadow-camera-bottom={-4}
        shadow-bias={-0.0005}
        shadow-normalBias={0.03}
      />
      <Environment resolution={256} frames={1}>
        <color attach="background" args={["#4a3a3a"]} />
        <Lightformer form="rect" intensity={3.2} position={[-5, 2, 3]} rotation={[0, Math.PI / 2, 0]} scale={[3, 8, 1]} />
        <Lightformer form="rect" intensity={3} position={[5, 1, 1]} rotation={[0, -Math.PI / 2, 0]} scale={[1.2, 8, 1]} />
        <Lightformer form="rect" intensity={2.5} position={[0, 6, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[7, 5, 1]} />
        <Lightformer form="rect" intensity={0.35} position={[1, 3, 7]} rotation={[0, Math.PI, 0]} scale={[4, 3, 1]} />
      </Environment>
    </>
  );
}
