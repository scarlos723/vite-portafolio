import { motion } from "motion/react";
import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { useI18n } from "../i18n/context";

// three.js va en su propio chunk: no bloquea el primer render del texto
const NeonSphere = lazy(() => import("./NeonSphere"));

const COMMAND = "whoami";

const useTyped = (text: string, delay = 600, speed = 90) => {
  const reduced =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const [count, setCount] = useState(reduced ? text.length : 0);

  useEffect(() => {
    if (reduced) return;
    let i = 0;
    let interval: number | undefined;
    const timeout = window.setTimeout(() => {
      interval = window.setInterval(() => {
        i += 1;
        setCount(i);
        if (i >= text.length) window.clearInterval(interval);
      }, speed);
    }, delay);
    return () => {
      window.clearTimeout(timeout);
      window.clearInterval(interval);
    };
  }, [text, delay, speed, reduced]);

  return { typed: text.slice(0, count), done: count >= text.length };
};

export const Banner = () => {
  const { me } = useI18n();
  const { typed, done } = useTyped(COMMAND);
  const textRef = useRef<HTMLDivElement>(null);
  const blackoutRef = useRef<HTMLDivElement>(null);

  // 0 → 1 mientras el banner está fijado (90dvh de scroll); es el mismo
  // recorrido que usa la cámara dentro de NeonSphere.
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const p = Math.min(1, Math.max(0, window.scrollY / (window.innerHeight * 0.9)));
      const text = textRef.current;
      const black = blackoutRef.current;
      if (text) {
        const o = 1 - Math.min(1, Math.max(0, (p - 0.35) / 0.35));
        text.style.opacity = String(o);
        text.style.pointerEvents = o < 0.2 ? "none" : "auto";
      }
      if (black) {
        black.style.opacity = String(Math.min(1, Math.max(0, (p - 0.7) / 0.3)));
      }
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div className="relative h-[190dvh] bg-[#02050a]">
      <div
        className="sticky top-0 h-dvh overflow-hidden"
        style={{
          backgroundImage:
            "radial-gradient(ellipse at 50% 100%, rgba(10,186,255,0.18), transparent 60%)",
        }}
      >
        <Suspense fallback={null}>
          <NeonSphere />
        </Suspense>

        {/* al terminar la inmersión el fondo queda negro, igual que la sección siguiente */}
        <div
          ref={blackoutRef}
          aria-hidden="true"
          style={{ opacity: 0 }}
          className="pointer-events-none absolute inset-0 z-10 bg-black"
        />

        <div
          ref={textRef}
          className="absolute inset-x-0 top-0 z-20 px-4 pt-24 lg:pt-16 xl:pt-32 text-center font-mono text-slate-100"
        >
          <p className="text-sm xl:text-base text-slate-400 mb-4 select-none">
            <span className="text-emerald-400">carlos@aws</span>
            <span className="text-slate-400">:</span>
            <span className="text-sky-400">~</span>
            <span className="text-slate-400">$ </span>
            <span className="text-slate-100">{typed}</span>
            <span
              aria-hidden="true"
              className="ml-0.5 inline-block h-[1.1em] w-[0.55em] translate-y-[0.2em] bg-emerald-400 animate-pulse"
            />
          </p>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={done ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          >
            <h1
              className="text-4xl xl:text-6xl font-bold tracking-tight text-white"
              style={{
                textShadow:
                  "0 0 12px rgba(10,186,255,0.7), 0 0 40px rgba(34,88,253,0.5)",
              }}
            >
              {me.name}
            </h1>
            <p className="mt-3 text-base xl:text-xl text-cyan-100/80 md:w-120 xl:w-160 mx-auto">
              {me.title}
            </p>
            <a
              className="mt-6 xl:mt-10 inline-block rounded border border-cyan-400/60 px-4 py-2 text-sm text-cyan-300 transition hover:bg-cyan-400/10 hover:shadow-[0_0_20px_rgba(10,186,255,0.5)]"
              href={me.linkedin}
              target="_blank"
              rel="noreferrer"
            >
              [ linkedin ]
            </a>
          </motion.div>
        </div>
      </div>
    </div>
  );
};
