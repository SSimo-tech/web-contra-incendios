"use client";

// Equipos contra incendios modelados con geometría básica, sin archivos 3D externos.
import { RoundedBox } from "@react-three/drei";
import { useMemo } from "react";
import * as THREE from "three";

const v2 = (puntos: [number, number][]) => puntos.map(([x, y]) => new THREE.Vector2(x, y));
const v3 = (puntos: [number, number, number][]) => puntos.map((p) => new THREE.Vector3(...p));

function Rojo() {
  return <meshPhysicalMaterial color="#c30d18" roughness={0.3} clearcoat={1} clearcoatRoughness={0.08} />;
}
const Negro = () => <meshStandardMaterial color="#17181a" roughness={0.5} />;
const Goma = () => <meshStandardMaterial color="#1c1d1f" roughness={0.65} />;
const Metal = () => <meshStandardMaterial color="#d5d8da" metalness={1} roughness={0.22} />;
const Blanco = () => <meshPhysicalMaterial color="#f3f3f0" roughness={0.38} clearcoat={0.4} />;

function crearTextura(ancho: number, alto: number, dibujar: (c: CanvasRenderingContext2D) => void) {
  const lienzo = document.createElement("canvas");
  lienzo.width = ancho;
  lienzo.height = alto;
  dibujar(lienzo.getContext("2d")!);
  const textura = new THREE.CanvasTexture(lienzo);
  textura.colorSpace = THREE.SRGBColorSpace;
  textura.anisotropy = 8;
  return textura;
}

function dibujarEtiqueta(c: CanvasRenderingContext2D) {
  c.fillStyle = "#f7f7f4";
  c.fillRect(0, 0, 1024, 900);
  c.fillStyle = "#17191b";
  c.fillRect(0, 0, 1024, 210);
  c.fillRect(0, 850, 1024, 50);
  c.textAlign = "center";
  c.fillStyle = "#fff";
  c.font = "900 128px Arial, sans-serif";
  c.fillText("EXTINTOR", 512, 150);
  c.fillStyle = "#17191b";
  c.font = "700 64px Arial, sans-serif";
  c.fillText("Polvo ABC", 512, 315);
  ["A", "B", "C"].forEach((letra, i) => {
    const x = 152 + i * 260;
    c.fillStyle = "#be1622";
    c.fillRect(x, 375, 200, 200);
    c.fillStyle = "#fff";
    c.font = "900 150px Arial, sans-serif";
    c.fillText(letra, x + 100, 528);
  });
  c.fillStyle = "#8b8f91";
  [640, 685, 730, 775].forEach((y, i) => c.fillRect(152, y, i === 3 ? 440 : 720, 14));
}

function dibujarManometro(c: CanvasRenderingContext2D) {
  c.fillStyle = "#fff";
  c.fillRect(0, 0, 256, 256);
  c.lineWidth = 34;
  const arco = (color: string, a: number, b: number) => {
    c.strokeStyle = color;
    c.beginPath();
    c.arc(128, 128, 84, a * Math.PI, b * Math.PI);
    c.stroke();
  };
  arco("#c8141f", 0.85, 1.25);
  arco("#12934f", 1.25, 1.75);
  arco("#c8141f", 1.75, 2.15);
  c.strokeStyle = "#111";
  c.lineWidth = 12;
  c.beginPath();
  c.moveTo(128, 142);
  c.lineTo(140, 52);
  c.stroke();
}

function dibujarPulsador(c: CanvasRenderingContext2D) {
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
    c.lineTo(-150, -52);
    c.lineTo(-150, -20);
    c.lineTo(-215, -20);
    c.lineTo(-215, 20);
    c.lineTo(-150, 20);
    c.lineTo(-150, 52);
    c.fill();
    c.restore();
  }
}

const perfilCuerpo = v2([
  [0, 0], [0.5, 0], [0.55, 0.03], [0.565, 0.1], [0.565, 1.98],
  // Hombro redondeado
  ...Array.from({ length: 24 }, (_, i): [number, number] => {
    const a = ((i + 1) / 24) * (Math.PI / 2);
    return [0.17 + Math.cos(a) * 0.395, 1.98 + Math.sin(a) * 0.46];
  }),
  [0.17, 2.55], [0, 2.55],
]);

/** Extintor de polvo. La base está en y = 0 y mide unos 3,2 de alto. */
export function Extintor() {
  const etiqueta = useMemo(() => crearTextura(1024, 900, dibujarEtiqueta), []);
  const manometro = useMemo(() => crearTextura(256, 256, dibujarManometro), []);
  const manguera = useMemo(
    () =>
      new THREE.CatmullRomCurve3(
        v3([[0.1, 2.72, 0], [0.42, 2.76, 0.02], [0.74, 2.55, 0.06], [0.84, 2.1, 0.1], [0.78, 1.6, 0.12], [0.71, 1.2, 0.12]]),
      ),
    [],
  );
  return (
    <group>
      <mesh castShadow receiveShadow>
        <latheGeometry args={[perfilCuerpo, 96]} />
        <Rojo />
      </mesh>
      <mesh position={[0, 0.07, 0]} castShadow>
        <cylinderGeometry args={[0.585, 0.6, 0.16, 96]} />
        <Negro />
      </mesh>
      <mesh position={[0, 1.2, 0]}>
        <cylinderGeometry args={[0.569, 0.569, 1.08, 64, 1, true, -1.08, 2.16]} />
        <meshStandardMaterial map={etiqueta} roughness={0.42} />
      </mesh>

      {/* Válvula */}
      <mesh position={[0, 2.56, 0]} castShadow>
        <cylinderGeometry args={[0.2, 0.2, 0.1, 48]} />
        <Metal />
      </mesh>
      <mesh position={[0, 2.71, 0]} castShadow>
        <cylinderGeometry args={[0.13, 0.15, 0.24, 48]} />
        <Metal />
      </mesh>
      <group position={[0, 2.71, 0.12]} rotation={[Math.PI / 2, 0, 0]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.125, 0.125, 0.1, 48]} />
          <Metal />
        </mesh>
        <mesh position={[0, 0.052, 0]} rotation={[0, Math.PI / 2, 0]}>
          <cylinderGeometry args={[0.105, 0.105, 0.005, 48]} />
          <meshStandardMaterial map={manometro} roughness={0.3} />
        </mesh>
      </group>

      {/* Palanca y asa */}
      <RoundedBox args={[0.82, 0.07, 0.17]} radius={0.03} position={[-0.3, 2.84, 0]} rotation={[0, 0, 0.06]} castShadow>
        <Negro />
      </RoundedBox>
      <RoundedBox args={[0.92, 0.07, 0.17]} radius={0.03} position={[-0.32, 3.06, 0]} rotation={[0, 0, -0.24]} castShadow>
        <Rojo />
      </RoundedBox>
      <RoundedBox args={[0.2, 0.2, 0.13]} radius={0.03} position={[0.06, 2.9, 0]} castShadow>
        <Metal />
      </RoundedBox>
      {/* Pasador de seguridad */}
      <mesh position={[0.07, 2.9, 0.19]} rotation={[0, 0.5, 0]} castShadow>
        <torusGeometry args={[0.085, 0.014, 16, 48]} />
        <Metal />
      </mesh>

      {/* Manguera y boquilla */}
      <mesh castShadow>
        <tubeGeometry args={[manguera, 80, 0.062, 20]} />
        <Goma />
      </mesh>
      <mesh position={[0.695, 1.06, 0.12]} rotation={[0, 0, -0.1]} castShadow>
        <cylinderGeometry args={[0.075, 0.115, 0.42, 40]} />
        <Negro />
      </mesh>
      <mesh position={[0.6, 1.55, 0.08]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.035, 0.035, 0.3, 20]} />
        <Negro />
      </mesh>
    </group>
  );
}

const vueltas = Array.from({ length: 24 }, (_, i) => ({
  z: -0.15 + (i % 4) * 0.1,
  r: 0.62 + Math.floor(i / 4) * 0.095,
}));

/** Boca de incendio: devanadera con la manguera enrollada. Mira hacia +z. */
export function Manguera() {
  const disco = useMemo(() => {
    const forma = new THREE.Shape();
    forma.absarc(0, 0, 1.36, 0, Math.PI * 2);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 + Math.PI / 2;
      const hueco = new THREE.Path();
      hueco.absarc(Math.cos(a) * 0.8, Math.sin(a) * 0.8, 0.29, 0, Math.PI * 2, true);
      forma.holes.push(hueco);
    }
    return forma;
  }, []);
  const punta = useMemo(
    () => new THREE.CatmullRomCurve3(v3([[1.1, -0.3, 0], [1.16, -0.85, 0.12], [1.02, -1.3, 0.3], [0.72, -1.52, 0.4]])),
    [],
  );
  return (
    <group>
      {[0.24, -0.28].map((z) => (
        <group key={z} position={[0, 0, z]}>
          <mesh castShadow receiveShadow>
            <extrudeGeometry
              args={[disco, { depth: 0.04, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 3, curveSegments: 64 }]}
            />
            <Rojo />
          </mesh>
          <mesh position={[0, 0, 0.02]} castShadow>
            <torusGeometry args={[1.36, 0.055, 20, 120]} />
            <Rojo />
          </mesh>
        </group>
      ))}
      {vueltas.map(({ z, r }) => (
        <mesh key={`${z}-${r}`} position={[0, 0, z]}>
          <torusGeometry args={[r, 0.052, 14, 96]} />
          <Goma />
        </mesh>
      ))}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.06]} castShadow>
        <cylinderGeometry args={[0.24, 0.24, 0.62, 48]} />
        <Metal />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.38]}>
        <cylinderGeometry args={[0.13, 0.15, 0.08, 6]} />
        <Negro />
      </mesh>
      <mesh castShadow>
        <tubeGeometry args={[punta, 50, 0.052, 16]} />
        <Goma />
      </mesh>
      <mesh position={[0.56, -1.6, 0.44]} rotation={[0, 0, Math.PI / 2 + 0.42]} castShadow>
        <cylinderGeometry args={[0.065, 0.1, 0.42, 32]} />
        <Metal />
      </mesh>
    </group>
  );
}

const perfilBase = v2([[0, 0], [0.98, 0], [1, 0.03], [1, 0.16], [0.95, 0.23], [0.8, 0.25], [0, 0.25]]);
const perfilCabeza = v2([[0.7, 0.42], [0.74, 0.44], [0.72, 0.52], [0.62, 0.62], [0.42, 0.7], [0.2, 0.73], [0, 0.735]]);

/** Detector óptico de humo. La cámara de detección apunta hacia +y. */
export function Detector() {
  return (
    <group>
      <mesh castShadow receiveShadow>
        <latheGeometry args={[perfilBase, 96]} />
        <Blanco />
      </mesh>
      <mesh position={[0, 0.34, 0]}>
        <cylinderGeometry args={[0.6, 0.64, 0.2, 64]} />
        <Negro />
      </mesh>
      {Array.from({ length: 16 }, (_, i) => {
        const a = (i / 16) * Math.PI * 2;
        return (
          <mesh key={i} position={[Math.cos(a) * 0.68, 0.34, Math.sin(a) * 0.68]} rotation={[0, -a, 0]}>
            <boxGeometry args={[0.1, 0.22, 0.05]} />
            <Blanco />
          </mesh>
        );
      })}
      <mesh castShadow>
        <latheGeometry args={[perfilCabeza, 96]} />
        <meshPhysicalMaterial color="#f3f3f0" roughness={0.38} clearcoat={0.4} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0.87, 0.245, 0.02]}>
        <sphereGeometry args={[0.045, 24, 16]} />
        <meshStandardMaterial color="#ff2b1c" emissive="#ff1c0c" emissiveIntensity={2} />
      </mesh>
    </group>
  );
}

/** Pulsador manual de alarma. Mira hacia +z. */
export function Pulsador() {
  const frente = useMemo(() => crearTextura(512, 512, dibujarPulsador), []);
  return (
    <group>
      <RoundedBox args={[1.7, 1.7, 0.5]} radius={0.12} smoothness={6} castShadow receiveShadow>
        <Rojo />
      </RoundedBox>
      <RoundedBox args={[1.24, 1.24, 0.1]} radius={0.045} position={[0, 0, 0.24]}>
        <Negro />
      </RoundedBox>
      <mesh position={[0, 0, 0.296]}>
        <planeGeometry args={[1.08, 1.08]} />
        <meshPhysicalMaterial map={frente} roughness={0.3} clearcoat={0.7} />
      </mesh>
    </group>
  );
}
