import { render } from "@testing-library/react";
import { Helmet } from "react-helmet";
import { afterEach, describe, expect, it, vi } from "vitest";
import Seo from "./Seo";

// En runtime react-helmet devuelve objetos planos, aunque @types los tipa como elementos DOM.
type Tag = Record<string, string>;
const metaTags = () => Helmet.peek().metaTags as unknown as Tag[];
const metaContent = (name: string) =>
  metaTags().find((m) => m.name === name)?.content;

const jsonLd = () =>
  (Helmet.peek().scriptTags as unknown as { innerHTML: string }[]).map((s) =>
    JSON.parse(s.innerHTML),
  );

describe("Seo", () => {
  afterEach(() => {
    Helmet.canUseDOM = true;
  });

  it("el título refleja el rol Cloud & DevSecOps", () => {
    render(<Seo />);
    expect(Helmet.peek().title).toContain("Cloud & DevSecOps Engineer");
    expect(Helmet.peek().title).not.toMatch(/^Carlos Sánchez - DevOps/);
  });

  it("la descripción y las keywords incluyen DevSecOps", () => {
    render(<Seo />);
    expect(metaContent("description")).toMatch(/DevSecOps/);
    expect(metaContent("keywords")).toMatch(/DevSecOps Engineer/);
    expect(metaContent("keywords")).toMatch(/IA en DevOps/);
  });

  it("permite sobrescribir el título y las keywords", () => {
    render(<Seo title="Otra página" keywords={["uno", "dos"]} />);
    expect(Helmet.peek().title).toBe("Otra página | Portafolio");
    expect(metaContent("keywords")).toBe("uno, dos");
  });

  it("emite JSON-LD de Person con el cargo actual y la universidad correcta", () => {
    render(<Seo />);
    const person = jsonLd().find((d) => d["@type"] === "Person");
    expect(person.jobTitle).toMatch(/Cloud & DevSecOps Engineer/);
    expect(person.knowsAbout).toContain("DevSecOps");
    expect(person.alumniOf.map((o: { name: string }) => o.name)).toContain(
      "Universidad Internacional de la Rioja",
    );
  });

  it("emite JSON-LD de WebSite en español", () => {
    render(<Seo />);
    const site = jsonLd().find((d) => d["@type"] === "WebSite");
    expect(site.inLanguage).toBe("es-ES");
  });

  it("define Open Graph y Twitter Card con el mismo rol", () => {
    render(<Seo />);
    const metas = metaTags();
    const og = metas.find((m) => m.property === "og:site_name");
    const tw = metas.find((m) => m.name === "twitter:image:alt");
    expect(og?.content).toBe("Carlos Sánchez - Cloud & DevSecOps Engineer");
    expect(tw?.content).toMatch(/Cloud & DevSecOps/);
  });

  // Regresión: antes OpenGraph/TwitterCard eran componentes hijos de <Helmet>,
  // que react-helmet ignora, así que estas etiquetas nunca llegaban al <head>.
  it("emite las etiquetas Open Graph, Twitter y LinkedIn (no son ignoradas)", () => {
    render(<Seo />);
    const metas = metaTags();
    const has = (key: "property" | "name", value: string) =>
      metas.some((m) => m[key] === value);

    for (const p of ["og:title", "og:description", "og:url", "og:image", "og:type"]) {
      expect(has("property", p), p).toBe(true);
    }
    for (const n of ["twitter:card", "twitter:title", "twitter:image"]) {
      expect(has("name", n), n).toBe(true);
    }
    expect(has("property", "article:author")).toBe(true);
  });

  it("no genera el aviso de <Helmet> anidados", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    render(<Seo />);
    expect(warn).not.toHaveBeenCalledWith(
      expect.stringContaining("nest <Helmet>"),
    );
  });
});

describe("Seo e index.html", () => {
  it("quita la meta description estática para que no haya dos", () => {
    document.head.insertAdjacentHTML(
      "beforeend",
      '<meta name="description" content="estática">',
    );
    render(<Seo />);
    expect(
      document.querySelector('meta[name="description"]:not([data-react-helmet])'),
    ).toBeNull();
  });
});
