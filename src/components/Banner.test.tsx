import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { meData } from "../data/me";
import { Banner } from "./Banner";

// three.js necesita WebGL, que jsdom no tiene: se prueba aparte (NeonSphere.test).
vi.mock("./NeonSphere", () => ({
  default: () => <div data-testid="neon-sphere" />,
}));

const setScroll = (y: number) => {
  Object.defineProperty(window, "scrollY", { value: y, configurable: true });
  fireEvent.scroll(window);
  act(() => {
    vi.advanceTimersByTime(50); // vacía el requestAnimationFrame del listener
  });
};

describe("Banner", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    setScroll(0);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("renderiza el nombre como h1 y el título con Cloud & DevSecOps", () => {
    render(<Banner />);
    expect(
      screen.getByRole("heading", { level: 1, name: meData.name }),
    ).toBeInTheDocument();
    expect(screen.getByText(/Cloud & DevSecOps/)).toBeInTheDocument();
  });

  it("escribe el comando whoami letra por letra", () => {
    render(<Banner />);
    expect(screen.queryByText("whoami")).not.toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(600 + 90 * 3);
    });
    expect(screen.getByText("who")).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(90 * 3);
    });
    expect(screen.getByText("whoami")).toBeInTheDocument();
  });

  it("muestra todo el comando de inmediato con prefers-reduced-motion", () => {
    vi.spyOn(window, "matchMedia").mockImplementation(
      (query) => ({ matches: true, media: query }) as MediaQueryList,
    );
    render(<Banner />);
    expect(screen.getByText("whoami")).toBeInTheDocument();
  });

  it("enlaza a LinkedIn en una pestaña nueva y de forma segura", () => {
    render(<Banner />);
    const link = screen.getByRole("link", { name: "[ linkedin ]" });
    expect(link).toHaveAttribute("href", meData.linkedin);
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", expect.stringContaining("noreferrer"));
  });

  it("carga la esfera de three.js de forma diferida", async () => {
    vi.useRealTimers();
    render(<Banner />);
    expect(await screen.findByTestId("neon-sphere")).toBeInTheDocument();
  });

  describe("fundido al hacer scroll", () => {
    const textOf = () =>
      screen.getByRole("heading", { level: 1 }).closest(".z-20") as HTMLElement;
    const blackoutOf = (c: HTMLElement) =>
      c.querySelector(".bg-black") as HTMLElement;

    it("al inicio el texto es visible y el fondo no está oscurecido", () => {
      const { container } = render(<Banner />);
      expect(textOf().style.opacity).toBe("1");
      expect(blackoutOf(container).style.opacity).toBe("0");
    });

    it("a mitad de la inmersión el texto se desvanece", () => {
      render(<Banner />);
      setScroll(window.innerHeight * 0.9 * 0.5);
      const opacity = Number(textOf().style.opacity);
      expect(opacity).toBeGreaterThan(0.4);
      expect(opacity).toBeLessThan(0.7);
    });

    it("al final todo queda en negro y el texto no recibe clics", () => {
      const { container } = render(<Banner />);
      setScroll(window.innerHeight * 0.9);
      expect(textOf().style.opacity).toBe("0");
      expect(textOf().style.pointerEvents).toBe("none");
      expect(blackoutOf(container).style.opacity).toBe("1");
    });
  });
});
