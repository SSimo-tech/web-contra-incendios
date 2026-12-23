import type { Metadata } from "next";
import Link from "next/link";
import { DatosTitular, PaginaLegal } from "@/components/pagina-legal";
import { empresa } from "@/config/empresa";

export const metadata: Metadata = {
  title: `Aviso legal | ${empresa.nombre}`,
  description: "Datos del titular y condiciones de uso de esta web.",
};

export default function AvisoLegal() {
  return (
    <PaginaLegal titulo="Aviso legal">
      <h2>Quién es el titular de esta web</h2>
      <p>
        Estos son los datos que exige el artículo 10 de la Ley 34/2002, de servicios de la sociedad de la información y
        de comercio electrónico:
      </p>
      <DatosTitular />

      <h2>Para qué sirve</h2>
      <p>
        Esta web informa sobre nuestros servicios de protección contra incendios y permite pedir un presupuesto por
        WhatsApp. No se venden productos ni se contratan servicios directamente en ella.
      </p>

      <h2>Presupuestos y servicios</h2>
      <p>
        La información de esta web es general y no es una oferta en firme. El precio, el alcance y las condiciones de
        cada trabajo serán los del presupuesto que te entreguemos y aceptes.
      </p>
      <p>
        Las imágenes de los equipos son ilustraciones. Los modelos instalados pueden tener otro aspecto. Los equipos que
        necesita cada espacio dependen de su uso y de la normativa que se le aplique.
      </p>

      <h2>Uso de la web</h2>
      <p>
        Puedes consultarla libre y gratuitamente. Te pedimos que hagas un uso lícito de ella y que no intentes dañarla ni
        impedir que otras personas la usen.
      </p>

      <h2>Propiedad intelectual</h2>
      <p>
        Los textos, el diseño y las imágenes son del titular o se usan con permiso o licencia. No se pueden copiar ni
        utilizar con fines comerciales sin autorización, salvo en los casos que permite la ley.
      </p>

      <h2>Responsabilidad y enlaces</h2>
      <p>
        Procuramos que la información sea correcta y esté al día, aunque puede contener errores o dejar de estar
        disponible de forma temporal. El botón de presupuesto abre WhatsApp, un servicio ajeno con sus propias
        condiciones. Nada de este aviso limita los derechos que la ley te reconoce como consumidor ni las
        responsabilidades que no se pueden excluir.
      </p>

      <h2>Datos personales</h2>
      <p>
        Explicamos cómo tratamos tus datos en la <Link href="/privacidad">política de privacidad</Link>.
      </p>

      <h2>Ley aplicable</h2>
      <p>
        Se aplica la ley española. Si hay un conflicto, serán competentes los juzgados que correspondan según la ley; si
        eres consumidor, podrás acudir a los de tu domicilio.
      </p>
    </PaginaLegal>
  );
}
