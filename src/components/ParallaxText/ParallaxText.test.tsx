import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ParallaxText } from "./index";

describe("ParallaxText", () => {
  it("repite el contenido al menos 3 veces para el bucle continuo", () => {
    render(
      <ParallaxText baseVelocity={2}>
        <b>AWS</b>
      </ParallaxText>,
    );
    expect(screen.getAllByText("AWS").length).toBeGreaterThanOrEqual(3);
  });
});
