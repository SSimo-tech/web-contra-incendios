import { useEffect, useState, type RefObject } from "react";
import { paso } from "../salvado";

/** Si el lienzo está en pantalla y no lo tapa la otra sección durante el paso por la puerta. */
export function useALaVista(caja: RefObject<HTMLElement | null>, tapadaEn: number) {
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    let dentro = true;
    const mirar = () => setVisible(dentro && paso.etapa !== tapadaEn);
    const observador = new IntersectionObserver(([e]) => {
      dentro = e.isIntersecting;
      mirar();
    });
    if (caja.current) observador.observe(caja.current);
    addEventListener("paso", mirar);
    return () => {
      observador.disconnect();
      removeEventListener("paso", mirar);
    };
  }, [caja, tapadaEn]);
  return visible;
}
