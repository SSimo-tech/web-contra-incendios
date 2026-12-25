"use client";

import Link from "next/link";
import type { ComponentProps } from "react";

/** Enlace a una sección. Next no vuelve a bajar si la dirección ya termina en esa ancla; esto sí. */
export function Ancla({ href, ...resto }: Omit<ComponentProps<typeof Link>, "href" | "onClick"> & { href: `#${string}` }) {
  return <Link href={href} onClick={() => document.getElementById(href.slice(1))?.scrollIntoView()} {...resto} />;
}
