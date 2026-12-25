// Dibuja el borde de una hoja que arde: papel quemado, brasa y llamas que suben.
export const PUNTOS = 128;

const VERTICE = `#version 300 es
void main() {
  gl_Position = vec4(gl_VertexID == 1 ? 3.0 : -1.0, gl_VertexID == 2 ? 3.0 : -1.0, 0.0, 1.0);
}`;

const FRAGMENTO = `#version 300 es
precision highp float;
uniform sampler2D borde;
uniform vec2 tamano;
uniform float tiempo, fuerza;
out vec4 salida;

float azar(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
float ruido(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(azar(i), azar(i + vec2(1, 0)), f.x), mix(azar(i + vec2(0, 1)), azar(i + vec2(1, 1)), f.x), f.y);
}
float nubes(vec2 p) {
  return ruido(p) * 0.55 + ruido(p * 2.1 + 17.0) * 0.29 + ruido(p * 4.3 + 41.0) * 0.16;
}
float altura(float x) {
  float i = clamp(x, 0.0, 1.0) * ${PUNTOS - 1}.0;
  int a = int(floor(i));
  return mix(texelFetch(borde, ivec2(a, 0), 0).r, texelFetch(borde, ivec2(min(a + 1, ${PUNTOS - 1}), 0), 0).r, fract(i));
}

void main() {
  vec2 uv = gl_FragCoord.xy / tamano;
  vec2 p = vec2(uv.x * tamano.x / tamano.y, uv.y);
  float d = uv.y - altura(uv.x);
  if (d < -0.12 || d > 0.42) { salida = vec4(0); return; }

  // Papel quemado por encima del borde.
  float quemado = smoothstep(0.09, 0.0, d + (nubes(p * 16.0) - 0.5) * 0.07) * step(-0.003, d);
  vec3 color = vec3(0.09, 0.075, 0.07);
  float alfa = quemado;

  // Lenguas de fuego que nacen del borde.
  vec2 q = vec2(p.x + (nubes(p * 5.0 - vec2(0, tiempo * 1.3)) - 0.5) * 0.1 * smoothstep(0.0, 0.2, d), d);
  float lengua = nubes(vec2(q.x * 9.0, q.y * 4.5 - tiempo * 1.6)) * 0.65 + nubes(vec2(q.x * 22.0, q.y * 9.0 - tiempo * 2.9)) * 0.35;
  float alto = 0.05 + 0.26 * smoothstep(0.25, 0.75, nubes(vec2(p.x * 3.0, tiempo * 0.5)));
  float calor = (lengua * 1.75 - 0.18 - d / alto) * smoothstep(-0.012, 0.004, d);
  vec3 fuego = mix(vec3(0.80, 0.13, 0.02), vec3(0.98, 0.36, 0.03), smoothstep(0.0, 0.25, calor));
  fuego = mix(fuego, vec3(1.0, 0.66, 0.13), smoothstep(0.22, 0.6, calor));
  fuego = mix(fuego, vec3(1.0, 0.93, 0.66), smoothstep(0.6, 1.05, calor));
  float af = smoothstep(0.0, 0.32, calor) * 0.94;
  color = mix(color, fuego, af);
  alfa = max(alfa, af);

  // Brasa sobre el corte y resplandor por debajo.
  float brasa = smoothstep(0.011, 0.0, abs(d + 0.001)) * (0.75 + 0.25 * nubes(p * 40.0 + tiempo));
  color = mix(color, vec3(1.0, 0.82, 0.42), brasa);
  alfa = max(alfa, brasa);
  float brillo = d < 0.0 ? exp(d * 34.0) * 0.4 : 0.0;
  if (brillo > alfa) { color = vec3(1.0, 0.45, 0.08); alfa = brillo; }

  alfa *= fuerza;
  salida = vec4(color * alfa, alfa);
}`;

const azar = (n: number) => {
  const x = Math.sin(n * 127.1) * 43758.5453;
  return x - Math.floor(x);
};
const onda = (x: number) => {
  const i = Math.floor(x);
  const f = x - i;
  return azar(i) + (azar(i + 1) - azar(i)) * f * f * (3 - 2 * f);
};

/** Forma del borde cuando se ha quemado una parte p (de 0 a 1) de la hoja. */
export function perfil(alturas: Float32Array, p: number) {
  for (let i = 0; i < PUNTOS; i++) {
    const x = i / (PUNTOS - 1);
    const forma = onda(x * 3.2 + p * 0.9 + 5) * 0.24 + onda(x * 11 + 30) * 0.055 + onda(x * 37 + 70) * 0.014;
    alturas[i] = -0.36 + p * 1.42 + forma;
  }
}

/** Recorte CSS que deja solo lo que aún no se ha quemado. */
export function recorte(alturas: Float32Array) {
  const puntos = Array.from(alturas, (y, i) => `${((i / (PUNTOS - 1)) * 100).toFixed(2)}% ${((1 - y) * 100).toFixed(2)}%`);
  return `polygon(0% 0%, 100% 0%, ${puntos.reverse().join(",")})`;
}

export function crearBorde(lienzo: HTMLCanvasElement) {
  const gl = lienzo.getContext("webgl2", { antialias: false, depth: false });
  if (!gl) return null;
  const programa = gl.createProgram();
  for (const [tipo, codigo] of [[gl.VERTEX_SHADER, VERTICE], [gl.FRAGMENT_SHADER, FRAGMENTO]] as const) {
    const sombreador = gl.createShader(tipo)!;
    gl.shaderSource(sombreador, codigo);
    gl.compileShader(sombreador);
    gl.attachShader(programa, sombreador);
  }
  gl.linkProgram(programa);
  if (!gl.getProgramParameter(programa, gl.LINK_STATUS)) return null;
  gl.useProgram(programa);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  for (const filtro of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, filtro, gl.NEAREST);
  const u = (nombre: string) => gl.getUniformLocation(programa, nombre);
  const [tamano, tiempo, fuerza] = [u("tamano"), u("tiempo"), u("fuerza")];

  return {
    /** "alturas" va de 0 (abajo) a 1 (arriba), de izquierda a derecha. */
    pintar(alturas: Float32Array, segundos: number, intensidad: number) {
      const ancho = Math.round(lienzo.clientWidth * 0.8);
      const alto = Math.round(lienzo.clientHeight * 0.8);
      if (lienzo.width !== ancho || lienzo.height !== alto) {
        lienzo.width = ancho;
        lienzo.height = alto;
      }
      gl.viewport(0, 0, ancho, alto);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.R32F, PUNTOS, 1, 0, gl.RED, gl.FLOAT, alturas);
      gl.uniform2f(tamano, ancho, alto);
      gl.uniform1f(tiempo, segundos % 600);
      gl.uniform1f(fuerza, intensidad);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}
