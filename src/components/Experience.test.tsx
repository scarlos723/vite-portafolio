import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { meData } from "../data/me";
import { Experience } from "./Experience";

// Las tarjetas están apiladas y solo la visible recibe clics por CSS
// (pointer-events), por eso se usa fireEvent y no userEvent.
const toggles = () =>
  screen.getAllByRole("button", { name: /responsabilidades/ });

describe("Experience", () => {
  it("tiene el h2 accesible 'Experiencia'", () => {
    render(<Experience />);
    expect(
      screen.getByRole("heading", { level: 2, name: "Experiencia" }),
    ).toBeInTheDocument();
  });

  it("renderiza una tarjeta por experiencia con cargo, empresa y fechas", () => {
    render(<Experience />);
    for (const exp of meData.experience) {
      expect(
        screen.getByRole("heading", { level: 3, name: exp.title }),
      ).toBeInTheDocument();
      expect(screen.getAllByText(`@ ${exp.company}`).length).toBeGreaterThan(0);
      expect(screen.getAllByText(exp.dates).length).toBeGreaterThan(0);
    }
  });

  it("muestra solo el resumen, sin las responsabilidades, al inicio", () => {
    render(<Experience />);
    const [first] = meData.experience;
    expect(screen.getByText(first.description)).toBeInTheDocument();
    expect(screen.queryByText(first.jobs[0])).not.toBeInTheDocument();
  });

  it("cada tarjeta tiene un botón con el número de responsabilidades", () => {
    render(<Experience />);
    const buttons = toggles();
    expect(buttons).toHaveLength(meData.experience.length);
    meData.experience.forEach((exp, i) => {
      expect(buttons[i]).toHaveAttribute("aria-expanded", "false");
      expect(buttons[i]).toHaveTextContent(`[+${exp.jobs.length}]`);
    });
  });

  it("despliega y oculta las responsabilidades de la tarjeta actual", async () => {
    render(<Experience />);
    const [first] = meData.experience;
    const [button] = toggles();

    fireEvent.click(button);
    expect(button).toHaveAttribute("aria-expanded", "true");
    for (const job of first.jobs) {
      expect(screen.getByText(job)).toBeInTheDocument();
    }

    fireEvent.click(button);
    expect(button).toHaveAttribute("aria-expanded", "false");
    await waitFor(() =>
      expect(screen.queryByText(first.jobs[0])).not.toBeInTheDocument(),
    );
  });

  it("cada tarjeta se despliega de forma independiente", () => {
    render(<Experience />);
    const buttons = toggles();
    fireEvent.click(buttons[1]);

    expect(buttons[0]).toHaveAttribute("aria-expanded", "false");
    expect(buttons[1]).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText(meData.experience[1].jobs[0])).toBeInTheDocument();
    expect(
      screen.queryByText(meData.experience[0].jobs[0]),
    ).not.toBeInTheDocument();
  });
});
