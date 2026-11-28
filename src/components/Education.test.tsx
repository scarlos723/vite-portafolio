import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { meData } from "../data/me";
import { Education } from "./Education";

describe("Education", () => {
  it("tiene el h2 accesible 'Educación'", () => {
    render(<Education />);
    expect(
      screen.getByRole("heading", { level: 2, name: "Educación" }),
    ).toBeInTheDocument();
  });

  it("renderiza todas las tarjetas (cada una tiene una copia trasera)", () => {
    render(<Education />);
    for (const edu of meData.education) {
      expect(
        screen.getAllByRole("heading", { level: 3, name: edu.title }),
      ).toHaveLength(2);
    }
  });

  it("muestra la institución corregida del máster", () => {
    render(<Education />);
    expect(
      screen.getAllByText("@ Universidad Internacional de La Rioja").length,
    ).toBeGreaterThan(0);
    expect(screen.queryByText(/Nacional de Colombia/)).not.toBeInTheDocument();
  });

  it("etiqueta las tarjetas como academia o complementario", () => {
    render(<Education />);
    const academia = meData.education.filter((e) => e.type === "academia");
    const comp = meData.education.filter((e) => e.type === "complementario");
    expect(screen.getAllByText("[ACADEMIA]")).toHaveLength(academia.length * 2);
    expect(screen.getAllByText("[COMPLEMENTARIO]")).toHaveLength(
      comp.length * 2,
    );
  });

  it("los certificados abren en pestaña nueva de forma segura", () => {
    render(<Education />);
    const links = screen.getAllByRole("link", { name: /certificado/ });
    const expected = meData.education
      .map((e) => e.link_cert)
      .filter((l): l is string => Boolean(l));

    expect(links).toHaveLength(expected.length * 2);
    for (const link of links) {
      expect(expected).toContain(link.getAttribute("href"));
      expect(link).toHaveAttribute("target", "_blank");
      expect(link).toHaveAttribute("rel", "noopener noreferrer");
    }
  });

  it("no muestra enlace en las tarjetas sin certificado", () => {
    render(<Education />);
    const withoutCert = meData.education.filter((e) => !e.link_cert);
    expect(withoutCert.length).toBeGreaterThan(0);
    const links = screen.getAllByRole("link");
    const withCert = meData.education.filter((e) => e.link_cert).length;
    expect(links).toHaveLength(withCert * 2);
  });
});
