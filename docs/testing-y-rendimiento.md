# Testing y rendimiento

Guía de cómo se prueba el sitio y cómo se mide su rendimiento. Los comandos viven en `package.json`; las configuraciones, en `vite.config.ts`, `lighthouserc*.json` y `scripts/`.

## Resumen

| Comando | Qué valida | Cuándo correrlo |
| --- | --- | --- |
| `pnpm test` | Funcionalidad: componentes, datos y SEO (Vitest + Testing Library) | Antes de cada commit |
| `pnpm test:watch` | Lo mismo, en modo observación | Mientras desarrollas |
| `pnpm size` | Presupuesto de tamaño del bundle (gzip) | Después de `pnpm build` |
| `pnpm perf` | Build + presupuesto de bundle + Lighthouse (móvil) | Antes de publicar cambios grandes |
| `pnpm perf:desktop` | Build + Lighthouse (escritorio) | Igual que el anterior |

## Pruebas funcionales (Vitest)

- **Entorno:** jsdom. La configuración está en `vite.config.ts` (bloque `test`) y el setup en `src/test/setup.ts`, que simula `matchMedia`, `ResizeObserver` e `IntersectionObserver` (jsdom no los trae).
- **Ubicación:** cada prueba va junto al código que prueba, con el nombre `*.test.ts` o `*.test.tsx`.
- **Qué cubren:**
  - `src/data/me.test.ts`: la estructura y coherencia de los datos (títulos únicos, URLs válidas, rol Cloud & DevSecOps, universidad del máster).
  - `Banner`: escritura del prompt `whoami`, enlace a LinkedIn, fundido a negro según el scroll y respeto de `prefers-reduced-motion`.
  - `Experience`: el botón `ls ./responsabilidades` despliega y oculta la lista, y cada tarjeta es independiente.
  - `Education`, `Skills`, `ParallaxText`, `Terminal`: contenido, accesibilidad y enlaces seguros (`rel`, `target`).
  - `Footer`: abrir y cerrar el modal, copiar el mensaje y abrir LinkedIn.
  - `Seo`: título, descripción, JSON-LD, Open Graph y Twitter Card.
  - `NeonSphere`: solo el caso sin WebGL (degrada sin errores).
  - `src/i18n/i18n.test.tsx` y `src/data/me.en.test.ts`: detección y persistencia del idioma, el selector, que cada sección se renderice en inglés, SEO localizado y que los diccionarios y el contenido en inglés estén completos.

### Ejecutar una prueba concreta

```bash
pnpm exec vitest run src/components/Footer.test.tsx
pnpm exec vitest run -t "abre el modal"
```

### Particularidades que conviene recordar

- **La esfera de three.js no se prueba aquí.** jsdom no tiene WebGL; `Banner.test.tsx` la sustituye por un componente falso. La animación y la inmersión con el scroll se verifican a mano en el navegador.
- **Tarjetas apiladas:** en Experience y Education, las tarjetas invisibles tienen `pointer-events: none` (lo calcula motion). Por eso las pruebas hacen clic con `fireEvent` y no con `userEvent`, que respeta ese CSS y falla.
- **`react-helmet`:** solo lee etiquetas `<meta>`, `<link>` y `<script>` que sean hijos directos de `<Helmet>`. Por eso `Seo.tsx` arma Open Graph y Twitter con funciones que devuelven arrays con `key`, no con componentes. Una prueba de regresión lo protege.
- **`Helmet.peek()` devuelve objetos planos**, aunque `@types/react-helmet` los tipa como elementos DOM; las pruebas lo convierten con `as unknown as`.

### Agregar una prueba nueva

1. Crea `NombreDelComponente.test.tsx` junto al componente.
2. Importa `render` y `screen` de `@testing-library/react`, y `describe/it/expect` de `vitest` (no hay globals).
3. Busca por rol y nombre accesible (`getByRole`) antes que por texto o clases.
4. Si el componente usa APIs que jsdom no tiene, simúlalas en la prueba o en `src/test/setup.ts`.
5. Comprueba que la prueba falla cuando rompes a propósito lo que valida.

## Rendimiento

El rendimiento se mide sobre el sitio ya construido (`dist/`), no sobre el servidor de desarrollo, porque es lo que ve el visitante.

### 1. Presupuesto de bundle (`pnpm size`)

`scripts/check-bundle-size.mjs` comprime cada archivo con gzip y lo compara con su presupuesto:

| Elemento | Presupuesto (gzip) | Estado el 2026-11-28 |
| --- | --- | --- |
| Chunk de entrada (se descarga antes del primer render) | 160 KB | 137.5 KB |
| Cada chunk diferido (three.js) | 160 KB | 134.4 KB |
| JS total | 320 KB | 272.0 KB |
| CSS | 20 KB | ~10 KB |
| three.js dentro del chunk de entrada | no debe estar | fuera |

Las constantes están al inicio del script. Si necesitas subirlas, hazlo de forma consciente y explica el motivo en el commit.

### 2. Lighthouse CI (`pnpm perf`, `pnpm perf:desktop`)

Lighthouse CI sirve `dist/` en un servidor local, corre Lighthouse 3 veces y evalúa la **mediana** contra los umbrales de `lighthouserc.json` (móvil) o `lighthouserc.desktop.json` (escritorio). Requiere Chrome instalado.

| Métrica | Móvil | Escritorio | Si se incumple |
| --- | --- | --- | --- |
| Accesibilidad | ≥ 0.90 | ≥ 0.90 | **Falla** |
| Buenas prácticas | ≥ 0.90 | ≥ 0.90 | **Falla** |
| SEO | ≥ 0.95 | ≥ 0.95 | **Falla** |
| CLS | ≤ 0.1 | ≤ 0.1 | **Falla** |
| Peso total | ≤ 500 KB | ≤ 500 KB | **Falla** |
| JS transferido | ≤ 400 KB | ≤ 400 KB | **Falla** |
| Puntaje de performance | ≥ 0.70 | ≥ 0.80 | Aviso |
| LCP | ≤ 2.5 s | ≤ 2.0 s | Aviso |
| TBT | ≤ 300 ms | ≤ 200 ms | Aviso |

**Línea base (2026-11-28, mediana de 3):**

| | Móvil | Escritorio |
| --- | --- | --- |
| Performance | 93 | 100 |
| LCP | 3.05 s (aviso) | 0.63 s |
| TBT | 85 ms | 0 ms |
| CLS | 0.001 | 0 |
| Accesibilidad / Buenas prácticas / SEO | 95 / 100 / 100 | 95 / 100 / 100 |

Los reportes completos (HTML y JSON) quedan en `.lighthouseci/`, que está en `.gitignore`. Ábrelos para ver qué recurso retrasa el LCP.

### Cómo leer los resultados

- **Cierra el servidor de desarrollo y otros procesos pesados antes de medir.** Una corrida suelta con la máquina cargada dio performance 49 y TBT de 3.4 s; la mediana de 3 corridas con la máquina quieta dio 93. Un número aislado no es fiable.
- Compara siempre contra la línea base de esta tabla, en la misma máquina y con el mismo preset.
- Lighthouse usa renderizado por software para WebGL, así que la esfera cuesta más ahí que en un teléfono real. Úsalo como termómetro de regresiones, no como medida absoluta.
- Los avisos de contraste que quedan en accesibilidad (95) vienen de las tarjetas apiladas que están ocultas (opacidad 0) cuando se mide.

### Ajustar umbrales

Cambia el número y el nivel (`"warn"` o `"error"`) en `lighthouserc.json`. Para que el LCP móvil bloquee en lugar de avisar, cambia `"warn"` por `"error"` en `largest-contentful-paint`; conviene hacerlo cuando el sitio ya cumpla el umbral.

### Integrarlo en CI (pendiente)

No hay integración continua configurada todavía. Un flujo mínimo en GitHub Actions podría ser:

```yaml
name: ci
on: [pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v4
        with: { version: 11 } # package.json no define "packageManager"
      - uses: actions/setup-node@v4
        with: { node-version: 24, cache: pnpm }
      - run: pnpm install --frozen-lockfile
      - run: pnpm lint
      - run: pnpm test
      - run: pnpm perf
```

Para ese flujo, `pnpm perf` ya incluye el build y los presupuestos de bundle. Los runners de GitHub son más lentos y variables que una máquina local, así que conviene dejar el rendimiento como aviso hasta ver cómo se comporta allí.
