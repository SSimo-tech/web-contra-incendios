// Genera la web estática en la carpeta "out". Destino: "pages" o "netlify".
import { execSync } from "node:child_process";
import { copyFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

export function generar(destino) {
  execSync("npx next build", { stdio: "inherit", env: { ...process.env, DESTINO: destino } });
  writeFileSync("out/.nojekyll", "");

  // En Windows, Next guarda "__next.ruta/__PAGE__.txt", pero el navegador pide "__next.ruta.__PAGE__.txt".
  for (const ruta of readdirSync("out", { recursive: true })) {
    const partes = ruta.split(/[\\/]/);
    const inicio = partes.findIndex((parte) => parte.startsWith("__next."));
    if (inicio === -1 || inicio === partes.length - 1 || !ruta.endsWith(".txt")) continue;
    copyFileSync(join("out", ruta), join("out", ...partes.slice(0, inicio), partes.slice(inicio).join(".")));
  }
}
