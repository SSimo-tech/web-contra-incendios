// Lo que sabe el asistente. No usa inteligencia artificial: busca palabras en la pregunta y
// da la respuesta escrita aquí. Para enseñarle algo nuevo, añade un tema.
export type Accion = "llamada" | "whatsapp" | "presupuesto" | "servicios" | "plano";
export type Respuesta = { texto: string; acciones?: Accion[] };
type Tema = Respuesta & { claves: RegExp };

export const sugerencias = ["¿Qué necesita mi negocio?", "¿Cuánto cuesta?", "¿Hay que hacer obra?", "¿Hacéis el mantenimiento?"];

export const saludo: Respuesta = {
  texto: "Hola, soy el asistente automático de MHDFire. Pregúntame por equipos, precios, instalación o mantenimiento.",
};

const emergencia: Respuesta = {
  texto: "Si hay fuego ahora mismo, sal del edificio y llama al 112. Este chat no avisa a los bomberos.",
};

const temas: Tema[] = [
  {
    claves: /precio|cuanto (cuesta|vale|sale|cobra)|cuesta|coste|presupuesto|tarifa|caro|barato|pagar/g,
    texto: "Depende del tamaño del espacio y de los equipos que hagan falta. Te preparamos un presupuesto a medida, solo con lo necesario.",
    acciones: ["llamada", "presupuesto"],
  },
  {
    claves: /obra|cable|instala|montar|montaje|colocar|via radio|inalambric/g,
    texto: "Hay equipos vía radio, sin cable entre ellos, que evitan buena parte del cableado. Te diremos qué opción encaja mejor en tu espacio.",
    acciones: ["llamada", "servicios"],
  },
  {
    claves: /manten|revis|averia|repar|no funciona|estropea|pila|bateria/g,
    texto: "Sí, también nos encargamos del mantenimiento. Un equipo sin revisar puede fallar justo cuando hace falta.",
    acciones: ["llamada", "whatsapp"],
  },
  {
    claves: /falsa|salta sol|pita|sin motivo/g,
    texto: "Pueden ocurrir. Elegir bien cada detector, ponerlo en su sitio y revisarlo ayuda a evitarlas. Si ya tienes un sistema que salta solo, cuéntanoslo.",
    acciones: ["llamada", "whatsapp"],
  },
  {
    claves: /obligator|ley\b|legal|normativa|norma\b|licencia|multa|inspeccion|certificad/g,
    texto: "Depende de la actividad, la superficie y el tipo de edificio. No quiero darte un dato equivocado: lo vemos contigo en una llamada.",
    acciones: ["llamada"],
  },
  {
    claves: /extintor|manguera|\bbie\b/g,
    texto: "Sí, también trabajamos con extintores y mangueras. En el plano puedes ver dónde suelen ir.",
    acciones: ["plano", "presupuesto"],
  },
  {
    claves: /detector|humo|sirena|central|pulsador|equipo|producto|que (vendeis|teneis|haceis|ofreceis)|servicio|como funciona/g,
    texto: "Los detectores notan el humo y los pulsadores dan la alarma a mano. La central recibe la señal y activa las sirenas. La central vía radio, además, te avisa en el móvil.",
    acciones: ["servicios", "llamada"],
  },
  {
    claves: /necesit|recomiend|nave|local|tienda|bar\b|restaurante|oficina|almacen|edificio|comunidad|garaje|hotel|taller|negocio|empresa/g,
    texto: "Trabajamos en naves, locales y edificios. Lo que necesitas depende de los metros, la actividad y cómo esté repartido el espacio. Mira el plano para hacerte una idea y lo concretamos por teléfono.",
    acciones: ["plano", "llamada"],
  },
  {
    claves: /horario|abris|abierto|zona|donde estais|direccion|ciudad|provincia|desplaza|cuanto tarda|plazo|cuando pod/g,
    texto: "Ese dato no lo tengo. Pregúntalo por WhatsApp o deja tu teléfono y te lo contamos.",
    acciones: ["whatsapp", "llamada"],
  },
  {
    claves: /persona|humano|agente|llam|telefono|contact|hablar|whats|correo|email/g,
    texto: "Claro. Deja tu teléfono y te llamamos, o escríbenos por WhatsApp.",
    acciones: ["llamada", "whatsapp"],
  },
  {
    claves: /privacidad|mis datos|cookies/g,
    texto: "Lo que escribes en este chat no se envía ni se guarda. Lo demás está en la política de privacidad, al pie de la página.",
  },
];

const cortesia: [RegExp, Respuesta][] = [
  [/^(hola|buenas|buenos dias|hey)\b/, { texto: "¡Hola! ¿Qué quieres proteger: una nave, un local o un edificio?" }],
  [/gracias|perfecto|genial|adios|hasta luego/, { texto: "A ti. Si te surge otra duda, aquí estoy." }],
];

export function responder(pregunta: string): Respuesta {
  const p = pregunta.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  if (/\b112\b|bomberos|emergencia|socorro|(hay|tengo|veo) (un |una |mucho )?(fuego|incendio|llamas)|(?<!si )(hay|sale|veo) (mucho )?humo|se (esta )?quema|ardiendo|quemando/.test(p)) return emergencia;

  let mejor: Tema | undefined;
  let puntos = 0;
  for (const tema of temas) {
    const aciertos = p.match(tema.claves)?.length ?? 0;
    if (aciertos > puntos) [mejor, puntos] = [tema, aciertos];
  }
  return (
    mejor ??
    cortesia.find(([clave]) => clave.test(p))?.[1] ?? {
      texto: "Eso no lo sé contestar bien. Te lo aclara una persona por teléfono o por WhatsApp.",
      acciones: ["llamada", "whatsapp"],
    }
  );
}
