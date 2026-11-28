// Presupuesto de tamaño del bundle. Ejecutar después de `pnpm build`:
//   pnpm size
// Falla (exit 1) si algún chunk supera su presupuesto (tamaño gzip) o si
// three.js termina dentro del chunk de entrada (debe cargarse de forma diferida).
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { gzipSync } from "node:zlib";

const DIST = new URL("../dist/", import.meta.url).pathname;
const KB = 1024;

const budgets = {
  entryGzip: 160 * KB, // JS que se descarga antes del primer render
  lazyChunkGzip: 160 * KB, // cada chunk cargado bajo demanda (three.js)
  totalJsGzip: 320 * KB,
  cssGzip: 20 * KB,
};

const read = (file) => readFileSync(join(DIST, "assets", file));
const gzip = (buf) => gzipSync(buf).length;
const fmt = (n) => `${(n / KB).toFixed(1)} KB`;

let html;
try {
  html = readFileSync(join(DIST, "index.html"), "utf8");
} catch {
  console.error("No existe dist/. Ejecuta `pnpm build` primero.");
  process.exit(1);
}

const entry = html.match(/<script[^>]+src="\/assets\/([^"]+\.js)"/)?.[1];
if (!entry) {
  console.error("No se encontró el script de entrada en dist/index.html");
  process.exit(1);
}

const assets = readdirSync(join(DIST, "assets"));
const jsFiles = assets.filter((f) => f.endsWith(".js"));
const cssFiles = assets.filter((f) => f.endsWith(".css"));

const failures = [];
const check = (label, size, budget) => {
  const ok = size <= budget;
  console.log(
    `${ok ? "✓" : "✗"} ${label.padEnd(34)} ${fmt(size).padStart(10)} / ${fmt(budget)}`,
  );
  if (!ok) failures.push(`${label}: ${fmt(size)} > ${fmt(budget)}`);
};

let totalJs = 0;
for (const file of jsFiles) {
  const size = gzip(read(file));
  totalJs += size;
  if (file === entry) check(`entrada ${file}`, size, budgets.entryGzip);
  else check(`diferido ${file}`, size, budgets.lazyChunkGzip);
}
check("JS total (gzip)", totalJs, budgets.totalJsGzip);
for (const file of cssFiles) check(`css ${file}`, gzip(read(file)), budgets.cssGzip);

// three.js no debe estar en el chunk de entrada: sería carga bloqueante del banner.
const entrySource = read(entry).toString("utf8");
const threeInEntry = entrySource.includes("WebGLRenderer");
console.log(
  `${threeInEntry ? "✗" : "✓"} three.js fuera del chunk de entrada`,
);
if (threeInEntry) failures.push("three.js (WebGLRenderer) está en el chunk de entrada");

if (failures.length) {
  console.error(`\nPresupuesto excedido:\n - ${failures.join("\n - ")}`);
  process.exit(1);
}
console.log("\nTodos los presupuestos se cumplen.");
