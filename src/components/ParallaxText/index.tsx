import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
  wrap,
} from "motion/react";
import { useLayoutEffect, useRef, useState } from "react";
import styles from "./styles.module.css";

interface ParallaxProps {
  children: React.ReactNode;
  baseVelocity?: number;
}

/** Píxeles por segundo por cada unidad de `baseVelocity`. */
const PX_PER_VELOCITY = 20;

/**
 * Marquee que reacciona a la velocidad del scroll.
 *
 * Mide el ancho real de una copia del contenido (`period`) y repite las copias
 * necesarias para cubrir el viewport, así el bucle es continuo sin importar el
 * ancho del texto, la fuente o el tamaño de pantalla.
 */
export function ParallaxText({ children, baseVelocity = 100 }: ParallaxProps) {
  const baseX = useMotionValue(0);
  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, {
    damping: 50,
    stiffness: 400,
  });
  const velocityFactor = useTransform(smoothVelocity, [0, 1000], [0, 5], {
    clamp: false,
  });

  const scrollerRef = useRef<HTMLDivElement>(null);
  const periodRef = useRef(1);
  const [copies, setCopies] = useState(3);

  // Distancia entre el inicio de dos copias consecutivas (incluye el margen).
  useLayoutEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;

    const measure = () => {
      const [first, second] = Array.from(scroller.children) as HTMLElement[];
      if (!first || !second) return;
      const period = second.offsetLeft - first.offsetLeft;
      if (period <= 0) return;
      periodRef.current = period;
      const needed = Math.ceil(window.innerWidth / period) + 2;
      setCopies((current) => (current === needed ? current : needed));
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(scroller.children[0]);
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  // x oscila en [-period, 0): al llegar al final salta una copia, sin costura.
  const x = useTransform(
    baseX,
    (v) => `${-wrap(0, periodRef.current, v)}px`,
  );

  const directionFactor = useRef<number>(1);
  useAnimationFrame((_t, delta) => {
    let moveBy =
      directionFactor.current *
      baseVelocity *
      PX_PER_VELOCITY *
      (delta / 1000);

    /** Cambia la dirección cuando se invierte el sentido del scroll. */
    if (velocityFactor.get() < 0) {
      directionFactor.current = -1;
    } else if (velocityFactor.get() > 0) {
      directionFactor.current = 1;
    }

    moveBy += directionFactor.current * moveBy * velocityFactor.get();

    baseX.set(baseX.get() + moveBy);
  });

  return (
    <div className={styles["parallax"]}>
      <motion.div
        ref={scrollerRef}
        className={styles["scroller"]}
        style={{ x, willChange: "transform" }}
      >
        {Array.from({ length: copies }, (_, i) => (
          <span key={i}>{children} </span>
        ))}
      </motion.div>
    </div>
  );
}
