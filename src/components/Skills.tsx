import { motion } from "motion/react";

import { meData } from "../data/me";
import { useI18n } from "../i18n/context";
import { ParallaxText } from "./ParallaxText";
import { PromptHeading, TerminalWindow } from "./Terminal";

const BASE_VELOCITY = 2;
const EDGE_FADE =
  "linear-gradient(to right, transparent, black 15%, black 85%, transparent)";
const PER_ROW = 3;

const rows = Array.from(
  { length: Math.ceil(meData.skills.tecnologies.length / PER_ROW) },
  (_, i) => meData.skills.tecnologies.slice(i * PER_ROW, (i + 1) * PER_ROW),
);

export const Skills = () => {
  const { me, t } = useI18n();
  return (
    <motion.section
      className="relative min-h-dvh py-10 grid content-center overflow-hidden"
      initial={{ y: -200 }}
      whileInView={{ y: 0 }}
      transition={{ duration: 1 }}
    >
      {/* Capa decorativa: ocupa toda la sección, centrada con la tarjeta y
          con los bordes desvanecidos para que el texto no se vea cortado. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex flex-col justify-center gap-2 opacity-40"
        style={{ maskImage: EDGE_FADE, WebkitMaskImage: EDGE_FADE }}
      >
        {rows.map((row, i) => (
          <ParallaxText
            key={row.map((t) => t.name).join("-")}
            baseVelocity={i % 2 === 0 ? BASE_VELOCITY : -BASE_VELOCITY}
          >
            {row.map((tech) => (
              <div key={tech.name} className="inline-flex items-center">
                <i className="not-italic text-slate-600">[</i>&nbsp;
                <tech.icon color={tech.color} />
                &nbsp;{tech.name}&nbsp;
                <i className="not-italic text-slate-600">]</i>&nbsp;
              </div>
            ))}
          </ParallaxText>
        ))}
      </div>
      <div className="container relative z-10">
        <TerminalWindow
          title="~/skills/README.md"
          className="mx-auto lg:w-150 xl:w-200 backdrop-blur-md"
        >
          <article className="p-6 md:p-10">
            <PromptHeading
              cmd={t.skills.cmd}
              label={t.skills.label}
              className="text-base sm:text-2xl xl:text-4xl font-bold mb-8"
            />
            <div className="grid gap-2 text-sm md:text-base text-slate-300">
              <code className="mb-6">{me.skills.description.intro}</code>
              <code className="mb-6">{me.skills.description.enjoy}</code>
              <code className="mb-6">{me.skills.description.personal}</code>
              <code>{me.skills.description.ai}</code>
            </div>
          </article>
        </TerminalWindow>
      </div>
    </motion.section>
  );
};
