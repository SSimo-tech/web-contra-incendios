import type { Metadata } from "next";
import { DatoEmpresa, DatosTitular, PaginaLegal } from "@/components/pagina-legal";
import { empresa } from "@/config/empresa";

export const metadata: Metadata = {
  title: `Política de privacidad | ${empresa.nombre}`,
  description: "Qué datos personales tratamos, para qué y cuáles son tus derechos.",
};

// Cada copia publicada nombra al proveedor que la aloja.
const alojamiento =
  process.env.DESTINO === "netlify"
    ? { nombre: "Netlify", politica: "https://www.netlify.com/privacy/" }
    : {
        nombre: "GitHub",
        politica: "https://docs.github.com/es/site-policy/privacy-policies/github-general-privacy-statement",
      };

export default function Privacidad() {
  return (
    <PaginaLegal titulo="Política de privacidad">
      <p className="text-xl leading-relaxed">
        Usamos tus datos solo para responderte y preparar tu presupuesto. No los vendemos ni te enviamos publicidad.
      </p>

      <h2>Responsable de tus datos</h2>
      <DatosTitular />

      <h2>Qué datos tratamos</h2>
      <ul>
        <li>Los que escribes en el formulario: nombre o empresa, teléfono, tipo de cliente y consulta.</li>
        <li>Los que escribes para que te llamemos: teléfono, correo electrónico y a qué hora prefieres.</li>
        <li>Tu número y tu perfil visible de WhatsApp, y lo que nos cuentes en la conversación.</li>
        <li>Los que hagan falta para el presupuesto o el trabajo, como la dirección del local.</li>
      </ul>
      <p>
        El formulario de presupuesto no guarda lo que escribes. Al pulsar «Enviar por WhatsApp» se abre WhatsApp con el
        mensaje preparado, y nosotros solo lo recibimos si tú lo envías. No incluyas datos delicados ni de otras personas
        si no son necesarios.
      </p>
      <p>
        Si pides que te llamemos, tus datos se envían a {alojamiento.nombre}, que los guarda para que podamos verlos. El chat
        da respuestas automáticas dentro de tu navegador: lo que escribes en él no se envía ni se guarda.
      </p>

      <h2>Para qué y con qué base legal</h2>
      <ul>
        <li>
          Responder a tu consulta y preparar tu presupuesto: son medidas previas a un contrato que tú nos pides (artículo
          6.1.b del RGPD). Si escribes en nombre de una empresa, nos basamos en el interés legítimo de atender a sus
          contactos (artículo 6.1.f).
        </li>
        <li>Hacer el trabajo, si aceptas el presupuesto: es la ejecución del contrato (artículo 6.1.b).</li>
        <li>Facturar y cumplir las normas fiscales y de seguridad: son obligaciones legales (artículo 6.1.c).</li>
      </ul>
      <p>
        No estás obligado a darnos tus datos, pero sin un nombre y un teléfono no podremos atender tu petición. No
        tomamos decisiones automatizadas ni elaboramos perfiles.
      </p>

      <h2>Cuánto tiempo los guardamos</h2>
      <ul>
        <li>Si no contratas: hasta un año desde nuestro último contacto.</li>
        <li>
          Si contratas: mientras dure la relación y, después, los plazos que marca la ley para facturas, garantías y
          posibles reclamaciones.
        </li>
      </ul>

      <h2>Quién más puede recibirlos</h2>
      <ul>
        <li>
          WhatsApp Ireland Limited, que presta el servicio de mensajería y trata los datos según su{" "}
          <a href="https://www.whatsapp.com/legal/privacy-policy-eea" target="_blank" rel="noopener">
            política de privacidad
          </a>
          .
        </li>
        <li>
          {alojamiento.nombre}, que aloja esta web, guarda las peticiones de llamada y puede registrar la dirección IP de quien la visita por seguridad, según su{" "}
          <a
            href={alojamiento.politica}
            target="_blank"
            rel="noopener"
          >
            declaración de privacidad
          </a>
          .
        </li>
        <li>Proveedores que nos ayudan en la gestión, como la asesoría, y administraciones públicas si la ley obliga.</li>
      </ul>
      <p>
        WhatsApp y {alojamiento.nombre} pueden tratar datos fuera del Espacio Económico Europeo, por ejemplo en Estados Unidos. En sus
        políticas explican las garantías que aplican, como las decisiones de adecuación o las cláusulas contractuales
        tipo de la Comisión Europea.
      </p>

      <h2>Tus derechos</h2>
      <p>
        Puedes pedirnos acceder a tus datos, corregirlos, borrarlos, limitar su uso, oponerte a él o recibirlos para
        llevarlos a otro sitio. Escríbenos a <DatoEmpresa dato="email" /> y dinos qué necesitas. Es gratis y responderemos
        en un plazo máximo de un mes. Si tenemos dudas razonables, podremos pedirte que confirmes tu identidad.
      </p>
      <p>
        Si crees que no hemos tratado bien tus datos, puedes reclamar ante la{" "}
        <a href="https://www.aepd.es" target="_blank" rel="noopener">
          Agencia Española de Protección de Datos
        </a>
        .
      </p>

      <h2>Cookies</h2>
      <p>Esta web no usa cookies ni herramientas de análisis o publicidad.</p>
      <p>
        Tu navegador recuerda, solo hasta que cierras la pestaña, que ya has visto la ventana de la llamada, para no
        enseñártela otra vez.
      </p>
    </PaginaLegal>
  );
}
