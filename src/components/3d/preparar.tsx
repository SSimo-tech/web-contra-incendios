"use client";

import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";

/**
 * Prepara un grupo de la escena mientras el lienzo aún no se ve: compila en segundo plano y luego dibuja
 * un poco por fotograma. Todo de golpe daría un tirón al bajar por la página.
 */
export function Preparar({ grupo: nombre, alListo }: { grupo: string; alListo: () => void }) {
  const cuadros = useRef(0);
  const cola = useRef<Set<THREE.Object3D>[] | null>(null);
  const fin = useRef(false);
  useFrame(({ gl, scene, camera }) => {
    const grupo = scene.getObjectByName(nombre);
    if (fin.current || !grupo) return;
    // Los primeros fotogramas crean los reflejos del estudio, de los que dependen los materiales.
    if (++cuadros.current === 4) {
      const vistos = new Set<unknown>();
      const pendientes: Set<THREE.Object3D>[] = [];
      const resto: THREE.Object3D[] = [];
      grupo.traverse((o) => {
        const { material } = o as THREE.Mesh;
        if (!material) return;
        // Los materiales del mismo tipo comparten programa: primero uno de cada, solo; el resto, en tandas.
        const { type, transparent, map } = material as THREE.MeshStandardMaterial;
        const clase = `${type}|${transparent}|${map?.uuid}|${o.type}|${o.receiveShadow}`;
        if (vistos.has(clase)) {
          resto.push(o);
          return;
        }
        vistos.add(clase);
        pendientes.push(new Set([o]));
      });
      for (let i = 0; i < resto.length; i += 14) pendientes.push(new Set(resto.slice(i, i + 14)));
      const seguir = () => {
        cola.current = pendientes;
      };
      // Con el grupo oculto no contaría sus luces y habría que compilar otra vez al enseñarlo.
      grupo.visible = true;
      const compilado = gl.compileAsync(scene, camera);
      grupo.visible = false;
      compilado.then(seguir, seguir);
    }
    if (!cola.current) return;
    const turno = cola.current.shift();
    if (!turno) {
      fin.current = true;
      grupo.visible = true;
      alListo();
      return;
    }
    const antes: [THREE.Object3D, boolean, boolean, number][] = [];
    grupo.traverse((o) => {
      antes.push([o, o.visible, o.frustumCulled, o.layers.mask]);
      o.visible = true;
      if (o instanceof THREE.Light) return;
      if (turno.has(o)) o.frustumCulled = false;
      else o.layers.set(31);
    });
    gl.render(scene, camera);
    for (const [o, visible, recorta, capas] of antes) {
      o.visible = visible;
      o.frustumCulled = recorta;
      o.layers.mask = capas;
    }
  });
  return null;
}
