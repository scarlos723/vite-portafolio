import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Helmet } from "react-helmet";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Banner } from "../components/Banner";
import { Education } from "../components/Education";
import { Experience } from "../components/Experience";
import { Footer } from "../components/Footer";
import { LanguageSwitcher } from "../components/LanguageSwitcher";
import Seo from "../components/Seo";
import { Skills } from "../components/Skills";
import { meData } from "../data/me";
import { meDataEn } from "../data/me.en";
import { detectLanguage, STORAGE_KEY } from "./context";
import { LanguageProvider } from "./LanguageProvider";
import { strings } from "./strings";

vi.mock("../components/NeonSphere", () => ({ default: () => null }));

const setNavigatorLanguage = (value: string) =>
  vi.spyOn(window.navigator, "language", "get").mockReturnValue(value);

const renderPage = () =>
  render(
    <LanguageProvider>
      <LanguageSwitcher />
      <Seo />
      <Banner />
      <Experience />
      <Skills />
      <Education />
      <Footer />
    </LanguageProvider>,
  );

const button = (name: string) => screen.getByRole("button", { name });

beforeEach(() => {
  window.localStorage.clear();
  document.documentElement.lang = "";
});
afterEach(() => vi.restoreAllMocks());

describe("detectLanguage", () => {
  it("usa español por defecto", () => {
    setNavigatorLanguage("fr-FR");
    expect(detectLanguage()).toBe("es");
  });

  it("usa inglés si el navegador está en inglés", () => {
    setNavigatorLanguage("en-GB");
    expect(detectLanguage()).toBe("en");
  });

  it("la preferencia guardada gana sobre el navegador", () => {
    setNavigatorLanguage("en-US");
    window.localStorage.setItem(STORAGE_KEY, "es");
    expect(detectLanguage()).toBe("es");
  });

  it("ignora valores guardados inválidos", () => {
    setNavigatorLanguage("es-CO");
    window.localStorage.setItem(STORAGE_KEY, "klingon");
    expect(detectLanguage()).toBe("es");
  });
});

describe("LanguageSwitcher", () => {
  it("empieza en español con ES marcado", () => {
    setNavigatorLanguage("es-CO");
    renderPage();
    expect(button("Español")).toHaveAttribute("aria-pressed", "true");
    expect(button("English")).toHaveAttribute("aria-pressed", "false");
    expect(screen.getByRole("group", { name: "Idioma" })).toBeInTheDocument();
  });

  it("cambia a inglés: contenido, html lang y preferencia guardada", async () => {
    setNavigatorLanguage("es-CO");
    renderPage();
    await userEvent.setup().click(button("English"));

    expect(button("English")).toHaveAttribute("aria-pressed", "true");
    expect(document.documentElement.lang).toBe("en");
    expect(window.localStorage.getItem(STORAGE_KEY)).toBe("en");
    expect(screen.getByRole("group", { name: "Language" })).toBeInTheDocument();
  });

  it("vuelve a español", async () => {
    setNavigatorLanguage("en-US");
    renderPage();
    expect(document.documentElement.lang).toBe("en");

    await userEvent.setup().click(button("Español"));
    expect(document.documentElement.lang).toBe("es");
    expect(window.localStorage.getItem(STORAGE_KEY)).toBe("es");
    expect(
      screen.getByRole("heading", { level: 2, name: "Experiencia" }),
    ).toBeInTheDocument();
  });
});

describe("contenido en inglés", () => {
  beforeEach(() => {
    window.localStorage.setItem(STORAGE_KEY, "en");
  });

  it("traduce los encabezados de cada sección", () => {
    renderPage();
    for (const name of ["Experience", "Skills", "Education"]) {
      expect(
        screen.getByRole("heading", { level: 2, name }),
      ).toBeInTheDocument();
    }
    expect(screen.queryByRole("heading", { name: "Experiencia" })).toBeNull();
    expect(screen.queryByRole("heading", { name: "Educación" })).toBeNull();
  });

  it("Banner muestra el título en inglés", () => {
    renderPage();
    expect(
      screen.getByText(/Telecommunications Engineer\. Cloud/),
    ).toBeInTheDocument();
  });

  it("Experience muestra las tarjetas y responsabilidades en inglés", () => {
    renderPage();
    const [first] = meDataEn.experience;
    expect(screen.getByText(first.description)).toBeInTheDocument();

    const [toggle] = screen.getAllByRole("button", {
      name: /responsibilities/,
    });
    fireEvent.click(toggle);
    expect(screen.getByText(first.jobs[0])).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /responsabilidades/ }),
    ).toBeNull();
  });

  it("Skills usa los párrafos en inglés", () => {
    renderPage();
    expect(screen.getByText(/real business needs/)).toBeInTheDocument();
    expect(screen.queryByText(/necesidad real del negocio/)).toBeNull();
  });

  it("Education traduce etiquetas, títulos y enlaces", () => {
    renderPage();
    const academic = meDataEn.education.filter((e) => e.type === "academia");
    expect(screen.getAllByText("[ACADEMIC]")).toHaveLength(academic.length * 2);
    expect(screen.queryByText("[ACADEMIA]")).toBeNull();
    expect(
      screen.getAllByRole("heading", {
        level: 3,
        name: "Electronics and Telecommunications Engineering",
      }),
    ).toHaveLength(2);
    expect(
      screen.getAllByRole("link", { name: /certificate/ }).length,
    ).toBeGreaterThan(0);
  });

  it("Footer abre el modal en inglés y envía el mensaje por defecto en inglés", async () => {
    const user = userEvent.setup();
    const open = vi.spyOn(window, "open").mockImplementation(() => null);
    const writeText = vi
      .spyOn(navigator.clipboard, "writeText")
      .mockResolvedValue();
    renderPage();

    await user.click(button("./contact --linkedin"));
    expect(
      screen.getByRole("heading", { name: "Send message" }),
    ).toBeInTheDocument();

    await user.click(button("[ open linkedin ]"));
    expect(writeText).toHaveBeenCalledWith(strings.en.footer.defaultMessage);
    expect(open).toHaveBeenCalledWith(meData.linkedin, "_blank");
  });

  it("el mensaje por defecto sigue el idioma, pero uno editado se conserva", async () => {
    const user = userEvent.setup();
    renderPage();
    await user.click(button("./contact --linkedin"));

    const textarea = () => screen.getByLabelText(/your message/);
    expect(textarea()).toHaveValue(strings.en.footer.defaultMessage);

    await user.click(button("Español"));
    expect(screen.getByLabelText(/tu mensaje/)).toHaveValue(
      strings.es.footer.defaultMessage,
    );

    const edited = screen.getByLabelText(/tu mensaje/);
    await user.clear(edited);
    await user.type(edited, "Hola!");
    await user.click(button("English"));
    expect(screen.getByLabelText(/your message/)).toHaveValue("Hola!");
  });

  it("Seo cambia título, descripción, idioma y locale Open Graph", async () => {
    renderPage();
    await waitFor(() =>
      expect(Helmet.peek().title).toContain("Cloud & DevSecOps Engineer"),
    );
    type Tag = Record<string, string>;
    const metas = () => Helmet.peek().metaTags as unknown as Tag[];

    expect(Helmet.peek().title).toMatch(/\| Portfolio$/);
    expect(metas().find((m) => m.name === "description")?.content).toBe(
      strings.en.seo.description,
    );
    expect(metas().find((m) => m.property === "og:locale")?.content).toBe(
      "en_US",
    );
    expect(metas().find((m) => m.name === "keywords")?.content).toMatch(
      /AI in DevOps/,
    );
    const site = (
      Helmet.peek().scriptTags as unknown as { innerHTML: string }[]
    )
      .map((s) => JSON.parse(s.innerHTML))
      .find((d) => d["@type"] === "WebSite");
    expect(site.inLanguage).toBe("en-US");
    expect(Helmet.peek().htmlAttributes).toMatchObject({ lang: "en" });
  });
});

describe("diccionarios", () => {
  const keys = (o: object, prefix = ""): string[] =>
    Object.entries(o).flatMap(([k, v]) =>
      v && typeof v === "object" && !Array.isArray(v)
        ? keys(v, `${prefix}${k}.`)
        : [`${prefix}${k}`],
    );

  it("es y en tienen exactamente las mismas claves", () => {
    expect(keys(strings.en).sort()).toEqual(keys(strings.es).sort());
  });

  it("ningún texto está vacío", () => {
    for (const dict of [strings.es, strings.en]) {
      const walk = (v: unknown): void => {
        if (typeof v === "string") expect(v.trim()).not.toBe("");
        else if (Array.isArray(v)) v.forEach(walk);
        else if (v && typeof v === "object") Object.values(v).forEach(walk);
      };
      walk(dict);
    }
  });
});

describe("rutas de ventana", () => {
  it("Education no mezcla idiomas en la ruta de la tarjeta", () => {
    window.localStorage.setItem(STORAGE_KEY, "en");
    renderPage();
    expect(screen.getAllByText(/^~\/education\/(academic|supplementary)\/$/).length).toBeGreaterThan(0);
    expect(screen.queryByText(/~\/educacion/)).toBeNull();
  });
});
