import type { Metadata } from "next";
import { Overpass } from "next/font/google";
import { empresa } from "@/config/empresa";
import "./globals.css";

const overpass = Overpass({
  variable: "--font-overpass",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: `Protección contra incendios para negocios | ${empresa.nombre}`,
  description:
    "Detección de incendios vía radio con Ajax y cableada con Detnov: detectores, pulsadores, sirenas y centrales. También extintores y mangueras. Pide presupuesto por WhatsApp.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={`${overpass.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
