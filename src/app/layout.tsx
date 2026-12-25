import type { Metadata } from "next";
import { Archivo } from "next/font/google";
import { Asistente } from "@/components/asistente";
import { Llamada } from "@/components/llamada";
import { empresa } from "@/config/empresa";
import "./globals.css";

const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  axes: ["wdth"],
});

export const metadata: Metadata = {
  title: `Protección contra incendios para negocios | ${empresa.nombre}`,
  description:
    "Sistemas de detección de incendios: centrales, detectores, pulsadores y sirenas, también vía radio. También extintores y mangueras. Pide presupuesto por WhatsApp.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={`${archivo.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        {children}
        <Asistente />
        <Llamada />
      </body>
    </html>
  );
}
