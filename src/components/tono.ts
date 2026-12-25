/** Copia en <html> el tono de la sección que queda bajo la cabecera. */
export function actualizarTono() {
  const bajoCabecera = [...document.querySelectorAll<HTMLElement>("main [data-tono]")].find((seccion) => {
    const { top, bottom } = seccion.getBoundingClientRect();
    return top <= 40 && bottom > 40;
  });
  const tono = bajoCabecera?.dataset.tono;
  if (tono && document.documentElement.dataset.tono !== tono) document.documentElement.dataset.tono = tono;
}
