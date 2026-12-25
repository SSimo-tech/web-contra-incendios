import { SUELO } from "./empresa-dibujada";

// Fuego de la portada y, con EDIFICIO, el de la empresa que arde detrás del reloj.
// Es una simulación de fluidos: el calor nace abajo, sube porque pesa menos, arrastra el aire y se enrosca. La presión impide que el aire se comprima, y de ahí
// salen las lenguas, los remolinos y las llamas que se sueltan.

const VERTICE = `#version 300 es
out vec2 uv;
void main() {
  uv = vec2(gl_VertexID == 1 ? 2.0 : 0.0, gl_VertexID == 2 ? 2.0 : 0.0);
  gl_Position = vec4(uv * 2.0 - 1.0, 0.0, 1.0);
}`;

const COMUN = `#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 uv;
out vec4 salida;
uniform vec2 paso;
uniform float dt, tiempo, proporcion;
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
  return ruido(p) * 0.55 + ruido(p * 2.07 + 17.0) * 0.29 + ruido(p * 4.3 + 41.0) * 0.16;
}
`;

// La descarga que apaga el fuego avanza de izquierda a derecha.
const DESCARGA = `
uniform float apaga, chorro;
float frente() { return apaga * 1.3 - 0.12; }
`;

// Mueve el aire consigo mismo y le suma empuje, turbulencia y el soplo del ratón.
const AIRE = `${COMUN}
${DESCARGA}
uniform sampler2D aire, calor;
uniform vec2 raton, soplo;
float giro(vec2 p) {
  return texture(aire, p + vec2(paso.x, 0)).y - texture(aire, p - vec2(paso.x, 0)).y
       - texture(aire, p + vec2(0, paso.y)).x + texture(aire, p - vec2(0, paso.y)).x;
}
void main() {
  vec2 v = texture(aire, uv).xy;
  v = texture(aire, uv - dt * v / vec2(proporcion, 1.0)).xy * exp(-dt * 2.8);
  vec2 materia = texture(calor, uv).xy;
  float t = materia.x;
  v.y += dt * (t * 2.6 + materia.y * 1.1);
  v.x += dt * materia.y * (nubes(vec2(uv.x * proporcion, uv.y) * 3.5 - vec2(0, tiempo * 0.5)) - 0.5) * 5.0;

  // Refuerza los remolinos pequeños que la cuadrícula tiende a borrar.
  float g = giro(uv);
  vec2 n = vec2(abs(giro(uv + vec2(paso.x, 0))) - abs(giro(uv - vec2(paso.x, 0))),
                abs(giro(uv + vec2(0, paso.y))) - abs(giro(uv - vec2(0, paso.y))));
  n /= length(n) + 1e-4;
  v += dt * 5.0 * g * vec2(n.y, -n.x);

  vec2 p = vec2(uv.x * proporcion, uv.y);
  v.x += dt * t * (nubes(p * 9.0 - vec2(0, tiempo * 2.6)) - 0.5) * 9.0;
  vec2 d = p - raton;
  v += soplo * exp(-dot(d, d) / 0.006);
  vec2 e = (p - vec2(frente() * proporcion, 0.07)) * vec2(1.0, 1.6);
  v += dt * chorro * vec2(20.0, 5.0) * exp(-dot(e, e) / 0.012);
#ifdef EDIFICIO
  const float tope = 1.5;
#else
  const float tope = 3.0;
#endif
  salida = vec4(clamp(v, -tope, tope), 0, 1);
}`;

const DIVERGENCIA = `${COMUN}
uniform sampler2D aire;
void main() {
  float i = texture(aire, uv - vec2(paso.x, 0)).x, d = texture(aire, uv + vec2(paso.x, 0)).x;
  float s = texture(aire, uv + vec2(0, paso.y)).y;
  float b = uv.y < paso.y ? -texture(aire, uv).y : texture(aire, uv - vec2(0, paso.y)).y;
  salida = vec4(0.5 * (d - i + s - b), 0, 0, 1);
}`;

const PRESION = `${COMUN}
uniform sampler2D presion, divergencia;
void main() {
  float i = texture(presion, uv - vec2(paso.x, 0)).x, d = texture(presion, uv + vec2(paso.x, 0)).x;
  float b = texture(presion, uv - vec2(0, paso.y)).x;
  float s = uv.y > 1.0 - paso.y ? 0.0 : texture(presion, uv + vec2(0, paso.y)).x;
  salida = vec4((i + d + b + s - texture(divergencia, uv).x) * 0.25, 0, 0, 1);
}`;

const CORREGIR = `${COMUN}
uniform sampler2D presion, aire;
void main() {
  float i = texture(presion, uv - vec2(paso.x, 0)).x, d = texture(presion, uv + vec2(paso.x, 0)).x;
  float b = texture(presion, uv - vec2(0, paso.y)).x, s = texture(presion, uv + vec2(0, paso.y)).x;
  salida = vec4(texture(aire, uv).xy - 0.5 * vec2(d - i, s - b), 0, 1);
}`;

const CALOR = `${COMUN}
${DESCARGA}
uniform sampler2D aire, calor;
uniform float fuerza, altura, humo, fase;
#ifdef EDIFICIO
uniform sampler2D focos;
#endif
void main() {
  vec2 p = vec2(uv.x * proporcion, uv.y);
  // Tiro: una corriente que siempre sube y ondea. Estira las llamas en vertical.
  float onda = nubes(vec2(p.x * 5.0, p.y * 3.4 - tiempo * 1.25)) - 0.5;
  vec2 v = texture(aire, uv).xy + vec2(onda * 0.5 * smoothstep(0.0, 0.25, uv.y), 0.42 + 0.2 * nubes(vec2(p.x * 4.0, tiempo * 0.8)));
  vec2 materia = texture(calor, uv - dt * v / vec2(proporcion, 1.0)).xy;
  float t = materia.x;
  // El aire frío entra a mordiscos y separa las lenguas; arriba enfría más y afina las puntas.
  float mordisco = nubes(vec2(p.x * 15.0 + onda * 2.0, p.y * 5.0 - tiempo * 2.7));
  t = max(0.0, t * exp(-dt * 1.9) - dt * (0.3 + 7.5 * mordisco * mordisco * smoothstep(0.02, 0.14, uv.y) + 1.6 * smoothstep(altura * 0.6, altura * 1.6, uv.y)));

  // Brasas de la base: focos que crecen, menguan y se desplazan.
  float x = uv.x * proporcion;
  float foco = smoothstep(0.3, 0.66, nubes(vec2(x * 3.6 + tiempo * 0.1, tiempo * 0.55)));
  float grano = 0.55 + 0.75 * nubes(vec2(x * 17.0, tiempo * 2.3));
  float base = smoothstep(0.05, 0.0, uv.y - 0.03 * foco) * (0.42 + 0.85 * foco) * grano * fuerza;
#ifdef EDIFICIO
  // El fuego sale de los huecos de la nave, cada uno a su hora.
  // El borde difuso y roto evita que las llamas salgan con la forma recta de la ventana.
  vec2 roto = (vec2(nubes(vec2(x * 24.0, uv.y * 24.0 - tiempo * 1.4)), nubes(vec2(x * 24.0 + 40.0, uv.y * 24.0 - tiempo * 1.4))) - 0.5) * vec2(0.03 / proporcion, 0.03);
  vec2 m = textureLod(focos, uv + roto, 3.6).xy;
  float prende = smoothstep(m.y, m.y + 0.12, fase * 1.08 + 0.05);
  float viva = smoothstep(0.34, 0.62, nubes(vec2(x * 13.0, uv.y * 11.0 - tiempo * 1.5)));
  base = min(1.0, m.x * 1.7) * prende * (0.12 + 1.05 * viva) * (0.7 + 0.5 * grano) * fuerza;
#endif
  // Donde ya ha pasado la descarga no hay fuego: el calor se convierte en vapor.
  float muerto = smoothstep(0.0, 0.05, frente() - uv.x + (nubes(vec2(x * 5.0, tiempo * 0.9)) - 0.5) * 0.1);
  float vapor = materia.y * exp(-dt * 0.8) - dt * 0.05;
  vapor += dt * muerto * t * 6.0;
  t = max(0.0, t - dt * 7.0 * muerto);
#ifdef EDIFICIO
  vapor += dt * t * 2.4;
#endif
  vec2 e = (p - vec2(frente() * proporcion, 0.06)) * vec2(1.0, 1.5);
  vapor += dt * chorro * 16.0 * exp(-dot(e, e) / 0.008);
  // El suelo apagado sigue humeando.
  vapor += dt * humo * muerto * smoothstep(0.1, 0.0, uv.y) * (0.4 + 5.0 * foco);
  salida = vec4(max(t, base * (1.0 - muerto)), clamp(vapor, 0.0, 1.5), 0, 1);
}`;

const PINTAR = `${COMUN}
uniform sampler2D calor;
uniform float fuerza, fase;
#ifdef EDIFICIO
uniform sampler2D dibujo, focos;
#endif
vec3 cuerpoNegro(float t) {
  vec3 c = mix(vec3(0.0), vec3(0.42, 0.035, 0.0), smoothstep(0.0, 0.16, t));
  c = mix(c, vec3(0.93, 0.2, 0.012), smoothstep(0.1, 0.34, t));
  c = mix(c, vec3(1.0, 0.47, 0.05), smoothstep(0.3, 0.56, t));
  c = mix(c, vec3(1.0, 0.76, 0.27), smoothstep(0.54, 0.92, t));
  return mix(c, vec3(1.0, 0.95, 0.76), smoothstep(0.95, 1.4, t));
}
// Cinco octavas: masas grandes con el borde deshilachado.
float humareda(vec2 p) {
  float suma = 0.0, peso = 0.5;
  for (int i = 0; i < 5; i++) {
    suma += peso * ruido(p);
    p = mat2(1.6, 1.2, -1.2, 1.6) * p + 11.3 + vec2(0, -tiempo * 0.05);
    peso *= 0.52;
  }
  return suma;
}
float halo(float nivel, float r) {
  vec2 e = r / vec2(proporcion, 1.0);
  return (textureLod(calor, uv + vec2(e.x, 0), nivel).x + textureLod(calor, uv - vec2(e.x, 0), nivel).x
        + textureLod(calor, uv + vec2(0, e.y), nivel).x + textureLod(calor, uv - vec2(0, e.y), nivel).x) * 0.25;
}
void main() {
  vec2 p = vec2(uv.x * proporcion, uv.y);
  // Hebras finas que suben dentro de la llama.
#ifdef EDIFICIO
  // Se ve de lejos: el detalle es más pequeño.
  const float lejos = 1.9;
#else
  const float lejos = 1.0;
#endif
  vec2 q = lejos * p * vec2(26.0, 11.0) - vec2(0, tiempo * 5.2);
  vec2 temblor = vec2(nubes(q), nubes(q + 31.0)) - 0.5;
  float t = texture(calor, uv + temblor * vec2(0.014 / proporcion, 0.02) / lejos).x;
  float hebras = nubes(lejos * p * vec2(44.0, 12.0) + temblor * 2.5 - vec2(0, tiempo * 5.8));
  t *= 0.62 + 0.76 * hebras;

  float alfa_fija = 0.0;
  // Abajo se enfría hasta brasa roja en vez de volverse gris.
  float suelo = smoothstep(-0.005, 0.1, uv.y + (nubes(vec2(p.x * 5.0, tiempo * 0.3)) - 0.5) * 0.05);
#ifdef EDIFICIO
  suelo = 1.0;
#endif
  t *= mix(0.3, 1.0, suelo);

  vec3 color = cuerpoNegro(t);
  // El aire de alrededor se ilumina.
  color += vec3(1.0, 0.3, 0.05) * (halo(3.0, 0.02) * 0.1 + halo(5.0, 0.06) * 0.2);
#ifndef EDIFICIO
  color += vec3(0.85, 0.16, 0.03) * exp(-uv.y * 4.2) * 0.17 * fuerza;
#else
  // La luz del incendio ilumina la nave, el humo y el suelo mojado.
  const float piso = ${SUELO};
  bool charco = uv.y < piso;
  float onda = (nubes(vec2(p.x * 9.0, uv.y * 90.0 - tiempo * 0.6)) - 0.5) * 0.02;
  vec2 mira = charco ? vec2(uv.x + onda / proporcion, piso + (piso - uv.y) * 2.1) : uv;
  float luz6 = textureLod(calor, mira, 6.0).x, luz5 = textureLod(calor, mira, 5.0).x, luz4 = textureLod(calor, mira, 4.0).x;
  float brillo = luz6 * 1.5 + luz5 * 0.8 + luz4 * 0.5;
  vec4 obra = texture(dibujo, mira);
  vec2 hueco = texture(focos, mira).xy;
  float ardiendo = smoothstep(hueco.y, hueco.y + 0.12, fase * 1.08 + 0.05) * hueco.x;
  // Hollín encima de cada hueco quemado.
  vec2 debajo = texture(focos, mira - vec2(0.0, 0.035)).xy;
  float hollin = debajo.x * smoothstep(debajo.y, debajo.y + 0.3, fase * 1.1) * (0.6 + 0.5 * nubes(p * 30.0));
  vec3 cielo = vec3(0.09, 0.098, 0.106) + vec3(0.5, 0.13, 0.03) * luz6 * 0.6;
  vec3 pared = obra.rgb * (vec3(0.23, 0.265, 0.32) + vec3(1.0, 0.4, 0.11) * brillo * 1.7) * (1.0 - 0.75 * clamp(hollin, 0.0, 1.0));
  vec3 fondo = mix(cielo, pared, obra.a);
  fondo = mix(fondo, vec3(0.95, 0.36, 0.05) * (0.55 + 0.6 * nubes(p * 24.0 - vec2(0, tiempo * 2.0))), ardiendo * 0.8);
  if (charco) {
    vec3 reflejo = cuerpoNegro(textureLod(calor, mira, 1.5).x * 0.9);
    float hondo = (piso - uv.y) / piso;
    fondo = vec3(0.05, 0.053, 0.058) + (fondo + reflejo) * mix(0.42, 0.12, hondo) + vec3(0.6, 0.18, 0.03) * luz5 * 0.25;
    color *= 0.0;
  }
  float delante = clamp(max(color.r, color.g) * 1.35, 0.0, 1.0);
  color = fondo * (1.0 - delante) + color;
#endif
  // Se funde con el suelo, para que no haya un corte al bajar.
  color *= suelo;
#ifdef EDIFICIO
  alfa_fija = 1.0;
#endif
  color += (azar(gl_FragCoord.xy + fract(tiempo) * 91.0) - 0.5) / 160.0;
  color = max(color, 0.0);
  float alfa = max(alfa_fija, clamp(max(color.r, max(color.g, color.b)), 0.0, 1.0));

  salida = vec4(min(color, 1.0), alfa);
  if (textureLod(calor, uv, 5.0).y < 0.003) return;

  // Humo con volumen: bolas que se enroscan al subir, con luz desde arriba y reflejo del fuego.
  vec2 h = p * 2.4 - vec2(0, tiempo * 0.3);
  vec2 rizo = vec2(nubes(h + tiempo * 0.06), nubes(h + 23.0 - tiempo * 0.04)) - 0.5;
  float bola = humareda(h + rizo * 0.9);
  float arriba = humareda(h + rizo * 0.9 + vec2(-0.07, 0.13));
  vec2 doblez = rizo * vec2(0.12 / proporcion, 0.12);
  float denso = textureLod(calor, uv + doblez, 2.5).y * 0.6 + textureLod(calor, uv + doblez * 1.6, 4.0).y * 0.4;
  float tapa = clamp((1.0 - exp(-denso * 2.4)) * smoothstep(0.12, 0.78, bola + denso * 0.2), 0.0, 0.94);
  // Nunca llega a blanco: encima va texto blanco.
  float luz = clamp(0.21 + (bola - 0.48) * 0.35 + (bola - arriba) * 0.75, 0.08, 0.42);
  vec3 gris = luz * vec3(1.0, 0.99, 0.98) + vec3(0.9, 0.3, 0.06) * halo(4.0, 0.07) * (0.3 + luz * 2.0);
  salida = vec4(mix(min(color, 1.0), gris, tapa), mix(alfa, 1.0, tapa));
}`;

const VERTICE_CHISPA = `#version 300 es
layout(location = 0) in vec4 chispa;
uniform float escala;
out float vida;
void main() {
  vida = chispa.w;
  gl_Position = vec4(chispa.xy * 2.0 - 1.0, 0.0, 1.0);
  gl_PointSize = chispa.z * escala;
}`;
const FRAGMENTO_CHISPA = `#version 300 es
precision mediump float;
in float vida;
out vec4 salida;
void main() {
  float d = length(gl_PointCoord - 0.5) * 2.0;
  float a = (smoothstep(0.4, 0.1, d) + 0.35 * pow(max(0.0, 1.0 - d), 2.0)) * vida;
  vec3 color = mix(vec3(1.0, 0.25, 0.03), vec3(1.0, 0.82, 0.45), vida);
  salida = vec4(color * a, a);
}`;

type Campo = { textura: WebGLTexture; marco: WebGLFramebuffer; ancho: number; alto: number };
type Estado = {
  fuerza: number;
  raton: [number, number];
  soplo: [number, number];
  /** De 0 (todo arde) a 1 (todo apagado). */
  apaga: number;
  chorro: number;
  humo: number;
  /** Solo en la empresa: cuánto se ha extendido el incendio. */
  fase?: number;
};
type Doble = { leer: Campo; escribir: Campo };

type Edificio = (ancho: number, alto: number) => { dibujo: HTMLCanvasElement; focos: HTMLCanvasElement };

export function crearHoguera(lienzo: HTMLCanvasElement, edificio?: Edificio) {
  const gl = lienzo.getContext("webgl2", { antialias: false, depth: false });
  if (!gl || !(gl.getExtension("EXT_color_buffer_float") || gl.getExtension("EXT_color_buffer_half_float"))) return null;

  const crearPrograma = (vertice: string, fragmento: string) => {
    const programa = gl.createProgram();
    for (const [tipo, codigo] of [[gl.VERTEX_SHADER, vertice], [gl.FRAGMENT_SHADER, fragmento]] as const) {
      const sombreador = gl.createShader(tipo)!;
      gl.shaderSource(sombreador, edificio ? codigo.replace("300 es\n", "300 es\n#define EDIFICIO\n") : codigo);
      gl.compileShader(sombreador);
      gl.attachShader(programa, sombreador);
    }
    gl.linkProgram(programa);
    const lugares = new Map<string, WebGLUniformLocation | null>();
    return {
      programa,
      vale: () => gl.getProgramParameter(programa, gl.LINK_STATUS) as boolean,
      u(nombre: string) {
        if (!lugares.has(nombre)) lugares.set(nombre, gl.getUniformLocation(programa, nombre));
        return lugares.get(nombre)!;
      },
    };
  };
  // Preguntar si un programa vale obliga a esperar a que se compile. Con esta extensión se puede mirar sin parar la página.
  const enParalelo = gl.getExtension("KHR_parallel_shader_compile");
  const pasos = {
    aire: crearPrograma(VERTICE, AIRE),
    divergencia: crearPrograma(VERTICE, DIVERGENCIA),
    presion: crearPrograma(VERTICE, PRESION),
    corregir: crearPrograma(VERTICE, CORREGIR),
    calor: crearPrograma(VERTICE, CALOR),
    pintar: crearPrograma(VERTICE, PINTAR),
    chispas: crearPrograma(VERTICE_CHISPA, FRAGMENTO_CHISPA),
  };
  const vale = () => Object.values(pasos).every((p) => p.vale());
  if (!edificio && !vale()) return null;

  const crearCampo = (ancho: number, alto: number, niveles = false): Campo => {
    const textura = gl.createTexture();
    const marco = gl.createFramebuffer();
    gl.bindTexture(gl.TEXTURE_2D, textura);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, niveles ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, ancho, alto, 0, gl.RGBA, gl.HALF_FLOAT, null);
    if (niveles) gl.generateMipmap(gl.TEXTURE_2D);
    gl.bindFramebuffer(gl.FRAMEBUFFER, marco);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, textura, 0);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    return { textura, marco, ancho, alto };
  };
  const doble = (ancho: number, alto: number, niveles = false): Doble => ({
    leer: crearCampo(ancho, alto, niveles),
    escribir: crearCampo(ancho, alto, niveles),
  });

  let campos: { aire: Doble; presion: Doble; calor: Doble; divergencia: Campo } | null = null;
  const subir = (textura: WebGLTexture, imagen: HTMLCanvasElement) => {
    gl.bindTexture(gl.TEXTURE_2D, textura);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, imagen);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  };
  const obra = edificio && { dibujo: { textura: gl.createTexture() }, focos: { textura: gl.createTexture() } };
  let proporcion = 1;
  let vueltas = 18;
  let nitidez = 1;
  let altura = 0.3;

  const soltarCampos = () => {
    if (!campos) return;
    const { aire, presion, calor, divergencia } = campos;
    for (const c of [aire.leer, aire.escribir, presion.leer, presion.escribir, calor.leer, calor.escribir, divergencia]) {
      gl.deleteTexture(c.textura);
      gl.deleteFramebuffer(c.marco);
    }
  };
  const medir = () => {
    lienzo.width = Math.max(1, Math.round(lienzo.clientWidth * nitidez));
    lienzo.height = Math.max(1, Math.round(lienzo.clientHeight * nitidez));
  };

  const CHISPAS = 70;
  const chispas = Array.from({ length: CHISPAS }, () => ({ x: 0, y: 2, vx: 0, vy: 0, vida: 0, dura: 1, talla: 2, fase: 0 }));
  const datos = new Float32Array(CHISPAS * 4);
  const vacio = gl.createVertexArray();
  const conChispas = gl.createVertexArray();
  const bufer = gl.createBuffer();
  gl.bindVertexArray(conChispas);
  gl.bindBuffer(gl.ARRAY_BUFFER, bufer);
  gl.bufferData(gl.ARRAY_BUFFER, datos.byteLength, gl.DYNAMIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0);

  const correr = (
    paso: (typeof pasos)["aire"],
    destino: Campo | null,
    texturas: Record<string, Pick<Campo, "textura">>,
    numeros: Record<string, number | [number, number]> = {},
  ) => {
    gl.useProgram(paso.programa);
    Object.entries(texturas).forEach(([nombre, campo], i) => {
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.bindTexture(gl.TEXTURE_2D, campo.textura);
      gl.uniform1i(paso.u(nombre), i);
    });
    for (const [nombre, valor] of Object.entries(numeros)) {
      if (typeof valor === "number") gl.uniform1f(paso.u(nombre), valor);
      else gl.uniform2f(paso.u(nombre), valor[0], valor[1]);
    }
    gl.uniform1f(paso.u("proporcion"), proporcion);
    gl.bindFramebuffer(gl.FRAMEBUFFER, destino?.marco ?? null);
    gl.viewport(0, 0, destino?.ancho ?? lienzo.width, destino?.alto ?? lienzo.height);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const girar = (d: Doble) => {
    [d.leer, d.escribir] = [d.escribir, d.leer];
  };

  return {
    vale,
    compilada: () =>
      !enParalelo || Object.values(pasos).every((p) => gl.getProgramParameter(p.programa, enParalelo.COMPLETION_STATUS_KHR)),
    ajustar() {
      medir();
      soltarCampos();
      proporcion = lienzo.clientWidth / lienzo.clientHeight;
      const estrecha = proporcion < 1;
      const n = estrecha ? 224 : 208;
      vueltas = estrecha ? 14 : 20;
      altura = estrecha ? 0.09 : 0.11;
      if (edificio && obra) {
        altura = 0.4;
        const capas = edificio(lienzo.clientWidth, lienzo.clientHeight);
        subir(obra.dibujo.textura, capas.dibujo);
        subir(obra.focos.textura, capas.focos);
      }
      const ancho = Math.max(32, Math.round(n * proporcion));
      campos = {
        aire: doble(ancho, n),
        presion: doble(ancho, n),
        divergencia: crearCampo(ancho, n),
        calor: doble(ancho * 2, n * 2, true),
      };
    },
    /** Dibuja con menos resolución si el equipo no llega. */
    aligerar() {
      if (nitidez <= 0.5) return;
      nitidez -= 0.25;
      medir();
    },
    simular(dt: number, tiempo: number, estado: Estado) {
      if (!campos) return;
      const { fuerza, raton, soplo, apaga, chorro, humo, fase = 1 } = estado;
      const { aire, presion, calor, divergencia } = campos;
      gl.disable(gl.BLEND);
      gl.bindVertexArray(vacio);
      const paso: [number, number] = [1 / aire.leer.ancho, 1 / aire.leer.alto];
      correr(pasos.aire, aire.escribir, { aire: aire.leer, calor: calor.leer }, { paso, dt, tiempo, raton, soplo, apaga, chorro });
      girar(aire);
      correr(pasos.divergencia, divergencia, { aire: aire.leer }, { paso });
      for (let i = 0; i < vueltas; i++) {
        correr(pasos.presion, presion.escribir, { presion: presion.leer, divergencia }, { paso });
        girar(presion);
      }
      correr(pasos.corregir, aire.escribir, { presion: presion.leer, aire: aire.leer }, { paso });
      girar(aire);
      // En la empresa el calor sube deprisa: en pasos cortos no deja rayas en las llamas.
      const partes = edificio ? 3 : 1;
      for (let i = 1; i <= partes; i++) {
        const texturas = { aire: aire.leer, calor: calor.leer, ...(obra && { focos: obra.focos }) };
        correr(pasos.calor, calor.escribir, texturas, { dt: dt / partes, tiempo: tiempo - dt + (dt * i) / partes, fuerza, altura, apaga, chorro, humo, fase });
        girar(calor);
      }

      for (const c of chispas) {
        c.vida -= dt / c.dura;
        if (c.vida <= 0) {
          // Nacen a ratos, no todas a la vez.
          if (Math.random() > dt * 0.4 * fuerza * (edificio ? fase * 1.5 : 1 - apaga)) continue;
          Object.assign(c, {
            x: Math.random(),
            y: 0.06 + Math.random() * altura,
            vx: 0,
            vy: 0.16 + Math.random() * 0.24,
            vida: 1,
            dura: 1.6 + Math.random() * 2.6,
            talla: 3 + Math.random() ** 3 * 6,
            fase: Math.random() * 40,
          });
        }
        const giro = Math.sin(c.y * 13 + c.fase + tiempo * 1.7) + Math.sin(c.y * 31 + c.fase * 2 - tiempo * 2.9) * 0.6;
        c.vx += (giro * 0.055 - c.vx) * dt * 4;
        c.x += (c.vx * dt) / proporcion;
        c.y += c.vy * dt;
      }
    },
    pintar(tiempo: number, fuerza: number, fase = 1) {
      if (!campos) return;
      const { leer } = campos.calor;
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, leer.textura);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.disable(gl.BLEND);
      gl.bindVertexArray(vacio);
      correr(pasos.pintar, null, { calor: leer, ...obra }, { tiempo, fuerza, fase });

      chispas.forEach((c, i) => {
        const titila = 0.75 + 0.25 * Math.sin(tiempo * 9 + c.fase);
        const brillo = Math.max(0, Math.min(1, c.vida * 1.6)) * Math.min(1, (1 - c.vida) * 9) * titila;
        datos.set([c.x, c.y, c.talla * 2, brillo], i * 4);
      });
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.useProgram(pasos.chispas.programa);
      gl.bindVertexArray(conChispas);
      gl.bindBuffer(gl.ARRAY_BUFFER, bufer);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, datos);
      gl.uniform1f(pasos.chispas.u("escala"), nitidez);
      gl.drawArrays(gl.POINTS, 0, CHISPAS);
    },
  };
}
