// Genera la web y la sube a la rama gh-pages, que es la que muestra GitHub Pages.
// Uso: npm run publicar   (con --solo-generar no sube nada)
import { execFileSync, execSync } from "node:child_process";
import { rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

execSync("npx next build", { stdio: "inherit", env: { ...process.env, GITHUB_PAGES: "1" } });
writeFileSync("out/.nojekyll", "");

if (!process.argv.includes("--solo-generar")) {
  // Índice aparte, para no tocar los cambios del proyecto ni el autoguardado.
  const indice = join(tmpdir(), `pages-${process.pid}.index`);
  const git = (...args) =>
    execFileSync("git", ["-c", "core.autocrlf=false", ...args], {
      encoding: "utf8",
      env: { ...process.env, GIT_INDEX_FILE: indice },
    }).trim();
  try {
    git("--git-dir=.git", "--work-tree=out", "add", "-A", "-f", ".");
    const arbol = git("write-tree");
    const version = git("commit-tree", arbol, "-m", "Publicar web");
    git("push", "--force", "origin", `${version}:refs/heads/gh-pages`);
    console.log("Publicada. En un par de minutos se verá en GitHub Pages.");
  } finally {
    rmSync(indice, { force: true });
  }
}
