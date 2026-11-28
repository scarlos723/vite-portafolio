import { describe, expect, it } from "vitest";
import { meData } from "./me";

describe("meData", () => {
  it("tiene nombre, título y un LinkedIn válido", () => {
    expect(meData.name).toBeTruthy();
    expect(meData.title).toMatch(/DevSecOps/);
    expect(new URL(meData.linkedin).hostname).toBe("www.linkedin.com");
  });

  describe("experience", () => {
    it("incluye los campos que muestra la tarjeta", () => {
      expect(meData.experience.length).toBeGreaterThan(0);
      for (const exp of meData.experience) {
        expect(exp.title).toBeTruthy();
        expect(exp.company).toBeTruthy();
        expect(exp.description).toBeTruthy();
        expect(exp.dates).toMatch(/\d{4}/);
        expect(exp.jobs.length).toBeGreaterThan(0);
      }
    });

    it("tiene títulos únicos (se usan como key y como slug)", () => {
      const titles = meData.experience.map((e) => e.title);
      expect(new Set(titles).size).toBe(titles.length);
    });

    it("la experiencia actual es Cloud & DevSecOps y menciona IA", () => {
      const current = meData.experience.find((e) =>
        e.dates.includes("presente"),
      );
      expect(current?.title).toBe("Cloud & DevSecOps Engineer");
      expect(current?.jobs.join(" ")).toMatch(/IA/);
    });

    it("no fija los entornos a dev/stg/prod (varían según la empresa)", () => {
      const all = JSON.stringify(meData.experience);
      expect(all).not.toMatch(/dev\/stg\/prod/i);
    });
  });

  describe("education", () => {
    it("usa solo tipos conocidos", () => {
      for (const edu of meData.education) {
        expect(["academia", "complementario"]).toContain(edu.type);
        expect(edu.title).toBeTruthy();
        expect(edu.institution).toBeTruthy();
        expect(edu.dates).toMatch(/\d{4}/);
      }
    });

    it("tiene títulos únicos (se usan como key)", () => {
      const titles = meData.education.map((e) => e.title);
      expect(new Set(titles).size).toBe(titles.length);
    });

    it("los certificados son URLs http(s) válidas", () => {
      const withCert = meData.education.filter((e) => e.link_cert);
      expect(withCert.length).toBeGreaterThan(0);
      for (const edu of withCert) {
        expect(["http:", "https:"]).toContain(new URL(edu.link_cert!).protocol);
      }
    });

    it("el máster es de la Universidad Internacional de La Rioja", () => {
      const master = meData.education.find((e) =>
        e.title.startsWith("Máster"),
      );
      expect(master?.institution).toBe("Universidad Internacional de La Rioja");
    });
  });

  describe("skills", () => {
    it("tiene los cuatro párrafos de descripción", () => {
      const { intro, enjoy, personal, ai } = meData.skills.description;
      for (const text of [intro, enjoy, personal, ai]) {
        expect(text.trim().length).toBeGreaterThan(20);
      }
      expect(ai).toMatch(/IA/);
    });

    it("cada tecnología tiene ícono, nombre único y color hex", () => {
      const names = meData.skills.tecnologies.map((t) => t.name);
      expect(new Set(names).size).toBe(names.length);
      for (const tech of meData.skills.tecnologies) {
        expect(tech.icon).toBeTruthy();
        expect(tech.color).toMatch(/^#[0-9a-f]{6}$/i);
      }
    });
  });
});
