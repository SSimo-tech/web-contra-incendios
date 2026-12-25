"use client";

import { useEffect, useRef } from "react";

// Fuego que sigue al ratón. Cada punto de una textura guarda calor, combustible y velocidad:
// el ratón deja combustible en su camino, que arde un momento; su calor sube, el aire lo
// retuerce en lenguas y se va enfriando.

const VERTICE = `#version 300 es
void main() {
  vec2 p = vec2(gl_VertexID == 1 ? 3.0 : -1.0, gl_VertexID == 2 ? 3.0 : -1.0);
  gl_Position = vec4(p, 0.0, 1.0);
}`;

const RUIDO = `#version 300 es
precision highp float;
float azar(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
float ruido(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  return mix(mix(azar(i), azar(i + vec2(1, 0)), f.x), mix(azar(i + vec2(0, 1)), azar(i + vec2(1, 1)), f.x), f.y);
}
float nubes(vec2 p) {
  return ruido(p) * 0.57 + ruido(p * 2.03 + 17.0) * 0.28 + ruido(p * 4.1 + 41.0) * 0.15;
}`;

// Las distancias se miden en alturas de pantalla, para que la llama no se deforme.
const SIMULAR = `${RUIDO}
uniform sampler2D estado;
uniform vec2 tamano;
uniform float proporcion, dt, tiempo, fuerza;
uniform vec2 desde, hasta, empuje;
out vec4 salida;

vec2 remolino(vec2 p) {
  const float e = 0.08;
  float x = nubes(p + vec2(0, e)) - nubes(p - vec2(0, e));
  float y = nubes(p + vec2(e, 0)) - nubes(p - vec2(e, 0));
  return vec2(x, -y) / (2.0 * e);
}

void main() {
  vec2 uv = gl_FragCoord.xy / tamano;
  vec2 p = vec2(uv.x * proporcion, uv.y);

  // Corriente de aire: siempre sube y serpentea, aunque aún no haya fuego en este punto.
  vec2 aire = vec2(0, 0.3) + remolino(p * 6.0 - vec2(0, tiempo * 1.7)) * 0.07 + remolino(p * 15.0 - vec2(3, tiempo * 4.0)) * 0.055;

  // Lo que hay aquí ahora viene de donde estaba hace un instante.
  vec2 v = texture(estado, uv).zw + aire;
  vec4 s = texture(estado, uv - dt * v / vec2(proporcion, 1.0));
  float calor = s.x;
  vec2 vel = s.zw * exp(-dt * 3.5);

  vel.y += dt * calor * 1.5;

  calor = max(0.0, calor * exp(-dt * 1.2) - dt * (0.35 + 4.2 * pow(nubes(p * vec2(24, 9) - vec2(0, tiempo * 3.6)), 2.0)));
  float combustible = max(0.0, texture(estado, uv).y * exp(-dt * 2.6) - dt * 0.12);

  if (fuerza > 0.0) {
    vec2 tramo = hasta - desde;
    float t = clamp(dot(p - desde, tramo) / max(dot(tramo, tramo), 1e-8), 0.0, 1.0);
    float d = length(p - desde - tramo * t) / 0.019;
    float foco = exp(-d * d);
    combustible = max(combustible, foco * fuerza);
    vel += empuje * foco * 0.02;
  }
  // La base no arde por igual: por eso las lenguas nacen separadas y cambian de sitio.
  float viva = smoothstep(0.22, 0.72, nubes(vec2(p.x * 30.0, p.y * 14.0 - tiempo * 4.2)));
  calor = max(calor, combustible * (0.35 + 0.95 * viva));
  salida = vec4(calor, combustible, vel);
}`;

const PINTAR = `${RUIDO}
uniform sampler2D estado;
uniform vec2 tamano;
uniform float proporcion, tiempo;
out vec4 salida;

void main() {
  vec2 uv = gl_FragCoord.xy / tamano;
  vec2 p = vec2(uv.x * proporcion, uv.y);
  // Detalle fino que la simulación, más pequeña que la pantalla, no alcanza a dar.
  vec2 temblor = vec2(nubes(p * 38.0 - vec2(0, tiempo * 4.5)), nubes(p * 38.0 + vec2(9, -tiempo * 4.5))) - 0.5;
  float calor = texture(estado, uv + temblor * 0.012 / vec2(proporcion, 1.0)).x;

  vec3 color = mix(vec3(0.80, 0.13, 0.02), vec3(0.98, 0.36, 0.03), smoothstep(0.04, 0.26, calor));
  color = mix(color, vec3(1.0, 0.66, 0.13), smoothstep(0.22, 0.52, calor));
  color = mix(color, vec3(1.0, 0.93, 0.66), smoothstep(0.5, 0.95, calor));
  float alfa = smoothstep(0.015, 0.42, calor) * 0.88;

  // Resplandor: el calor de alrededor, difuminado.
  float cerca = 0.0;
  for (int i = 0; i < 16; i++) {
    float r = sqrt((float(i) + 0.5) / 16.0) * 0.06, a = float(i) * 2.39996;
    cerca += min(1.0, texture(estado, uv + vec2(cos(a) / proporcion, sin(a)) * r).x);
  }
  float brillo = smoothstep(0.0, 0.7, cerca / 16.0) * 0.3 * (1.0 - alfa);
  salida = vec4(color * alfa + vec3(1.0, 0.5, 0.12) * brillo, alfa + brillo);
}`;

function crearFuego(lienzo: HTMLCanvasElement) {
  const gl = lienzo.getContext("webgl2", { alpha: true, antialias: false, depth: false, powerPreference: "low-power" });
  if (!gl || !(gl.getExtension("EXT_color_buffer_float") || gl.getExtension("EXT_color_buffer_half_float"))) return null;

  const crearPrograma = (fragmento: string) => {
    const programa = gl.createProgram();
    for (const [tipo, codigo] of [[gl.VERTEX_SHADER, VERTICE], [gl.FRAGMENT_SHADER, fragmento]] as const) {
      const sombreador = gl.createShader(tipo)!;
      gl.shaderSource(sombreador, codigo);
      gl.compileShader(sombreador);
      gl.attachShader(programa, sombreador);
    }
    gl.linkProgram(programa);
    if (!gl.getProgramParameter(programa, gl.LINK_STATUS)) return null;
    return { programa, u: (nombre: string) => gl.getUniformLocation(programa, nombre) };
  };
  const simular = crearPrograma(SIMULAR);
  const pintar = crearPrograma(PINTAR);
  if (!simular || !pintar) return null;

  const crearCampo = () => {
    const textura = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, textura);
    for (const filtro of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, filtro, gl.LINEAR);
    for (const eje of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, eje, gl.CLAMP_TO_EDGE);
    return { textura, marco: gl.createFramebuffer() };
  };
  let actual = crearCampo();
  let siguiente = crearCampo();
  let ancho = 0;
  let alto = 0;

  const vaciar = () => {
    gl.clearColor(0, 0, 0, 0);
    for (const marco of [actual.marco, siguiente.marco, null]) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, marco);
      gl.clear(gl.COLOR_BUFFER_BIT);
    }
  };

  const u1 = { tamano: simular.u("tamano"), proporcion: simular.u("proporcion"), dt: simular.u("dt"), tiempo: simular.u("tiempo"), fuerza: simular.u("fuerza"), desde: simular.u("desde"), hasta: simular.u("hasta"), empuje: simular.u("empuje") };
  const u2 = { tamano: pintar.u("tamano"), proporcion: pintar.u("proporcion"), tiempo: pintar.u("tiempo") };

  return {
    vaciar,
    ajustar() {
      // El fuego es difuso: no necesita toda la resolución de la pantalla.
      lienzo.width = Math.round(innerWidth * 0.75);
      lienzo.height = Math.round(innerHeight * 0.75);
      alto = 300;
      ancho = Math.round((alto * innerWidth) / innerHeight);
      for (const { textura, marco } of [actual, siguiente]) {
        gl.bindTexture(gl.TEXTURE_2D, textura);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, ancho, alto, 0, gl.RGBA, gl.HALF_FLOAT, null);
        gl.bindFramebuffer(gl.FRAMEBUFFER, marco);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, textura, 0);
      }
      vaciar();
    },
    avanzar(dt: number, tiempo: number, desde: Punto, hasta: Punto, fuerza: number) {
      const proporcion = innerWidth / innerHeight;
      gl.useProgram(simular.programa);
      gl.bindFramebuffer(gl.FRAMEBUFFER, siguiente.marco);
      gl.viewport(0, 0, ancho, alto);
      gl.bindTexture(gl.TEXTURE_2D, actual.textura);
      gl.uniform2f(u1.tamano, ancho, alto);
      gl.uniform1f(u1.proporcion, proporcion);
      gl.uniform1f(u1.dt, dt);
      gl.uniform1f(u1.tiempo, tiempo);
      gl.uniform1f(u1.fuerza, fuerza);
      gl.uniform2f(u1.desde, desde.x, desde.y);
      gl.uniform2f(u1.hasta, hasta.x, hasta.y);
      const limitar = (n: number) => Math.max(-3, Math.min(3, n / dt));
      gl.uniform2f(u1.empuje, limitar(hasta.x - desde.x), limitar(hasta.y - desde.y));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      [actual, siguiente] = [siguiente, actual];

      gl.useProgram(pintar.programa);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, lienzo.width, lienzo.height);
      gl.bindTexture(gl.TEXTURE_2D, actual.textura);
      gl.uniform2f(u2.tamano, lienzo.width, lienzo.height);
      gl.uniform1f(u2.proporcion, proporcion);
      gl.uniform1f(u2.tiempo, tiempo);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    soltar: () => gl.getExtension("WEBGL_lose_context")?.loseContext(),
  };
}

type Punto = { x: number; y: number };

const SE_APAGA = 2200; // ms que tarda en enfriarse todo desde el último movimiento

function encender(caja: HTMLElement) {
  const lienzo = document.createElement("canvas");
  lienzo.className = "size-full";
  const fuego = crearFuego(lienzo);
  if (!fuego) return () => {};
  caja.append(lienzo);
  fuego.ajustar();

  let raton: Punto | null = null;
  let previo: Punto | null = null;
  let fuerza = 0;
  let ultimoMovimiento = 0;
  let ultimoCuadro = 0;
  let cuadro = 0;

  const pintar = (ahora: number) => {
    // Al enfriarse deja de dibujar: con el ratón quieto no gasta nada.
    if (ahora - ultimoMovimiento > SE_APAGA) {
      fuego.vaciar();
      cuadro = 0;
      return;
    }
    const dt = Math.min(0.033, Math.max(0.004, (ahora - ultimoCuadro) / 1000));
    ultimoCuadro = ahora;
    const hasta = raton ?? { x: 0, y: 0 };
    const desde = previo ?? hasta;
    const velocidad = Math.hypot(hasta.x - desde.x, hasta.y - desde.y) / dt;
    // Crece con el movimiento y se apaga poco a poco al parar.
    const objetivo = raton ? velocidad > 0.01 ? Math.min(1, 0.45 + velocidad * 1.6) : 0 : 0;
    fuerza += (objetivo - fuerza) * (1 - Math.exp(-dt * (objetivo > fuerza ? 14 : 5)));
    fuego.avanzar(dt, (ahora / 1000) % 600, desde, hasta, raton && fuerza > 0.02 ? fuerza : 0);
    previo = raton;
    cuadro = requestAnimationFrame(pintar);
  };

  const parar = () => {
    raton = previo = null;
  };
  const mover = (e: PointerEvent) => {
    // Sobre el formulario no hay fuego, para poder leer y escribir tranquilo.
    if (e.pointerType !== "mouse" || (e.target as Element).closest?.("form, dialog, [data-asistente]")) return parar();
    raton = { x: e.clientX / innerHeight, y: 1 - e.clientY / innerHeight };
    ultimoMovimiento = performance.now();
    if (!cuadro) {
      ultimoCuadro = ultimoMovimiento;
      cuadro = requestAnimationFrame(pintar);
    }
  };
  const perder = () => {
    cancelAnimationFrame(cuadro);
    removeEventListener("pointermove", mover);
    lienzo.remove();
  };

  addEventListener("pointermove", mover, { passive: true });
  addEventListener("resize", fuego.ajustar);
  document.documentElement.addEventListener("pointerleave", parar);
  lienzo.addEventListener("webglcontextlost", perder);
  return () => {
    removeEventListener("resize", fuego.ajustar);
    document.documentElement.removeEventListener("pointerleave", parar);
    lienzo.removeEventListener("webglcontextlost", perder);
    perder();
    fuego.soltar();
  };
}

export function Llamas() {
  const caja = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Solo con ratón, y nunca para quien pide menos movimiento.
    const media = matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    let apagar = () => {};
    const revisar = () => {
      apagar();
      apagar = media.matches && caja.current ? encender(caja.current) : () => {};
    };
    revisar();
    media.addEventListener("change", revisar);
    return () => {
      media.removeEventListener("change", revisar);
      apagar();
    };
  }, []);

  return <div ref={caja} aria-hidden="true" className="pointer-events-none fixed inset-0 z-10" />;
}
