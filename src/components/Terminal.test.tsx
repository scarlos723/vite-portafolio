import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { PromptHeading, TerminalWindow } from "./Terminal";

describe("TerminalWindow", () => {
  it("muestra la ruta en la barra de título y su contenido", () => {
    render(
      <TerminalWindow title="~/skills/README.md">
        <p>contenido</p>
      </TerminalWindow>,
    );
    expect(screen.getByText("~/skills/README.md")).toBeInTheDocument();
    expect(screen.getByText("contenido")).toBeInTheDocument();
  });

  it("aplica className extra al contenedor", () => {
    const { container } = render(
      <TerminalWindow title="t" className="mi-clase">
        x
      </TerminalWindow>,
    );
    expect(container.firstElementChild).toHaveClass("mi-clase");
  });

  it("oculta los tres puntos decorativos a lectores de pantalla", () => {
    const { container } = render(<TerminalWindow title="t">x</TerminalWindow>);
    expect(container.querySelectorAll('[aria-hidden="true"]')).toHaveLength(3);
  });
});

describe("PromptHeading", () => {
  it("es un h2 accesible con el texto real, no con el comando", () => {
    render(<PromptHeading cmd="cat experience.log" label="Experiencia" />);
    expect(
      screen.getByRole("heading", { level: 2, name: "Experiencia" }),
    ).toBeInTheDocument();
  });

  it("muestra el prompt y el comando de forma visual", () => {
    render(<PromptHeading cmd="ls ./educacion" label="Educación" />);
    expect(screen.getByText("carlos@aws")).toBeInTheDocument();
    expect(screen.getByText("ls ./educacion")).toBeInTheDocument();
  });
});
