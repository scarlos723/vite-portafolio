import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Footer } from "./Footer";

const LINKEDIN = "https://www.linkedin.com/in/carlos-sanchez-69b277196/";
const DEFAULT_MESSAGE =
  "Hola Carlos, vi tu portfolio y me gustaría contactarte...";

const setup = () => {
  const user = userEvent.setup();
  const open = vi.spyOn(window, "open").mockImplementation(() => null);
  const writeText = vi
    .spyOn(navigator.clipboard, "writeText")
    .mockResolvedValue();
  render(<Footer />);
  return { user, open, writeText };
};

const openModal = (user: ReturnType<typeof userEvent.setup>) =>
  user.click(screen.getByRole("button", { name: "./contactar --linkedin" }));

describe("Footer", () => {
  it("muestra el botón de contacto y el modal cerrado", () => {
    setup();
    expect(
      screen.getByRole("button", { name: "./contactar --linkedin" }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("heading", { name: "Enviar mensaje" }),
    ).not.toBeInTheDocument();
  });

  it("abre el modal con el mensaje por defecto", async () => {
    const { user } = setup();
    await openModal(user);

    expect(
      screen.getByRole("heading", { name: "Enviar mensaje" }),
    ).toBeInTheDocument();
    expect(screen.getByLabelText(/tu mensaje/)).toHaveValue(DEFAULT_MESSAGE);
  });

  it("copia el mensaje editado y abre LinkedIn en una pestaña nueva", async () => {
    const { user, open, writeText } = setup();
    await openModal(user);

    const textarea = screen.getByLabelText(/tu mensaje/);
    await user.clear(textarea);
    await user.type(textarea, "Hola, me interesa tu perfil");
    await user.click(screen.getByRole("button", { name: "[ abrir linkedin ]" }));

    expect(writeText).toHaveBeenCalledWith("Hola, me interesa tu perfil");
    expect(open).toHaveBeenCalledWith(LINKEDIN, "_blank");
    await waitFor(() =>
      expect(
        screen.queryByRole("heading", { name: "Enviar mensaje" }),
      ).not.toBeInTheDocument(),
    );
  });

  it("cancelar cierra el modal sin copiar ni abrir LinkedIn", async () => {
    const { user, open, writeText } = setup();
    await openModal(user);
    await user.click(screen.getByRole("button", { name: "[ cancelar ]" }));

    await waitFor(() =>
      expect(
        screen.queryByRole("heading", { name: "Enviar mensaje" }),
      ).not.toBeInTheDocument(),
    );
    expect(writeText).not.toHaveBeenCalled();
    expect(open).not.toHaveBeenCalled();
  });

  it("hacer clic fuera del modal lo cierra", async () => {
    const { user } = setup();
    await openModal(user);
    const backdrop = document.querySelector(".bg-black\\/60") as HTMLElement;
    await user.click(backdrop);

    await waitFor(() =>
      expect(
        screen.queryByRole("heading", { name: "Enviar mensaje" }),
      ).not.toBeInTheDocument(),
    );
  });
});
