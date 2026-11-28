import {
  motion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import { useRef } from "react";
import type { EducationItem } from "../data/me";
import { useI18n } from "../i18n/context";
import { PromptHeading, TerminalWindow } from "./Terminal";

/* ──────────────────────────── Data ──────────────────────────── */

/* ──────────────────────────── Main section ──────────────────── */

export const Education = () => {
  const { me, t } = useI18n();
  const containerRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001,
  });

  return (
    <div
      ref={containerRef}
      className="relative"
      style={{ height: `${me.education.length * 70}vh` }}
    >
      <section className="sticky top-0 h-screen flex flex-col justify-center items-center overflow-hidden">
        {/* ── Title ── */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-10 px-4"
        >
          <PromptHeading
            cmd={t.education.cmd}
            label={t.education.label}
            className="text-base sm:text-xl md:text-3xl font-bold"
          />
        </motion.div>

        {/* ── Card stack area ── */}
        <div className="relative w-85 md:w-100 h-105">
          {me.education.map((edu, i) => (
            <EducationCard
              key={edu.title}
              education={edu}
              index={i}
              total={me.education.length}
              progress={smoothProgress}
            />
          ))}
        </div>

        {/* ── Scroll progress bar ── */}
        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 w-48 h-0.5 bg-slate-800 overflow-hidden">
          <motion.div
            className="h-full bg-linear-to-r from-emerald-400 to-cyan-400 origin-left"
            style={{ scaleX: smoothProgress }}
          />
        </div>
      </section>
    </div>
  );
};

/* ──────────────────────────── Card ──────────────────────────── */

interface CardProps {
  education: EducationItem;
  index: number;
  total: number;
  progress: MotionValue<number>;
}

const EducationCard = ({ education, index, total, progress }: CardProps) => {
  const step = 1 / total;
  const start = index * step;
  const end = start + step;

  /*
   * Card starts on the right (x: 600) → flies to center (x: 0).
   * Once arrived it STAYS at center (0) for the rest of the scroll.
   */
  const x = useTransform(progress, [start, end], [600, 0], { clamp: true });

  /* Opacity: invisible → fully visible, stays visible once placed */
  const opacity = useTransform(progress, [start, start + step * 0.4], [0, 1], {
    clamp: true,
  });

  const antiOpacity = useTransform(progress, [start, end], [1, 0], {
    clamp: true,
  });

  /* Slight rotation while in flight, settles to 0 */
  const rotate = useTransform(progress, [start, end], [8, 0], { clamp: true });

  /* Scale: a bit smaller in the deck, full size when placed */
  const scale = useTransform(progress, [start, end], [0.92, 1], {
    clamp: true,
  });

  /* Spring smoothed values */
  const springX = useSpring(x, { stiffness: 100, damping: 22 });
  const springRotate = useSpring(rotate, { stiffness: 100, damping: 22 });
  const springScale = useSpring(scale, { stiffness: 120, damping: 24 });

  return (
    <>
      <motion.article
        style={{
          opacity,
          x: springX,
          rotate: springRotate,
          scale: springScale,
          zIndex: total,
        }}
        className="absolute inset-0 mx-auto max-w-2xl cursor-default"
      >
        <CardFace education={education} />
      </motion.article>
      {/* Copia trasera que se desvanece mientras la tarjeta llega al centro */}
      <motion.article
        style={{
          zIndex: total - index,
          opacity: antiOpacity,
          x: springX,
          rotate: springRotate,
          scale: springScale,
        }}
        className="absolute inset-0 mx-auto max-w-2xl cursor-default"
      >
        <CardFace education={education} />
      </motion.article>
    </>
  );
};

const CardFace = ({ education }: { education: EducationItem }) => {
  const { t } = useI18n();
  const isAcademy = education.type === "academia";
  const dir = t.education.dir[education.type];

  return (
    <TerminalWindow
      title={`${t.education.path}/${dir}/`}
      className="h-full group transition-colors duration-500 hover:border-cyan-400/60"
    >
      <div className="flex h-full flex-col p-6">
        {/* ── Badge ── */}
        <span
          className={`self-start inline-flex items-center gap-1.5 rounded border px-2.5 py-1 text-[11px] tracking-wide mb-4 ${
            isAcademy
              ? "border-cyan-500/30 bg-cyan-500/10 text-cyan-400"
              : "border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
          }`}
        >
          <span
            className={`size-1.5 rounded-full animate-pulse ${
              isAcademy ? "bg-cyan-400" : "bg-emerald-400"
            }`}
          />
          [{t.education.badge[education.type]}]
        </span>

        <h3 className="text-base md:text-lg font-bold text-white leading-snug mb-2">
          {education.title}
        </h3>

        <p className="text-sm text-slate-400 mb-1">@ {education.institution}</p>

        <span className="self-start inline-block text-xs text-emerald-400 mb-3">
          # {education.dates}
        </span>

        {education.description && (
          <p className="mt-auto text-sm text-slate-300/80 leading-relaxed line-clamp-4">
            {education.description}
          </p>
        )}

        {education.link_cert && (
          <a
            href={education.link_cert}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex items-center gap-1 text-sm text-cyan-400 transition hover:text-cyan-200 hover:underline"
          >
            $ open ./{t.education.certificate}
            <span aria-hidden="true">↗</span>
          </a>
        )}
      </div>
    </TerminalWindow>
  );
};
