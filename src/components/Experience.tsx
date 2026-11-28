import {
  AnimatePresence,
  motion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import { useMemo, useRef, useState } from "react";

import { useI18n } from "../i18n/context";
import { PromptHeading, TerminalWindow } from "./Terminal";

export const Experience = () => {
  const { me, t } = useI18n();
  const containerRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"], // Cambiado para mejor control
  });

  // Suavizar el progreso global una sola vez
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001,
  });

  // Altura dinámica basada en cantidad de experiencias
  const sectionHeight = useMemo(
    () => `${me.experience.length * 100}vh`,
    [me.experience.length],
  );

  return (
    <div
      ref={containerRef}
      className="relative pt-20"
      style={{ height: sectionHeight }}
    >
      {/* Indicador de progreso */}
      {/* <motion.div
        className="fixed top-0 left-0 right-0 h-2 bg-cyan-400 origin-left z-50"
        style={{ scaleX: smoothProgress }}
      /> */}

      <section className="sticky top-12 h-screen flex flex-col items-center  overflow-hidden perspective-1200">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-12 px-4"
        >
          <PromptHeading
            cmd={t.experience.cmd}
            label={t.experience.label}
            className="text-base sm:text-xl md:text-3xl font-bold"
          />
        </motion.div>
        {me.experience.map((exp, i) => (
          <BackgroundTitle
            key={i}
            title={exp.title}
            index={i}
            total={me.experience.length}
            progress={smoothProgress}
          />
        ))}

        {/* Contenedor 3D - ¡CLAVE para el efecto! */}
        <div
          className="relative w-full max-w-3xl px-4"
          style={{
            perspective: "1200px",
            transformStyle: "preserve-3d",
          }}
        >
          {me.experience.map((exp, index) => (
            <ExperienceCard
              key={exp.title}
              experience={exp}
              index={index}
              total={me.experience.length}
              progress={smoothProgress}
            />
          ))}
        </div>
      </section>
    </div>
  );
};

interface Experience {
  title: string;
  company: string;
  description: string;
  dates: string;
  jobs: string[];
}

interface ExperienceCardProps {
  experience: Experience;
  index: number;
  total: number;
  progress: ReturnType<typeof useSpring>;
}

const slug = (v: string) =>
  v
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const ExperienceCard = ({
  experience,
  index,
  total,
  progress,
}: ExperienceCardProps) => {
  const { title, company, description, dates, jobs } = experience;
  const { t } = useI18n();
  const [open, setOpen] = useState(false);

  // Calcular rangos dinámicamente
  const step = 1 / total;
  const start = index * step;
  const center = start + step / 2;
  const end = (index + 1) * step;

  // Rotación 3D: entra desde 90deg, centro en 0deg, sale a -90deg
  const rotateX = useTransform(
    progress,
    [
      start - step * 0.2,
      start + step * 0.3,
      center,
      end - step * 0.3,
      end + step * 0.2,
    ],
    [90, 45, 0, -45, -90],
  );

  // Opacidad con overlap suave
  const opacity = useTransform(
    progress,
    [
      start - step * 0.1,
      start + step * 0.2,
      end - step * 0.2,
      end + step * 0.1,
    ],
    [0, 1, 1, 0],
  );

  // Escala para efecto de profundidad
  const scale = useTransform(progress, [start, center, end], [0.85, 1, 0.85]);

  // Z-index dinámico - la activa siempre arriba
  // const zIndex = useTransform(
  //   progress,
  //   [start, center, end],
  //   [index, index + 100, index],
  // );

  // Aplicar spring solo a transformaciones
  const springRotateX = useSpring(rotateX, { stiffness: 80, damping: 20 });
  const springScale = useSpring(scale, { stiffness: 100, damping: 25 });

  // Las tarjetas están apiladas: solo la visible debe recibir clics.
  const pointerEvents = useTransform(opacity, (o) =>
    o > 0.5 ? "auto" : "none",
  );

  return (
    <>
      <motion.article
        style={{
          rotateX: springRotateX,
          opacity,
          pointerEvents,
          scale: springScale,

          transformOrigin: "center center  ", // Punto de rotación atrás
        }}
        className="absolute inset-x-0 top-0 lg:top-20 mx-auto max-w-2xl cursor-default"
      >
        <div className="relative group">
          {/* Sombra 3D dinámica */}
          <motion.div
            className="absolute -inset-2 bg-black/40 rounded-lg -z-10 blur-xl"
            style={{
              rotateX: springRotateX,
              opacity: useTransform(opacity, [0, 1], [0, 0.5]),
            }}
          />

          <TerminalWindow
            title={`~/experience/${slug(company)}.log`}
            className="transition-colors duration-300 group-hover:border-cyan-400/60"
          >
            <div className="p-6 md:p-8">
              <p className="mb-4 text-sm text-slate-400">
                <span className="text-emerald-400">$</span> cat {slug(title)}.md
              </p>

              <div className="flex flex-col md:flex-row md:items-start md:justify-between mb-6 gap-2">
                <div>
                  <h3 className="text-xl md:text-2xl font-bold text-white mb-1">
                    {title}
                  </h3>
                  <p className="text-cyan-400 text-base">@ {company}</p>
                </div>
                <span className="inline-flex shrink-0 items-center rounded border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs text-emerald-400">
                  {dates}
                </span>
              </div>

              <p className="text-slate-300 text-sm md:text-base leading-relaxed">
                <code>{description}</code>
              </p>

              {jobs.length > 0 && (
                <div className="mt-5">
                  <button
                    type="button"
                    onClick={() => setOpen((o) => !o)}
                    aria-expanded={open}
                    className="text-sm text-cyan-400 transition hover:text-cyan-200 cursor-pointer"
                  >
                    <span className="text-emerald-400">$</span>{" "}
                    {open ? "hide" : "ls"} ./{t.experience.responsibilities}{" "}
                    <span className="text-slate-400">
                      [{open ? "−" : "+"}
                      {jobs.length}]
                    </span>
                  </button>
                  <AnimatePresence initial={false}>
                    {open && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3, ease: "easeOut" }}
                        className="overflow-hidden"
                      >
                        <ul className="mt-3 max-h-[28vh] space-y-2 overflow-y-auto pr-1 text-sm text-slate-300 md:max-h-none">
                          {jobs.map((job) => (
                            <li key={job} className="flex gap-2">
                              <span aria-hidden="true" className="text-emerald-400">
                                ›
                              </span>
                              <span>{job}</span>
                            </li>
                          ))}
                        </ul>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )}

              {/* Indicador de progreso de tarjeta */}
              <div className="mt-6 h-0.5 bg-slate-700/50 overflow-hidden">
                <motion.div
                  className="h-full bg-gradient-to-r from-emerald-400 to-cyan-400"
                  style={{
                    scaleX: useTransform(progress, [start, center], [0, 1]),
                    transformOrigin: "left",
                  }}
                />
              </div>
            </div>
          </TerminalWindow>
        </div>
      </motion.article>
    </>
  );
};

const BackgroundTitle = (props: {
  title: string;
  progress: ReturnType<typeof useSpring>;
  index: number;
  total: number;
}) => {
  const { progress, index, title, total } = props;
  const step = 1 / total;
  const start = index * step;
  const center = start + step / 2;
  const end = (index + 1) * step;
  // Escala para efecto de profundidad
  // const scale = useTransform(progress, [start, center, end], [0.85, 1, 0.85]);

  // const rotateX = useTransform(
  //   progress,
  //   [
  //     start - step * 0.2,
  //     start + step * 0.3,
  //     center,
  //     end - step * 0.3,
  //     end + step * 0.2,
  //   ],
  //   [90, 45, 0, -45, -90],
  // );

  return (
    <motion.h2
      style={{
        opacity: useTransform(progress, [start, center, end], [0, 1, 0]),
      }}
      className="uppercase absolute z-0 top-50 lg:top-70 px-4 text-center text-3xl lg:text-6xl font-extrabold tracking-tight text-cyan-300/15"
    >
      {title}
    </motion.h2>
  );
};
