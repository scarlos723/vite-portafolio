# Portafolio — Carlos Sánchez

Portafolio personal de **Cloud & DevSecOps Engineer | Full Stack Developer**, con estética de terminal y un banner en three.js: una esfera neon wireframe en la que la cámara "entra" al hacer scroll.

Stack: React 19, Vite, TypeScript, Tailwind v4, `motion`, three.js. Despliegue en Vercel.

## Empezar

Requiere Node 24 y [pnpm](https://pnpm.io).

```bash
pnpm install
pnpm dev
```

Variable opcional (ver `.env.example`): `VITE_GA_MEASUREMENT_ID`, para Google Analytics. Sin ella, GA se omite.

## Comandos

| Comando | Qué hace |
| --- | --- |
| `pnpm dev` | Servidor de desarrollo |
| `pnpm build` | Typecheck y build de producción en `dist/` |
| `pnpm preview` | Sirve el build |
| `pnpm lint` | ESLint |
| `pnpm test` | Pruebas funcionales (Vitest) |
| `pnpm size` | Presupuesto de tamaño del bundle |
| `pnpm perf` | Build, presupuesto de bundle y Lighthouse CI |

## Estructura

- `src/data/me.ts` (español) y `src/data/me.en.ts` (inglés): todo el contenido (nombre, experiencia, educación, skills). Se edita aquí, no en los componentes.
- `src/i18n/`: selector de idioma (español/inglés), detección automática y textos de interfaz (`strings.ts`).
- `src/components/`: una sección por componente (`Banner`, `Experience`, `Skills`, `Education`, `Footer`) y las piezas compartidas de estilo terminal en `Terminal.tsx`.
- `docs/`: currículum en markdown, posicionamiento profesional y la guía de [testing y rendimiento](docs/testing-y-rendimiento.md).
- `AGENTS.md`: guía de arquitectura y convenciones para asistentes de IA.
