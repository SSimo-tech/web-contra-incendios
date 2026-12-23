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
    "Sistemas de detección de incendios: centrales, detectores, pulsadores y sirenas, también vía radio. También extintores y mangueras. Pide presupuesto por WhatsApp.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={`${overpass.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
