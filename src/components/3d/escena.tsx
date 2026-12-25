"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import * as THREE from "three";
import { guion, llegada, momento, tramo } from "../guion";
import { Central, CentralCableada, Detector, Movil, Onda, Pulsador, Sirena } from "./equipos";
import { Estudio } from "./estudio";

type Vector = [number, number, number];
type Material = THREE.MeshStandardMaterial;

const { lerp } = THREE.MathUtils;

// El scroll va a saltos; la escena lo sigue con un poco de inercia.
const suave = { s: 0 };
function Seguimiento() {
  useEffect(() => {
    suave.s = momento.s;
  }, []);
  useFrame((_, delta) => {
    suave.s += (momento.s - suave.s) * (1 - Math.exp(-9 * Math.min(delta, 0.1)));
  }, -1);
  return null;
}

/** Hueco libre junto al texto: a la derecha en pantallas anchas, arriba en el móvil. */
function useHueco() {
  const { width, height } = useThree((estado) => estado.viewport);
  const ancha = width > height;
  return ancha
    ? { ancha, x: width * 0.22, y: 0, escala: Math.min(1, width / 7) }
    : { ancha, x: 0, y: height * 0.2, escala: Math.min(0.85, width / 3.5, height * 0.14) };
}

/** Un equipo: llega girando desde el fondo, se queda mientras se lee y sale hacia arriba. */
function Acto({ n, giro, escala, seQueda = false, children }: {
  n: number;
  giro: Vector;
  escala: number;
  seQueda?: boolean;
  children: ReactNode;
}) {
  const ref = useRef<THREE.Group>(null);
  const hueco = useHueco();
  useFrame(({ clock }) => {
    const g = ref.current;
    if (!g) return;
    const { s } = suave;
    const h = llegada(n);
    const falta = 1 - tramo(h - 0.85, h, s);
    const sale = seQueda ? 0 : tramo(h + 0.75, h + 1.5, s);
    g.visible = falta < 1 && sale < 1;
    if (!g.visible) return;
    const quieto = Math.sin(clock.elapsedTime * 0.7 + n);
    // Mientras está en su sitio sigue girando un poco con el scroll.
    const deriva = (s - h - 0.35) * 0.22;
    g.position.set(hueco.x + falta * 0.8, hueco.y - falta * 4 + sale * 4 + quieto * 0.035, falta * -3 + sale);
    g.rotation.set(giro[0] + falta * 0.9 - sale * 0.7, giro[1] - falta * 1.6 + deriva, giro[2] + falta * 0.3 + quieto * 0.015);
    g.scale.setScalar(escala * hueco.escala);
  });
  return <group ref={ref}>{children}</group>;
}

function crearNube() {
  const lienzo = document.createElement("canvas");
  lienzo.width = lienzo.height = 128;
  const c = lienzo.getContext("2d")!;
  const degradado = c.createRadialGradient(64, 64, 0, 64, 64, 64);
  degradado.addColorStop(0, "rgba(255,255,255,1)");
  degradado.addColorStop(0.45, "rgba(255,255,255,0.45)");
  degradado.addColorStop(1, "rgba(255,255,255,0)");
  c.fillStyle = degradado;
  c.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(lienzo);
}

const VOLUTAS = 44;
// Valores repartidos sin azar, para que el humo sea siempre el mismo.
const reparto = (i: number, k: number) => (i * k) % 1;

/** Humo que sube y se abre al tocar el detector. */
function Humo() {
  const ref = useRef<THREE.Group>(null);
  const nube = useMemo(() => crearNube(), []);
  useFrame(({ clock }) => {
    const g = ref.current;
    if (!g) return;
    const cantidad = tramo(...guion.humo, suave.s) * (1 - tramo(...guion.seVaElHumo, suave.s));
    g.visible = cantidad > 0.01;
    if (!g.visible) return;
    g.children.forEach((hijo, i) => {
      const voluta = hijo as THREE.Sprite;
      const t = (clock.elapsedTime * 0.16 + i / VOLUTAS) % 1;
      const lado = reparto(i, 0.618) * 2 - 1;
      const abre = tramo(0.55, 1, t);
      voluta.position.set(
        lado * (0.18 + t * 0.3 + abre * 1.3) + Math.sin(t * 7 + i) * 0.12,
        -3.4 + 3.2 * (1 - (1 - t) ** 1.6),
        (reparto(i, 0.381) - 0.35) * 1.3,
      );
      voluta.scale.setScalar(0.5 + t * 1.5);
      voluta.material.rotation = i + t * 1.5;
      // Se aclara al abrirse, para no tapar el detector.
      voluta.material.opacity = Math.sin(Math.PI * t) * 0.26 * (1 - abre * 0.45) * cantidad;
    });
  });
  return (
    <group ref={ref} visible={false}>
      {Array.from({ length: VOLUTAS }, (_, i) => (
        <sprite key={i}>
          <spriteMaterial map={nube} color={i % 3 ? "#8b9193" : "#c3c8c9"} transparent depthWrite={false} depthTest={false} opacity={0} />
        </sprite>
      ))}
    </group>
  );
}

/** El detector abre la historia y es también el primer equipo. Se ve desde abajo, como en el techo. */
function ActoDetector() {
  const sitio = useRef<THREE.Group>(null);
  const cuerpo = useRef<THREE.Group>(null);
  const luz = useRef<Material>(null);
  const halo = useRef<THREE.SpriteMaterial>(null);
  const resplandor = useRef<THREE.SpriteMaterial>(null);
  const nube = useMemo(() => crearNube(), []);
  const hueco = useHueco();
  useFrame(({ clock }) => {
    if (!sitio.current || !cuerpo.current || !luz.current || !halo.current) return;
    const { s } = suave;
    const t = clock.elapsedTime;
    const baja = tramo(0.1, 0.95, s);
    const sale = tramo(1.75, 2.5, s);
    sitio.current.visible = sale < 1;
    const portada = hueco.ancha ? 1.38 : 1.25;
    sitio.current.position.set(
      hueco.x * lerp(1.1, 1, baja),
      lerp(hueco.ancha ? 0.05 : hueco.y * 1.2, hueco.ancha ? 0.65 : hueco.y * 1.35, baja) + sale * 4,
      0,
    );
    sitio.current.scale.setScalar(hueco.escala * lerp(portada, 1.25, baja));
    cuerpo.current.rotation.set(lerp(2.12, 2.3, baja) + Math.sin(t * 0.5) * 0.03, 0, lerp(0.3, 0, baja) + Math.sin(t * 0.4) * 0.03);
    // En reposo, un destello breve cada tres segundos. Con humo, fija.
    const encendida = s > guion.detecta || t % 3 < 0.18;
    luz.current.emissiveIntensity = encendida ? 4 : 0;
    halo.current.opacity = encendida ? 0.9 : 0;
    // El destello tiñe la oscuridad de alrededor.
    if (resplandor.current) resplandor.current.opacity += ((encendida ? 0.5 : 0) - resplandor.current.opacity) * 0.12;
  });
  return (
    <group ref={sitio}>
      <sprite position={[0, 0, -2]} scale={6.5} renderOrder={-1}>
        <spriteMaterial ref={resplandor} map={nube} color="#d3141a" transparent depthWrite={false} opacity={0} />
      </sprite>
      <group ref={cuerpo}>
        <Detector luz={luz} />
        <sprite position={[0, 0.84, 0.64]} scale={0.62} renderOrder={2}>
          <spriteMaterial ref={halo} map={nube} color="#ff1f1a" transparent depthWrite={false} depthTest={false} opacity={0} />
        </sprite>
      </group>
      <Humo />
    </group>
  );
}

function ActoPulsador() {
  const tecla = useRef<THREE.Mesh>(null);
  const luz = useRef<Material>(null);
  useFrame(() => {
    if (!tecla.current || !luz.current) return;
    const pulsado = tramo(...guion.pulsa, suave.s);
    tecla.current.position.z = pulsado * -0.024;
    tecla.current.scale.setScalar(1 - pulsado * 0.07);
    luz.current.emissiveIntensity = 0.1 + pulsado * 5;
  });
  return (
    <Acto n={2} giro={[0.06, -0.42, 0.04]} escala={1.45}>
      <Pulsador tecla={tecla} luz={luz} />
    </Acto>
  );
}

function ActoCentral() {
  const [alarma, setAlarma] = useState(false);
  useFrame(() => {
    const salta = suave.s > guion.salta;
    if (salta !== alarma) setAlarma(salta);
  });
  return (
    <Acto n={3} giro={[0.04, -0.34, 0]} escala={1.12}>
      <CentralCableada alarma={alarma} />
    </Acto>
  );
}

function ActoSirena() {
  const luz = useRef<Material>(null);
  const ondas = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!luz.current || !ondas.current) return;
    const t = clock.elapsedTime;
    // Un pulso lento por segundo: los destellos rápidos pueden provocar crisis epilépticas.
    luz.current.emissiveIntensity = 1.4 + Math.sin(t * Math.PI * 2) * 0.9;
    const suena = tramo(5.7, 6.1, suave.s) * (1 - tramo(6.8, 7.1, suave.s));
    ondas.current.children.forEach((onda, i, { length }) => {
      const p = (t * 0.4 + i / length) % 1;
      onda.scale.set(1 + p * 2.4, 1 + p * 2.4, 1);
      ((onda.children[0] as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = (1 - p) ** 1.5 * 0.75 * suena;
    });
  });
  return (
    <Acto n={4} giro={[0.05, -0.38, -0.05]} escala={1.15}>
      <Sirena luz={luz} />
      <group ref={ondas} position={[0, 0, 0.1]}>
        {[0, 1, 2, 3].map((i) => (
          <group key={i}>
            <Onda />
          </group>
        ))}
      </group>
    </Acto>
  );
}

function ActoAviso() {
  const { ancha } = useHueco();
  const movil = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!movil.current) return;
    // El móvil se adelanta y vibra un momento cuando llega el aviso.
    const p = tramo(guion.avisa - 0.45, guion.avisa, suave.s);
    const vibra = Math.sin(Math.PI * tramo(guion.avisa - 0.1, guion.avisa + 0.25, suave.s));
    movil.current.position.set(lerp(1.6, 0.78, p), lerp(-2.6, ancha ? -0.1 : 0.5, p), 0.9);
    movil.current.rotation.set(0, -0.12, lerp(-0.6, -0.08, p) + Math.sin(clock.elapsedTime * 45) * 0.012 * vibra);
  });
  return (
    <Acto n={5} giro={[0.03, -0.16, 0]} escala={1.05} seQueda>
      <group position={[-0.5, 0.25, -0.3]} rotation={[0, 0.3, 0]}>
        <Central />
      </group>
      <group ref={movil} scale={ancha ? 1 : 0.8}>
        <Movil />
      </group>
    </Acto>
  );
}

function ConRaton({ children }: { children: ReactNode }) {
  const ref = useRef<THREE.Group>(null);
  const raton = useRef({ x: 0, y: 0 });
  useEffect(() => {
    const mover = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      raton.current = { x: (e.clientX / innerWidth) * 2 - 1, y: (e.clientY / innerHeight) * 2 - 1 };
    };
    addEventListener("pointermove", mover, { passive: true });
    return () => removeEventListener("pointermove", mover);
  }, []);
  useFrame((_, delta) => {
    if (!ref.current) return;
    const k = 1 - Math.exp(-4 * delta);
    ref.current.rotation.y += (raton.current.x * 0.09 - ref.current.rotation.y) * k;
    ref.current.rotation.x += (raton.current.y * 0.06 - ref.current.rotation.x) * k;
  });
  return <group ref={ref}>{children}</group>;
}

/**
 * Prepara los equipos mientras el lienzo aún no se ve: compila en segundo plano y luego dibuja
 * un material por fotograma. Todo de golpe daría un tirón al bajar por la página.
 */
function Preparar({ alListo }: { alListo: () => void }) {
  const cuadros = useRef(0);
  const cola = useRef<THREE.Object3D[] | null>(null);
  const fin = useRef(false);
  useFrame(({ gl, scene, camera }) => {
    const grupo = scene.getObjectByName("equipos");
    if (fin.current || !grupo) return;
    // Los primeros fotogramas crean los reflejos del estudio, de los que dependen los materiales.
    if (++cuadros.current === 4) {
      const vistos = new Set<unknown>();
      const pendientes: THREE.Object3D[] = [];
      grupo.traverse((o) => {
        const { material } = o as THREE.Mesh;
        if (!material || vistos.has(material)) return;
        vistos.add(material);
        pendientes.push(o);
      });
      const seguir = () => {
        cola.current = pendientes;
      };
      gl.compileAsync(scene, camera).then(seguir, seguir);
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
      if (o === turno) o.frustumCulled = false;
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

export default function Escena({ alListo }: { alListo: () => void }) {
  const caja = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  const [preparada, setPreparada] = useState(false);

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
        frameloop={visible || !preparada ? "always" : "never"}
        camera={{ position: [0, 0, 9.2], fov: 27 }}
        gl={{ antialias: true, alpha: true }}
        style={{ pointerEvents: "none" }}
      >
        <Seguimiento />
        <Estudio />
        <group name="equipos" visible={false}>
        <ConRaton>
          <ActoDetector />
          <ActoPulsador />
          <ActoCentral />
          <ActoSirena />
          <ActoAviso />
        </ConRaton>
        </group>
        <Preparar
          alListo={() => {
            setPreparada(true);
            alListo();
          }}
        />
      </Canvas>
    </div>
  );
}
