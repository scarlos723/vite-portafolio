import { motion } from "motion/react";

import { meData } from "../data/me";
import { ParallaxText } from "./ParallaxText";
import { PromptHeading, TerminalWindow } from "./Terminal";

const BASE_VELOCITY = 2;
const PER_ROW = 3;

const rows = Array.from(
  { length: Math.ceil(meData.skills.tecnologies.length / PER_ROW) },
  (_, i) => meData.skills.tecnologies.slice(i * PER_ROW, (i + 1) * PER_ROW),
);

export const Skills = () => {
  return (
    <motion.section
      className="relative min-h-dvh py-10 grid content-center overflow-hidden"
      initial={{ y: -200 }}
      whileInView={{ y: 0 }}
      transition={{ duration: 1 }}
    >
      <div className="absolute top-20 xl:mt-40 pointer-events-none opacity-70">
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
      <div className="container">
        <TerminalWindow
          title="~/skills/README.md"
          className="mx-auto lg:w-150 xl:w-200 backdrop-blur-md"
        >
          <article className="p-6 md:p-10">
            <PromptHeading
              cmd="cat skills.md"
              label="Skills"
              className="text-base sm:text-2xl xl:text-4xl font-bold mb-8"
            />
            <div className="grid gap-2 text-sm md:text-base xl:text-lg text-slate-300">
              <code className="mb-6">{meData.skills.description.intro}</code>
              <code className="mb-6">{meData.skills.description.enjoy}</code>
              <code className="mb-6">{meData.skills.description.personal}</code>
              <code>{meData.skills.description.ai}</code>
            </div>
          </article>
        </TerminalWindow>
      </div>
    </motion.section>
  );
};
