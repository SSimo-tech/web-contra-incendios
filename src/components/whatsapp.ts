import { empresa } from "@/config/empresa";

/** Enlace a la conversación. Sin número en la configuración, WhatsApp pide elegir un contacto. */
export const enlaceWhatsApp = (mensaje: string) =>
  `https://wa.me/${empresa.whatsapp}?text=${encodeURIComponent(mensaje)}`;
