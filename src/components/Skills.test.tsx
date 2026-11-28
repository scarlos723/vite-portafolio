import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { meData } from "../data/me";
import { Skills } from "./Skills";

describe("Skills", () => {
  it("tiene el h2 accesible 'Skills'", () => {
    render(<Skills />);
    expect(
      screen.getByRole("heading", { level: 2, name: "Skills" }),
    ).toBeInTheDocument();
  });

  it("muestra los cuatro párrafos, incluido el de IA en el flujo DevOps", () => {
    render(<Skills />);
    const { intro, enjoy, personal, ai } = meData.skills.description;
    for (const text of [intro, enjoy, personal, ai]) {
      // los textos del data usan saltos de línea; se normalizan igual que el DOM
      const normalized = text.replace(/\s+/g, " ").trim();
      expect(
        screen.getByText((_, el) => el?.tagName === "CODE" && el.textContent?.replace(/\s+/g, " ").trim() === normalized),
      ).toBeInTheDocument();
    }
    expect(screen.getByText(/flujo DevOps/)).toBeInTheDocument();
  });

  describe("marquee decorativo", () => {
    const layerOf = (container: HTMLElement) =>
      container.querySelector('section > div[aria-hidden="true"]') as HTMLElement;

    it("está oculto a lectores de pantalla", () => {
      const { container } = render(<Skills />);
      expect(layerOf(container)).toBeInTheDocument();
    });

    it("incluye todas las tecnologías", () => {
      const { container } = render(<Skills />);
      const text = layerOf(container).textContent ?? "";
      for (const tech of meData.skills.tecnologies) {
        expect(text).toContain(tech.name);
      }
    });

    it("reparte las tecnologías en filas de 3 con al menos 3 copias cada una", () => {
      const { container } = render(<Skills />);
      const rows = Array.from(layerOf(container).children);
      expect(rows).toHaveLength(Math.ceil(meData.skills.tecnologies.length / 3));
      for (const row of rows) {
        const scroller = row.firstElementChild!.firstElementChild!;
        expect(scroller.children.length).toBeGreaterThanOrEqual(3);
      }
    });

    it("no recibe clics (queda detrás de la tarjeta)", () => {
      const { container } = render(<Skills />);
      expect(layerOf(container)).toHaveClass("pointer-events-none");
    });
  });
});
