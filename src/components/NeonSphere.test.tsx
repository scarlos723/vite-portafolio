import { render } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import NeonSphere from "./NeonSphere";

describe("NeonSphere", () => {
  it("sin WebGL no lanza error y deja solo el contenedor (fondo CSS)", () => {
    // jsdom no tiene WebGL: getContext devuelve null y three lanza al crear el renderer.
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
    vi.spyOn(console, "error").mockImplementation(() => {});

    const { container } = render(<NeonSphere />);

    expect(container.firstElementChild).toHaveClass("absolute", "inset-0");
    expect(container.querySelector("canvas")).toBeNull();
  });

  it("se desmonta sin errores", () => {
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
    vi.spyOn(console, "error").mockImplementation(() => {});

    const { unmount } = render(<NeonSphere />);
    expect(() => unmount()).not.toThrow();
  });
});
