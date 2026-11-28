import type { ReactNode } from "react";

/** Ventana estilo terminal: barra superior con tres puntos y una ruta. */
export const TerminalWindow = ({
  title,
  children,
  className = "",
}: {
  title: string;
  children: ReactNode;
  className?: string;
}) => (
  <div
    className={`overflow-hidden rounded-lg border border-cyan-500/25 bg-[#050a10]/90 font-mono shadow-[0_0_30px_rgba(10,186,255,0.08)] ${className}`}
  >
    <div className="flex items-center gap-2 border-b border-cyan-500/15 bg-white/3 px-3 py-2">
      <span aria-hidden="true" className="size-2.5 rounded-full bg-red-500/70" />
      <span
        aria-hidden="true"
        className="size-2.5 rounded-full bg-yellow-400/70"
      />
      <span
        aria-hidden="true"
        className="size-2.5 rounded-full bg-emerald-400/70"
      />
      <span className="ml-2 truncate text-xs text-slate-400">{title}</span>
    </div>
    <div className="relative">{children}</div>
  </div>
);

/** Título de sección como comando: `carlos@aws:~$ cat experience.log` */
export const PromptHeading = ({
  cmd,
  label,
  className = "",
}: {
  /** Comando que se muestra tras el prompt */
  cmd: string;
  /** Texto accesible real del encabezado */
  label: string;
  className?: string;
}) => (
  <h2 className={`font-mono ${className}`}>
    <span className="sr-only">{label}</span>
    <span aria-hidden="true">
      <span className="text-emerald-400">carlos@aws</span>
      <span className="text-slate-400">:</span>
      <span className="text-sky-400">~</span>
      <span className="text-slate-400">$ </span>
      <span className="whitespace-nowrap">
        <span className="text-slate-100">{cmd}</span>
        <span className="ml-1 inline-block h-[0.9em] w-[0.5em] translate-y-[0.1em] animate-pulse bg-emerald-400" />
      </span>
    </span>
  </h2>
);
