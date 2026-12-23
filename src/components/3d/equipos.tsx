"use client";

// Equipos de detección vía radio modelados con geometría básica, sin archivos 3D externos.
import { useMemo } from "react";
import * as THREE from "three";
import { toCreasedNormals } from "three/examples/jsm/utils/BufferGeometryUtils.js";

const Blanco = () => <meshPhysicalMaterial color="#f8f9f9" roughness={0.42} clearcoat={0.25} clearcoatRoughness={0.3} />;
const Rojo = () => <meshPhysicalMaterial color="#c30d18" roughness={0.3} clearcoat={1} clearcoatRoughness={0.08} />;
const Negro = () => <meshStandardMaterial color="#17181a" roughness={0.5} />;
const Junta = () => <meshStandardMaterial color="#8d9294" roughness={0.6} />;

function Luz({ color }: { color: string }) {
  return <meshStandardMaterial color={color} emissive={color} emissiveIntensity={1.6} toneMapped={false} />;
}

function trazarPlaca<T extends THREE.Path>(forma: T, ancho: number, alto: number, r: number) {
  const x = ancho / 2 - r;
  const y = alto / 2 - r;
  forma.moveTo(-x, -y - r);
  forma.absarc(x, -y, r, -Math.PI / 2, 0);
  forma.absarc(x, y, r, 0, Math.PI / 2);
  forma.absarc(-x, y, r, Math.PI / 2, Math.PI);
  forma.absarc(-x, -y, r, Math.PI, Math.PI * 1.5);
  return forma;
}

/** Geometría de una placa de esquinas redondeadas (cuadrada si no se da el alto); ocupa de z = 0 a z = fondo. */
function usePlaca(lado: number, fondo: number, radio: number, bisel: number, hueco = 0, alto = lado) {
  return useMemo(() => {
    const forma = trazarPlaca(new THREE.Shape(), lado - bisel * 2, alto - bisel * 2, radio);
    if (hueco) forma.holes.push(trazarPlaca(new THREE.Path(), hueco, hueco, radio * 0.8));
    const geometria = new THREE.ExtrudeGeometry(forma, {
      depth: fondo - bisel * 2,
      bevelEnabled: true,
      bevelSize: bisel,
      bevelThickness: bisel,
      bevelSegments: 8,
      curveSegments: 24,
    });
    geometria.translate(0, 0, bisel);
    return toCreasedNormals(geometria, 0.5);
  }, [lado, fondo, radio, bisel, hueco, alto]);
}

/** Central vía radio. Mira hacia +z y mide 2,3 de lado. */
export function Central() {
  const trasera = usePlaca(2.22, 0.14, 0.34, 0.03);
  const frente = usePlaca(2.3, 0.4, 0.3, 0.09);
  return (
    <group>
      <mesh geometry={trasera} castShadow>
        <Junta />
      </mesh>
      <mesh geometry={frente} position={[0, 0, 0.1]} castShadow receiveShadow>
        <Blanco />
      </mesh>
      {/* Símbolo de señal iluminado */}
      <group position={[0, -0.2, 0.5]}>
        <mesh scale={[1, 1, 0.35]}>
          <sphereGeometry args={[0.065, 32, 16]} />
          <Luz color="#0fa968" />
        </mesh>
        {[0.2, 0.34, 0.48].map((r) => (
          <mesh key={r} rotation={[0, 0, Math.PI / 4]} scale={[1, 1, 0.4]}>
            <torusGeometry args={[r, 0.026, 12, 48, Math.PI / 2]} />
            <Luz color="#0fa968" />
          </mesh>
        ))}
      </group>
    </group>
  );
}

const orificios = Array.from({ length: 27 }, (_, i) => [((i % 9) - 4) * 0.12, -0.44 - Math.floor(i / 9) * 0.12]);

/** Sirena vía radio con marco luminoso. Mira hacia +z y mide 2 de lado. */
export function Sirena() {
  const cuerpo = usePlaca(2, 0.5, 0.3, 0.09);
  const marco = usePlaca(1.72, 0.05, 0.24, 0.015, 1.56);
  return (
    <group>
      <mesh geometry={cuerpo} castShadow receiveShadow>
        <Blanco />
      </mesh>
      <mesh geometry={marco} position={[0, 0, 0.47]}>
        <Luz color="#ff1f1a" />
      </mesh>
      {orificios.map(([x, y]) => (
        <mesh key={`${x}-${y}`} position={[x, y, 0.5]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.032, 0.032, 0.008, 20]} />
          <Negro />
        </mesh>
      ))}
    </group>
  );
}

const curva = (radio: number, alto: number, r: number) =>
  Array.from({ length: 13 }, (_, i) => {
    const a = (i / 12) * (Math.PI / 2);
    return new THREE.Vector2(radio - r + Math.cos(a) * r, alto - r + Math.sin(a) * r);
  });
const perfilBase = [new THREE.Vector2(0, 0), new THREE.Vector2(1, 0), ...curva(1, 0.3, 0.05), new THREE.Vector2(0, 0.3)];
const perfilTapa = [new THREE.Vector2(0, 0.46), new THREE.Vector2(1, 0.46), ...curva(1, 0.76, 0.13), new THREE.Vector2(0, 0.77)];

/** Detector de humo vía radio. La cara visible apunta hacia +y. */
export function Detector() {
  return (
    <group>
      <mesh castShadow receiveShadow>
        <latheGeometry args={[perfilBase, 96]} />
        <Blanco />
      </mesh>
      {/* Entrada de humo por todo el contorno */}
      <mesh position={[0, 0.38, 0]}>
        <cylinderGeometry args={[0.95, 0.95, 0.18, 96]} />
        <Negro />
      </mesh>
      {Array.from({ length: 36 }, (_, i) => {
        const a = (i / 36) * Math.PI * 2;
        return (
          <mesh key={i} position={[Math.cos(a) * 0.955, 0.38, Math.sin(a) * 0.955]} rotation={[0, -a, 0]}>
            <boxGeometry args={[0.05, 0.18, 0.035]} />
            <Blanco />
          </mesh>
        );
      })}
      <mesh castShadow receiveShadow>
        <latheGeometry args={[perfilTapa, 96]} />
        <Blanco />
      </mesh>
      <mesh position={[0, 0.768, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.42, 0.012, 12, 96]} />
        <Junta />
      </mesh>
      <mesh position={[0, 0.77, 0.64]} scale={[1, 0.4, 1]}>
        <sphereGeometry args={[0.045, 24, 16]} />
        <Luz color="#ff1f1a" />
      </mesh>
    </group>
  );
}

function crearFrentePulsador() {
  const lienzo = document.createElement("canvas");
  lienzo.width = lienzo.height = 512;
  const c = lienzo.getContext("2d")!;
  c.fillStyle = "#f7f7f4";
  c.fillRect(0, 0, 512, 512);
  c.fillStyle = "#17191b";
  c.beginPath();
  c.arc(256, 256, 62, 0, Math.PI * 2);
  c.fill();
  for (const s of [1, -1]) {
    c.save();
    c.translate(256, 256);
    c.scale(s, 1);
    c.beginPath();
    c.moveTo(-88, 0);
    for (const [x, y] of [[-150, -52], [-150, -20], [-215, -20], [-215, 20], [-150, 20], [-150, 52]]) c.lineTo(x, y);
    c.fill();
    c.restore();
  }
  const textura = new THREE.CanvasTexture(lienzo);
  textura.colorSpace = THREE.SRGBColorSpace;
  textura.anisotropy = 8;
  return textura;
}

/** Pulsador manual de alarma vía radio. Mira hacia +z y mide 1,7 de lado. */
export function Pulsador() {
  const textura = useMemo(() => crearFrentePulsador(), []);
  const cuerpo = usePlaca(1.7, 0.55, 0.2, 0.09);
  const marco = usePlaca(1.2, 0.04, 0.06, 0.015);
  return (
    <group>
      <mesh geometry={cuerpo} castShadow receiveShadow>
        <Rojo />
      </mesh>
      <mesh geometry={marco} position={[0, 0, 0.53]}>
        <Negro />
      </mesh>
      <mesh position={[0, 0, 0.573]}>
        <planeGeometry args={[1.1, 1.1]} />
        <meshStandardMaterial map={textura} roughness={0.45} />
      </mesh>
      <mesh position={[0, 0.72, 0.55]} scale={[1, 1, 0.4]}>
        <sphereGeometry args={[0.035, 24, 16]} />
        <Luz color="#ff6a4d" />
      </mesh>
    </group>
  );
}

const indicadores = [
  ["ALARMA", "#ff2b20"],
  ["AVERÍA", "#6b5a22"],
  ["ANULADO", "#6b5a22"],
  ["SERVICIO", "#2fd07f"],
];

function crearFrenteCentral() {
  const lienzo = document.createElement("canvas");
  lienzo.width = 1500;
  lienzo.height = 660;
  const c = lienzo.getContext("2d")!;
  c.fillStyle = "#2b3034";
  c.fillRect(0, 0, 1500, 660);

  // Pantalla
  c.fillStyle = "#0c0e10";
  c.fillRect(420, 60, 640, 330);
  c.fillStyle = "#2f6fd0";
  c.fillRect(440, 80, 600, 290);
  c.fillStyle = "#fff";
  c.font = "700 50px Arial, sans-serif";
  c.fillText("SISTEMA NORMAL", 476, 165);
  c.font = "400 40px Arial, sans-serif";
  c.fillText("Zonas activas: 8", 476, 245);
  c.fillText("Sin alarmas", 476, 310);

  // Indicadores
  c.font = "700 32px Arial, sans-serif";
  indicadores.forEach(([texto, color], i) => {
    const y = 95 + i * 90;
    // La alarma está apagada: el sistema está en reposo.
    c.fillStyle = i === 0 ? "#6b2420" : color;
    c.beginPath();
    c.arc(88, y, 19, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "#fff";
    c.fillText(texto, 132, y + 12);
  });
  const textura = new THREE.CanvasTexture(lienzo);
  textura.colorSpace = THREE.SRGBColorSpace;
  textura.anisotropy = 8;
  return textura;
}

const teclas = Array.from({ length: 12 }, (_, i) => [0.62 + (i % 3) * 0.19, 0.66 - Math.floor(i / 3) * 0.19]);
const botones = [-0.98, -0.62, -0.26, 0.1];

/** Central de incendios cableada, de pared. Mira hacia +z y mide 2,7 x 2. */
export function CentralCableada() {
  const textura = useMemo(() => crearFrenteCentral(), []);
  const caja = usePlaca(2.7, 0.62, 0.08, 0.05, 0, 2);
  const frente = usePlaca(2.5, 0.05, 0.05, 0.015, 0, 1.1);
  const tecla = usePlaca(0.15, 0.04, 0.02, 0.012);
  const boton = usePlaca(0.28, 0.04, 0.02, 0.012, 0, 0.13);
  return (
    <group>
      <mesh geometry={caja} castShadow receiveShadow>
        <Blanco />
      </mesh>
      <mesh geometry={frente} position={[0, 0.36, 0.6]} castShadow>
        <meshStandardMaterial color="#2b3034" roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.36, 0.653]}>
        <planeGeometry args={[2.4, 1.056]} />
        <meshStandardMaterial map={textura} roughness={0.45} />
      </mesh>
      {teclas.map(([x, y]) => (
        <mesh key={`${x}-${y}`} geometry={tecla} position={[x + 0.12, y, 0.65]}>
          <meshStandardMaterial color="#c9cdcf" roughness={0.5} />
        </mesh>
      ))}
      {botones.map((x, i) => (
        <mesh key={x} geometry={boton} position={[x, -0.05, 0.65]}>
          <meshStandardMaterial color={i === 0 ? "#c30d18" : "#c9cdcf"} roughness={0.5} />
        </mesh>
      ))}
      {/* Unión de la tapa y cerradura */}
      <mesh position={[0, -0.3, 0.618]}>
        <boxGeometry args={[2.56, 0.014, 0.008]} />
        <Junta />
      </mesh>
      <mesh position={[1.08, -0.64, 0.62]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.075, 0.08, 0.05, 40]} />
        <meshStandardMaterial color="#d5d8da" metalness={1} roughness={0.25} />
      </mesh>
      <mesh position={[1.08, -0.64, 0.647]}>
        <boxGeometry args={[0.016, 0.075, 0.006]} />
        <Negro />
      </mesh>
    </group>
  );
}
