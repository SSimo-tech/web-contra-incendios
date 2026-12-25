"use client";

// La empresa como maqueta abierta. El scroll (GSAP) mueve los valores de "acto" y aquí se dibujan.
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState, type ReactNode, type Ref } from "react";
import * as THREE from "three";
import { abrirPaso, acto, paso, suave } from "../salvado";
import { CentralCableada, Detector, Onda, Pulsador, Sirena } from "./equipos";
import { Estudio } from "./estudio";

type Vector = [number, number, number];
const { lerp } = THREE.MathUtils;

const FONDO = -2;
const PUERTA = { x: 4.95, ancho: 1.7, alto: 2.3 };
const FUEGO: Vector = [0.5, 0.82, 0.2];
const TECHO = 2.95;
const FOV = 24;

const Pared = () => <meshStandardMaterial color="#b4bcbf" roughness={0.9} />;
const Claro = () => <meshStandardMaterial color="#e6e9e8" roughness={0.85} />;
const Oscuro = () => <meshStandardMaterial color="#2b3034" roughness={0.6} />;
const Carton = () => <meshStandardMaterial color="#c2a27c" roughness={0.95} />;

function Caja({ en, mide, children }: { en: Vector; mide: Vector; children: ReactNode }) {
  return (
    <mesh position={en} castShadow receiveShadow>
      <boxGeometry args={mide} />
      {children}
    </mesh>
  );
}

function crearRotulo(texto: string, ancho: number, alto: number, tinta: string, fondo?: string) {
  const lienzo = document.createElement("canvas");
  lienzo.width = ancho;
  lienzo.height = alto;
  const c = lienzo.getContext("2d")!;
  if (fondo) {
    c.fillStyle = fondo;
    c.fillRect(0, 0, ancho, alto);
  }
  c.fillStyle = tinta;
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.font = `800 ${alto * 0.62}px ${getComputedStyle(document.body).fontFamily}`;
  c.fillText(texto, ancho / 2, alto * 0.54, ancho * 0.92);
  const textura = new THREE.CanvasTexture(lienzo);
  textura.colorSpace = THREE.SRGBColorSpace;
  textura.anisotropy = 8;
  return textura;
}

/** Nave con techo en dientes de sierra, como la que arde en la sección anterior, sin la fachada de delante. */
function Edificio() {
  const muro = useMemo(() => {
    const izquierda = PUERTA.x - PUERTA.ancho / 2;
    const derecha = PUERTA.x + PUERTA.ancho / 2;
    const forma = new THREE.Shape();
    forma.moveTo(-6, 0);
    forma.lineTo(izquierda, 0);
    forma.lineTo(izquierda, PUERTA.alto);
    forma.lineTo(derecha, PUERTA.alto);
    forma.lineTo(derecha, 0);
    forma.lineTo(6, 0);
    const paso = 8.6 / 4;
    for (let i = 0; i < 4; i++) {
      forma.lineTo(6 - i * paso, TECHO);
      forma.lineTo(6 - (i + 1) * paso, TECHO + 0.62);
    }
    forma.lineTo(-2.6, 3.35);
    forma.lineTo(-6, 3.35);
    return new THREE.ExtrudeGeometry(forma, { depth: 0.15, bevelEnabled: false });
  }, []);
  const rotulo = useMemo(() => crearRotulo("TU NEGOCIO", 1024, 160, "#17191b"), []);
  const salida = useMemo(() => crearRotulo("SALIDA  →", 640, 160, "#ffffff", "#00804a"), []);
  return (
    <group>
      <mesh geometry={muro} position={[0, 0, FONDO - 0.15]} receiveShadow castShadow>
        <Pared />
      </mesh>
      <Caja en={[0, -0.11, 0]} mide={[12.3, 0.22, 4.3]}><meshStandardMaterial color="#d5dad9" roughness={0.8} /></Caja>
      <Caja en={[-6.07, 1.67, -0.3]} mide={[0.14, 3.35, 3.7]}><Claro /></Caja>
      <Caja en={[6.07, 1.2, -0.9]} mide={[0.14, 2.4, 2.5]}><Claro /></Caja>
      <Caja en={[-2.6, 1.25, -0.9]} mide={[0.1, 2.5, 2.2]}><Claro /></Caja>
      {/* Vigas de las que cuelgan los detectores */}
      {[-1.65, 0.5, 2.65].map((x) => (
        <Caja key={x} en={[x, TECHO, -0.75]} mide={[0.09, 0.12, 2.5]}><Claro /></Caja>
      ))}
      <Caja en={[-4.3, 3.1, -0.95]} mide={[3.3, 0.08, 0.1]}><Claro /></Caja>
      <mesh position={[-4.4, 2.5, FONDO + 0.012]}>
        <planeGeometry args={[2.3, 0.36]} />
        <meshBasicMaterial map={rotulo} transparent />
      </mesh>
      {/* Ventanas */}
      {[-5.3, -3.5].map((x) => (
        <group key={x} position={[x, 1.65, FONDO + 0.02]}>
          <Caja en={[0, 0, 0]} mide={[0.95, 0.85, 0.05]}><Claro /></Caja>
          <mesh position={[0, 0, 0.03]}>
            <planeGeometry args={[0.83, 0.73]} />
            <meshStandardMaterial color="#26323c" roughness={0.15} metalness={0.4} />
          </mesh>
        </group>
      ))}
      {/* Puerta de emergencia: detrás está la noche */}
      <mesh position={[PUERTA.x, 1.24, FONDO - 0.62]}>
        <planeGeometry args={[2.1, 2.6]} />
        <meshBasicMaterial color="#17191b" toneMapped={false} />
      </mesh>
      <mesh position={[PUERTA.x, PUERTA.alto + 0.3, FONDO + 0.05]}>
        <planeGeometry args={[1.3, 0.325]} />
        <meshBasicMaterial map={salida} toneMapped={false} />
      </mesh>
      <Hojas />
    </group>
  );
}

function Hojas() {
  const izquierda = useRef<THREE.Group>(null);
  const derecha = useRef<THREE.Group>(null);
  useFrame(() => {
    const abre = suave(0.38, 0.6, acto.sale) * 1.75;
    if (izquierda.current) izquierda.current.rotation.y = abre;
    if (derecha.current) derecha.current.rotation.y = -abre;
  });
  const media = PUERTA.ancho / 2;
  return (
    <>
      {([[izquierda, -1], [derecha, 1]] as const).map(([ref, lado]) => (
        <group key={lado} ref={ref} position={[PUERTA.x + lado * media, 0, FONDO - 0.1]}>
          <Caja en={[(-lado * media) / 2, PUERTA.alto / 2, 0]} mide={[media - 0.02, PUERTA.alto - 0.02, 0.06]}>
            <meshStandardMaterial color="#00804a" roughness={0.5} />
          </Caja>
          <Caja en={[(-lado * media) / 2, 1.05, 0.07]} mide={[media * 0.8, 0.07, 0.06]}><Claro /></Caja>
        </group>
      ))}
    </>
  );
}

const flecha = () => {
  const f = new THREE.Shape();
  [[-0.26, -0.07], [0.04, -0.07], [0.04, -0.19], [0.3, 0], [0.04, 0.19], [0.04, 0.07], [-0.26, 0.07]].forEach(([x, y], i) => (i ? f.lineTo(x, y) : f.moveTo(x, y)));
  return new THREE.ShapeGeometry(f);
};

/** Flechas del suelo hacia la salida: se encienden una tras otra, hacia la derecha. */
function Ruta() {
  const ref = useRef<THREE.Group>(null);
  const forma = useMemo(() => flecha(), []);
  useFrame(({ clock }) => {
    const activa = Math.max(acto.alarma, suave(0, 0.05, paso.q));
    ref.current?.children.forEach((hijo, i) => {
      const onda = 0.5 + 0.5 * Math.sin(clock.elapsedTime * 3.2 - i * 0.9);
      ((hijo as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = 0.16 + activa * (0.25 + 0.55 * onda);
    });
  });
  return (
    <group ref={ref}>
      {Array.from({ length: 8 }, (_, i) => (
        <mesh key={i} geometry={forma} position={[-2 + i * 0.92, 0.012, 1.35]} rotation={[-Math.PI / 2, 0, 0]}>
          <meshBasicMaterial color="#00804a" transparent depthWrite={false} toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
}

const cajas: [x: number, y: number, ancho: number, alto: number, tono: number][] = [];
for (let balda = 0; balda < 3; balda++)
  for (let i = 0, x = -2.32; i < 4; i++) {
    const ancho = 0.3 + ((i * 7 + balda * 5) % 4) * 0.05;
    cajas.push([x + ancho / 2, 0.16 + balda * 0.72, ancho, 0.3 + ((i * 3 + balda * 2) % 3) * 0.1, (i + balda) % 3]);
    x += ancho + 0.08;
  }

function Muebles() {
  return (
    <group>
      {/* Estantería con género */}
      {[-2.4, -0.5].map((x) => [-1.85, -1.3].map((z) => <Caja key={`${x}${z}`} en={[x, 1.15, z]} mide={[0.05, 2.3, 0.05]}><Oscuro /></Caja>))}
      {[0.13, 0.85, 1.57].map((y) => <Caja key={y} en={[-1.45, y, -1.57]} mide={[1.95, 0.05, 0.6]}><Oscuro /></Caja>)}
      {cajas.map(([x, y, ancho, alto, tono], i) => (
        <Caja key={i} en={[x, y + alto / 2, -1.55]} mide={[ancho, alto, 0.42]}>{tono ? <Carton /> : <Claro />}</Caja>
      ))}
      {/* Palé */}
      <Caja en={[-1.75, 0.07, 0.45]} mide={[1, 0.12, 0.8]}><Carton /></Caja>
      <Caja en={[-1.98, 0.38, 0.45]} mide={[0.48, 0.5, 0.7]}><Carton /></Caja>
      <Caja en={[-1.48, 0.33, 0.45]} mide={[0.44, 0.4, 0.7]}><Claro /></Caja>
      <Caja en={[-1.85, 0.8, 0.45]} mide={[0.5, 0.34, 0.6]}><Carton /></Caja>
      {/* Banco de trabajo con la regleta que falla */}
      <Caja en={[0.5, 0.74, 0.1]} mide={[1.5, 0.07, 0.7]}><Claro /></Caja>
      {[-0.17, 1.17].map((x) => <Caja key={x} en={[x, 0.36, 0.1]} mide={[0.07, 0.72, 0.6]}><Oscuro /></Caja>)}
      <Caja en={[0.5, 0.8, 0.2]} mide={[0.42, 0.06, 0.12]}><Claro /></Caja>
      <Caja en={[0.02, 0.88, -0.02]} mide={[0.3, 0.2, 0.3]}><Oscuro /></Caja>
      {/* Oficina */}
      <Caja en={[-4.6, 0.74, -0.9]} mide={[1.7, 0.06, 0.75]}><Claro /></Caja>
      {[-5.4, -3.8].map((x) => <Caja key={x} en={[x, 0.36, -0.9]} mide={[0.06, 0.72, 0.7]}><Oscuro /></Caja>)}
      <Caja en={[-4.7, 1.1, -1.05]} mide={[0.75, 0.46, 0.04]}><Oscuro /></Caja>
      <Caja en={[-4.7, 0.82, -1.07]} mide={[0.08, 0.14, 0.06]}><Oscuro /></Caja>
      <mesh position={[-4.7, 1.1, -1.028]}>
        <planeGeometry args={[0.69, 0.4]} />
        <meshBasicMaterial color="#7fa6bd" />
      </mesh>
      <Caja en={[-3.05, 0.55, -1.6]} mide={[0.6, 1.1, 0.55]}><Oscuro /></Caja>
    </group>
  );
}

/** Persona de maqueta. Camina según lo que avanza, así que también anda hacia atrás al subir. */
function Persona({ ropa, ruta, avance, children }: {
  ropa: string;
  ruta: Vector[];
  avance: () => number;
  children?: ReactNode;
}) {
  const ref = useRef<THREE.Group>(null);
  const cuerpo = useRef<THREE.Group>(null);
  const curva = useMemo(() => new THREE.CatmullRomCurve3(ruta.map((p) => new THREE.Vector3(...p)), false, "centripetal"), [ruta]);
  const largo = useMemo(() => curva.getLength(), [curva]);
  const mira = useMemo(() => new THREE.Vector3(), []);
  useFrame(({ clock }) => {
    const g = ref.current;
    if (!g || !cuerpo.current) return;
    const t = THREE.MathUtils.clamp(avance(), 0, 1);
    curva.getPointAt(t, g.position);
    g.visible = g.position.z > FONDO - 0.6;
    curva.getTangentAt(t, mira);
    const anda = suave(0, 0.04, t) * (1 - suave(0.96, 1, t));
    g.rotation.y = Math.atan2(mira.x, mira.z);
    const zancada = Math.sin(t * largo * 5.2) * 0.62 * anda;
    const [piernaA, piernaB, brazoA, brazoB] = cuerpo.current.children;
    piernaA.rotation.x = zancada;
    piernaB.rotation.x = -zancada;
    brazoA.rotation.x = -zancada * 0.9;
    brazoB.rotation.x = children ? -1.05 : zancada * 0.9;
    cuerpo.current.position.y = Math.abs(Math.cos(t * largo * 5.2)) * 0.035 * anda + Math.sin(clock.elapsedTime * 1.6 + largo) * 0.004;
    cuerpo.current.rotation.x = anda * 0.1;
  });
  const extremidad = (x: number, y: number, largoHueso: number, r: number, color: string, extra?: ReactNode) => (
    <group position={[x, y, 0]}>
      <mesh position={[0, -largoHueso / 2, 0]} castShadow>
        <capsuleGeometry args={[r, largoHueso - r * 2, 6, 12]} />
        <meshStandardMaterial color={color} roughness={0.8} />
      </mesh>
      {extra}
    </group>
  );
  return (
    <group ref={ref}>
      <group ref={cuerpo}>
        {extremidad(-0.085, 0.8, 0.78, 0.082, "#2b3034", <Pie />)}
        {extremidad(0.085, 0.8, 0.78, 0.082, "#2b3034", <Pie />)}
        {extremidad(-0.225, 1.22, 0.56, 0.05, ropa)}
        {extremidad(0.225, 1.22, 0.56, 0.05, ropa, children)}
        <mesh position={[0, 1, 0]} scale={[1, 1, 0.72]} castShadow>
          <capsuleGeometry args={[0.175, 0.3, 8, 20]} />
          <meshStandardMaterial color={ropa} roughness={0.8} />
        </mesh>
        <mesh position={[0, 1.47, 0]} castShadow>
          <sphereGeometry args={[0.125, 24, 16]} />
          <meshStandardMaterial color="#d9b89c" roughness={0.8} />
        </mesh>
      </group>
    </group>
  );
}

const Pie = () => (
  <mesh position={[0, -0.745, 0.05]} scale={[1, 0.62, 1.7]} castShadow>
    <sphereGeometry args={[0.085, 16, 12]} />
    <meshStandardMaterial color="#17191b" roughness={0.7} />
  </mesh>
);

function Extintor() {
  return (
    <group>
      <mesh castShadow>
        <capsuleGeometry args={[0.095, 0.32, 8, 24]} />
        <meshPhysicalMaterial color="#c30d18" roughness={0.3} clearcoat={1} />
      </mesh>
      <mesh position={[0, 0.02, 0]}>
        <cylinderGeometry args={[0.097, 0.097, 0.12, 24]} />
        <Claro />
      </mesh>
      <Caja en={[0, 0.3, 0.02]} mide={[0.05, 0.07, 0.16]}><Oscuro /></Caja>
      <mesh position={[0, 0.24, 0.14]} rotation={[1.9, 0, 0]}>
        <cylinderGeometry args={[0.018, 0.04, 0.22, 12]} />
        <Oscuro />
      </mesh>
    </group>
  );
}

const rutaA: Vector[] = [[-4.1, 0, 0], [-3.2, 0, 0.95], [-1.4, 0, 1.35], [2.6, 0, 1.3], [4.5, 0, 0.5], [4.95, 0, -1.2], [4.95, 0, -3]];
const rutaB: Vector[] = [[-0.75, 0, 1.05], [0.6, 0, 1.25], [2.8, 0, 1.05], [4.6, 0, 0.2], [4.95, 0, -1.3], [4.95, 0, -3]];
const rutaC: Vector[] = [[2.2, 0, 0.7], [2.75, 0, -0.5], [3.02, 0, -1.35], [2.9, 0, -0.5], [2.3, 0, 0.12], [1.72, 0, 0.2]];
const COGE = 0.45;

function Gente() {
  const enPared = useRef<THREE.Group>(null);
  const enMano = useRef<THREE.Group>(null);
  useFrame(() => {
    const cogido = acto.acude > COGE;
    if (enPared.current) enPared.current.visible = !cogido;
    if (enMano.current) enMano.current.visible = cogido;
  });
  return (
    <>
      <Persona ropa="#53707f" ruta={rutaA} avance={() => acto.sale} />
      <Persona ropa="#e3a32c" ruta={rutaB} avance={() => acto.sale * 1.2 - 0.02} />
      <Persona ropa="#eef0ef" ruta={rutaC} avance={() => acto.acude}>
        <group ref={enMano} visible={false} position={[-0.12, -0.56, 0.02]} rotation={[1.05, 0, 0]}>
          <Extintor />
        </group>
      </Persona>
      <group ref={enPared} position={[3.02, 0.85, FONDO + 0.14]}>
        <Extintor />
      </group>
    </>
  );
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
const reparto = (i: number, k: number) => (i * k) % 1;

/** Humo que sube del banco, toca el detector y se abre bajo el techo; y el polvo del extintor. */
function Nubes() {
  const nube = useMemo(() => crearNube(), []);
  const humo = useRef<THREE.Group>(null);
  const polvo = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!humo.current || !polvo.current) return;
    const t0 = clock.elapsedTime;
    humo.current.visible = acto.humo > 0.01;
    humo.current.children.forEach((hijo, i, { length }) => {
      const v = hijo as THREE.Sprite;
      const t = (t0 * 0.17 + i / length) % 1;
      const lado = reparto(i, 0.618) * 2 - 1;
      const abre = suave(0.5, 1, t);
      // Al principio el humo no llega al techo.
      const sube = Math.min(1, 0.35 + acto.humo * 0.9);
      v.position.set(
        FUEGO[0] + lado * (0.06 + t * 0.2 + abre * 0.95) + Math.sin(t * 7 + i) * 0.06,
        FUEGO[1] + 1.85 * (1 - (1 - t) ** 1.7) * sube,
        FUEGO[2] + (reparto(i, 0.381) - 0.5) * (0.2 + abre * 1.1),
      );
      v.scale.setScalar(0.22 + t * 0.85);
      v.material.opacity = Math.sin(Math.PI * t) * 0.34 * acto.humo;
    });
    polvo.current.visible = acto.chorro > 0.01;
    polvo.current.children.forEach((hijo, i, { length }) => {
      const v = hijo as THREE.Sprite;
      const t = (t0 * 0.95 + i / length) % 1;
      const lado = reparto(i, 0.618) * 2 - 1;
      v.position.set(
        lerp(1.36, FUEGO[0] - 0.15, Math.min(1, t * 1.25)) - Math.max(0, t - 0.8) * lado * 1.4,
        lerp(1.12, FUEGO[1] + 0.12, Math.min(1, t * 1.25)) + (reparto(i, 0.27) - 0.35) * t * 0.5 + Math.max(0, t - 0.7) * 0.7,
        FUEGO[2] + 0.1 + (reparto(i, 0.381) - 0.5) * t * 0.7,
      );
      v.scale.setScalar(0.09 + t * 0.75);
      v.material.opacity = (1 - t) ** 0.6 * Math.min(1, t * 12) * 0.62 * acto.chorro;
    });
  });
  return (
    <>
      <group ref={humo} visible={false}>
        {Array.from({ length: 40 }, (_, i) => (
          <sprite key={i} renderOrder={3}>
            <spriteMaterial map={nube} color={i % 3 ? "#474d50" : "#6d7477"} transparent depthWrite={false} opacity={0} />
          </sprite>
        ))}
      </group>
      <group ref={polvo} visible={false}>
        {Array.from({ length: 34 }, (_, i) => (
          <sprite key={i} renderOrder={5}>
            <spriteMaterial map={nube} color="#ffffff" transparent depthWrite={false} opacity={0} toneMapped={false} />
          </sprite>
        ))}
      </group>
    </>
  );
}

const LLAMA_V = `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const LLAMA_F = `
varying vec2 vUv;
uniform float tiempo, cantidad;
float azar(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float ruido(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(azar(i), azar(i + vec2(1, 0)), f.x), mix(azar(i + vec2(0, 1)), azar(i + vec2(1, 1)), f.x), f.y);
}
float nubes(vec2 p) { return ruido(p) * 0.55 + ruido(p * 2.1 + 9.0) * 0.3 + ruido(p * 4.3 + 21.0) * 0.15; }
void main() {
  vec2 p = vec2(vUv.x * 2.0 - 1.0, vUv.y);
  float alto = p.y / max(0.02, 0.3 + 0.62 * cantidad);
  p.x += (nubes(vec2(p.x * 1.6, p.y * 3.0 - tiempo * 1.9)) - 0.5) * 1.1 * p.y;
  float n = nubes(vec2(p.x * 3.4, p.y * 3.2 - tiempo * 2.7));
  float ancho = 0.62 * (0.35 + 0.65 * cantidad) * (1.0 - 0.72 * alto) * smoothstep(-0.12, 0.12, p.y);
  float t = (1.0 - abs(p.x) / max(0.001, ancho)) * 1.15 + n * 1.25 - 0.72 - alto * 0.75;
  t *= smoothstep(1.25, 0.7, alto);
  vec3 c = mix(vec3(0.85, 0.1, 0.0), vec3(1.0, 0.42, 0.03), smoothstep(0.05, 0.4, t));
  c = mix(c, vec3(1.0, 0.8, 0.3), smoothstep(0.35, 0.8, t));
  c = mix(c, vec3(1.0, 0.96, 0.8), smoothstep(0.8, 1.2, t));
  gl_FragColor = vec4(c, smoothstep(0.0, 0.18, t) * smoothstep(0.0, 0.08, cantidad));
  #include <colorspace_fragment>
}`;

function Llama() {
  const malla = useRef<THREE.Mesh>(null);
  const luz = useRef<THREE.PointLight>(null);
  const uniformes = useMemo(() => ({ tiempo: { value: 0 }, cantidad: { value: 0 } }), []);
  useFrame(({ clock }) => {
    if (!malla.current || !luz.current) return;
    const { uniforms } = malla.current.material as THREE.ShaderMaterial;
    uniforms.tiempo.value = clock.elapsedTime;
    uniforms.cantidad.value = acto.fuego;
    malla.current.visible = acto.fuego > 0.01;
    luz.current.intensity = acto.fuego * (7 + Math.sin(clock.elapsedTime * 9) * 0.8 + Math.sin(clock.elapsedTime * 5.3));
  });
  return (
    <group position={FUEGO}>
      <mesh ref={malla} position={[0, 0.52, 0]} renderOrder={4} visible={false}>
        <planeGeometry args={[0.95, 1.1]} />
        <shaderMaterial vertexShader={LLAMA_V} fragmentShader={LLAMA_F} uniforms={uniformes} transparent depthWrite={false} />
      </mesh>
      <pointLight ref={luz} position={[0, 0.4, 0.35]} color="#ff7a22" distance={5} decay={1.8} intensity={0} />
    </group>
  );
}

type RefLuz = Ref<THREE.MeshStandardMaterial>;
const DetectorColgado = ({ en, luz }: { en: Vector; luz?: RefLuz }) => (
  <group position={en} rotation={[Math.PI - 0.12, 0, 0]} scale={0.27}>
    <Detector luz={luz} />
  </group>
);

/** El aviso corre por el cable del detector a la central y de la central a las sirenas. */
function Cable() {
  const rojo = useRef<THREE.Mesh>(null);
  const [gris, activo] = useMemo(() => {
    const puntos: Vector[] = [[0.5, 2.78, 0.2], [0.5, 2.86, -0.6], [0.5, 2.82, -1.9], [0.7, 2.7, -1.95], [1.9, 2.7, -1.95], [1.9, 2.1, -1.95], [1.98, 2.1, -1.95], [1.98, 2.7, -1.93], [3.6, 2.7, -1.93], [3.6, 2.4, -1.93]];
    const curva = new THREE.CurvePath<THREE.Vector3>();
    for (let i = 1; i < puntos.length; i++) curva.add(new THREE.LineCurve3(new THREE.Vector3(...puntos[i - 1]), new THREE.Vector3(...puntos[i])));
    return [new THREE.TubeGeometry(curva as unknown as THREE.Curve<THREE.Vector3>, 220, 0.013, 6), new THREE.TubeGeometry(curva as unknown as THREE.Curve<THREE.Vector3>, 220, 0.026, 8)];
  }, []);
  useFrame(() => {
    if (!rojo.current) return;
    rojo.current.visible = acto.senal > 0.01;
    rojo.current.geometry.setDrawRange(0, Math.floor(acto.senal * 220) * 8 * 6);
  });
  return (
    <>
      <mesh geometry={gris}><Claro /></mesh>
      <mesh ref={rojo} geometry={activo} visible={false}><meshBasicMaterial color="#ff1f1a" toneMapped={false} /></mesh>
    </>
  );
}

function SirenaQueSuena({ en, escala }: { en: Vector; escala: number }) {
  const luz = useRef<THREE.MeshStandardMaterial>(null);
  const foco = useRef<THREE.PointLight>(null);
  const ondas = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!luz.current || !foco.current || !ondas.current) return;
    const t = clock.elapsedTime;
    // Un pulso lento por segundo: los destellos rápidos pueden provocar crisis epilépticas.
    const pulso = 0.5 + 0.5 * Math.sin(t * Math.PI * 2);
    luz.current.emissiveIntensity = acto.alarma * (1.6 + 2.4 * pulso);
    foco.current.intensity = acto.alarma * (9 + 20 * pulso);
    ondas.current.visible = acto.alarma > 0.01;
    ondas.current.children.forEach((onda, i, { length }) => {
      const p = (t * 0.5 + i / length) % 1;
      onda.scale.set(1 + p * 3.6, 1 + p * 3.6, 1);
      ((onda.children[0] as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = (1 - p) ** 1.4 * 0.9 * acto.alarma;
    });
  });
  return (
    <group position={en}>
      <group scale={escala}>
        <Sirena luz={luz} />
        <group ref={ondas} position={[0, 0, 0.55]} visible={false}>
          {[0, 1, 2, 3].map((i) => <group key={i}><Onda color="#e0121c" /></group>)}
        </group>
      </group>
      <pointLight ref={foco} position={[0, 0, 1]} color="#ff1a14" distance={9} decay={1.5} intensity={0} />
    </group>
  );
}

function Instalacion() {
  const [alarma, setAlarma] = useState(false);
  const led = useRef<THREE.MeshStandardMaterial>(null);
  const halo = useRef<THREE.SpriteMaterial>(null);
  const nube = useMemo(() => crearNube(), []);
  useFrame(({ clock }) => {
    if ((acto.senal > 0.62) !== alarma) setAlarma(!alarma);
    const encendida = acto.detecta > 0.5;
    if (led.current) led.current.emissiveIntensity = encendida ? 5 : clock.elapsedTime % 3 < 0.18 ? 3 : 0;
    if (halo.current) halo.current.opacity = encendida ? 0.75 + 0.2 * Math.sin(clock.elapsedTime * 6) : 0;
  });
  return (
    <>
      <DetectorColgado en={[0.5, TECHO - 0.06, 0.2]} luz={led} />
      <sprite position={[0.5, 2.66, 0.45]} scale={0.75} renderOrder={6}>
        <spriteMaterial ref={halo} map={nube} color="#ff1f1a" transparent depthWrite={false} opacity={0} toneMapped={false} />
      </sprite>
      <DetectorColgado en={[-3.3, 3.06, -0.95]} />
      <DetectorColgado en={[2.65, TECHO - 0.06, 0.2]} />
      <group position={[1.9, 1.62, FONDO]} scale={0.46}><CentralCableada alarma={alarma} /></group>
      <SirenaQueSuena en={[3.6, 2.12, FONDO]} escala={0.27} />
      <SirenaQueSuena en={[-4.4, 1.75, FONDO]} escala={0.2} />
      <group position={[3.6, 1.2, FONDO]} scale={0.2}><Pulsador /></group>
      <Cable />
    </>
  );
}

const ESQUINAS = [[-0.5, 1], [0.5, 1], [0.5, 0], [-0.5, 0]].map(
  ([x, y]) => new THREE.Vector3(PUERTA.x + x * PUERTA.ancho, y * PUERTA.alto, FONDO),
);

/** Sigue la acción y, al final, viaja a la derecha y cruza la puerta de salida. */
function Camara() {
  const camara = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const raton = useRef({ x: 0, y: 0, sx: 0, sy: 0 });
  const punto = useMemo(() => new THREE.Vector3(), []);
  useEffect(() => {
    const mover = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      raton.current.x = (e.clientX / innerWidth) * 2 - 1;
      raton.current.y = (e.clientY / innerHeight) * 2 - 1;
    };
    addEventListener("pointermove", mover, { passive: true });
    return () => removeEventListener("pointermove", mover);
  }, []);
  useFrame(({ size }, delta) => {
    const aspecto = size.width / size.height;
    const { q } = paso;
    const viaja = suave(0, 0.58, q);
    const entra = suave(0.34, 0.95, q);
    const m = raton.current;
    const k = 1 - Math.exp(-4 * delta);
    m.sx += (m.x - m.sx) * k;
    m.sy += (m.y - m.sy) * k;

    const cerca = Math.min(acto.ancho, aspecto > 1 ? 9 : 5);
    // Al final el hueco de la puerta cubre toda la pantalla, también en vertical.
    const llega = Math.min(1.3, 1.75 * aspecto);
    const ancho = lerp(acto.ancho, cerca, viaja) * (llega / cerca) ** entra;
    // En pantallas anchas y bajas manda la altura, para que la nave no se meta en el texto.
    // En las pantallas bajas el texto ocupa más: la nave se encoge y baja.
    const baja720 = size.height < 720;
    const visible = (baja720 ? lerp(1.22, 1, entra) : 1) * Math.max(ancho, lerp(9.4 * aspecto * Math.min(1, acto.ancho / 15.5), 0, viaja));
    const lejos = visible / (2 * Math.tan(THREE.MathUtils.degToRad(FOV / 2)) * aspecto);
    const alza = lerp(0.17, 0, entra) + m.sy * 0.025 * (1 - entra);
    const gira = m.sx * -0.07 * (1 - entra) + Math.sin(viaja * Math.PI) * -0.3;
    punto.set(lerp(acto.x, PUERTA.x, viaja), lerp(acto.y, 1.12, entra), lerp(0, FONDO, viaja));
    camara.position.set(
      punto.x + Math.sin(gira) * Math.cos(alza) * lejos,
      punto.y + Math.sin(alza) * lejos,
      punto.z + Math.cos(gira) * Math.cos(alza) * lejos,
    );
    camara.lookAt(punto);
    // La nave va en la parte baja de la pantalla, debajo del texto.
    const baja = lerp(baja720 ? 0.3 : aspecto > 1 ? 0.235 : 0.2, 0, entra);
    camara.setViewOffset(size.width, size.height, 0, -baja * size.height, size.width, size.height);
    camara.updateMatrixWorld();
    if (q > 0)
      abrirPaso(
        ESQUINAS.map((e) => {
          punto.copy(e).project(camara);
          return [((punto.x + 1) / 2) * size.width, ((1 - punto.y) / 2) * size.height];
        }),
      );
  });
  return null;
}

/** De noche y con la alarma, la luz general baja y manda el rojo. */
function Ambiente() {
  const sol = useRef<THREE.Group>(null);
  useFrame(({ scene }) => {
    const nivel = 1 - 0.72 * acto.alarma;
    scene.environmentIntensity = 0.75 * nivel;
    sol.current?.traverse((o) => {
      if (o instanceof THREE.DirectionalLight) o.intensity = 2.1 * nivel;
    });
  });
  return <group ref={sol}><Estudio sombra={7.5} /></group>;
}

function Preparar({ alListo }: { alListo: () => void }) {
  const cuadros = useRef(0);
  useFrame(({ gl, scene, camera }) => {
    if (++cuadros.current !== 3) return;
    const mostrar = () => {
      const grupo = scene.getObjectByName("maqueta");
      if (grupo) grupo.visible = true;
      requestAnimationFrame(() => alListo());
    };
    // Compila sin parar la página y solo entonces se enseña.
    gl.compileAsync(scene, camera).then(mostrar, mostrar);
  });
  return null;
}

export default function Maqueta({ alListo }: { alListo: () => void }) {
  const caja = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  const [preparada, setPreparada] = useState(false);
  useEffect(() => {
    const observador = new IntersectionObserver(([e]) => setVisible(e.isIntersecting));
    if (caja.current) observador.observe(caja.current);
    return () => observador.disconnect();
  }, []);
  return (
    <div ref={caja} className="absolute inset-0">
      <Canvas
        shadows="percentage"
        dpr={[1, 1.5]}
        frameloop={visible || !preparada ? "always" : "never"}
        camera={{ position: [0, 4, 20], fov: FOV, near: 0.1, far: 120 }}
        gl={{ antialias: true, alpha: true }}
        style={{ pointerEvents: "none" }}
      >
        <Camara />
        <Ambiente />
        <group name="maqueta" visible={false}>
          <Edificio />
          <Muebles />
          <Ruta />
          <Instalacion />
          <Gente />
          <Llama />
          <Nubes />
          <mesh position={[0, -0.225, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <planeGeometry args={[60, 40]} />
            <shadowMaterial opacity={0.16} />
          </mesh>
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
