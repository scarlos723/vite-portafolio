import { describe, expect, it } from "vitest";
import { meData } from "./me";
import { meDataEn } from "./me.en";

describe("meDataEn", () => {
  it("tiene la misma estructura que el contenido en español", () => {
    expect(meDataEn.experience).toHaveLength(meData.experience.length);
    expect(meDataEn.education).toHaveLength(meData.education.length);
    expect(meDataEn.skills.tecnologies).toBe(meData.skills.tecnologies);
    meDataEn.experience.forEach((exp, i) => {
      expect(exp.jobs.length).toBe(meData.experience[i].jobs.length);
      expect(exp.company).toBe(meData.experience[i].company);
    });
  });

  it("conserva lo que no depende del idioma", () => {
    expect(meDataEn.name).toBe(meData.name);
    expect(meDataEn.linkedin).toBe(meData.linkedin);
    meDataEn.education.forEach((edu, i) => {
      expect(edu.type).toBe(meData.education[i].type);
      expect(edu.link_cert).toBe(meData.education[i].link_cert);
    });
  });

  it("traduce los textos: nada del contenido en español queda sin traducir", () => {
    expect(meDataEn.title).toMatch(/Electronics and Telecommunications Engineer/);
    meDataEn.experience.forEach((exp, i) => {
      const es = meData.experience[i];
      expect(exp.description).not.toBe(es.description);
      exp.jobs.forEach((job, j) => expect(job).not.toBe(es.jobs[j]));
    });
    meDataEn.education.forEach((edu, i) => {
      const es = meData.education[i];
      if (es.title !== "JavaScript, React, Terraform") {
        expect(edu.title, es.title).not.toBe(es.title);
      }
    });
    const { intro, enjoy, personal, ai } = meDataEn.skills.description;
    const es = meData.skills.description;
    expect([intro, enjoy, personal, ai]).not.toContain(es.intro);
    expect(ai).toMatch(/AI/);
  });

  it("mantiene títulos únicos y la universidad del máster", () => {
    const expTitles = meDataEn.experience.map((e) => e.title);
    expect(new Set(expTitles).size).toBe(expTitles.length);
    const eduTitles = meDataEn.education.map((e) => e.title);
    expect(new Set(eduTitles).size).toBe(eduTitles.length);
    expect(meDataEn.education[0].institution).toBe(
      "Universidad Internacional de La Rioja",
    );
    expect(meDataEn.experience[0].title).toBe("Cloud & DevSecOps Engineer");
  });
});
