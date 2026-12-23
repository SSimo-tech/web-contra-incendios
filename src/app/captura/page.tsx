"use client";
// TEMPORAL: para sacar las imágenes de public/equipos.
import dynamic from "next/dynamic";
const Captura = dynamic(() => import("./captura"), { ssr: false });
export default function P() { return <Captura />; }
