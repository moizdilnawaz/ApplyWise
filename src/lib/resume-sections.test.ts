import {describe, expect, it} from "vitest";
import {normalizeExtractedSections} from "@/lib/resume-sections";
import type {ExtractedResumeSections} from "@/lib/ai/schemas";

const emptyPersonal = {name: "", headline: "", email: "", phone: "", location: "", linkedinUrl: "", githubUrl: "", portfolioUrl: ""};
const base = (extras: ExtractedResumeSections["extras"]): ExtractedResumeSections => ({personal: emptyPersonal, summary: "", experiences: [], skills: [], extras});

describe("normalizeExtractedSections", () => {
  it("groups project name + bullet lines into structured entries", () => {
    const {extras} = normalizeExtractedSections(
      base([{type: "projects", title: "Projects", items: ["OpenMetrics Dashboard", "- Built a real-time metrics UI", "Payments SDK", "• Shipped a client SDK"]}]),
    );
    expect(extras[0]).toEqual({
      type: "projects",
      title: "Projects",
      entries: [
        {title: "OpenMetrics Dashboard", meta: "", bullets: ["Built a real-time metrics UI"]},
        {title: "Payments SDK", meta: "", bullets: ["Shipped a client SDK"]},
      ],
    });
  });

  it("keeps a project whose lines are all bullets (no header)", () => {
    const {extras} = normalizeExtractedSections(base([{type: "projects", title: "Projects", items: ["- Did X", "- Did Y"]}]));
    expect(extras[0]).toEqual({type: "projects", title: "Projects", entries: [{title: "", meta: "", bullets: ["Did X", "Did Y"]}]});
  });

  it("maps each education/certification line to its single populated field", () => {
    const {extras} = normalizeExtractedSections(
      base([
        {type: "education", title: "Education", items: ["B.S. Computer Science, UT Austin (2013 - 2017)"]},
        {type: "certifications", title: "Certifications", items: ["AWS Solutions Architect — Amazon, 2022"]},
      ]),
    );
    expect(extras[0]).toEqual({type: "education", title: "Education", entries: [{degree: "B.S. Computer Science, UT Austin (2013 - 2017)", school: "", period: ""}]});
    expect(extras[1]).toEqual({type: "certifications", title: "Certifications", entries: [{name: "AWS Solutions Architect — Amazon, 2022", issuer: "", year: ""}]});
  });

  it("strips bullet markers from custom/achievement items", () => {
    const {extras} = normalizeExtractedSections(
      base([
        {type: "custom", title: "Languages", items: ["- English (native), Spanish (professional)"]},
        {type: "achievements", title: "Awards", items: ["• Won an award", "Recognized twice"]},
      ]),
    );
    expect(extras[0]).toEqual({type: "custom", title: "Languages", items: ["English (native), Spanish (professional)"]});
    expect(extras[1]).toEqual({type: "achievements", title: "Awards", items: ["Won an award", "Recognized twice"]});
  });

  it("drops empty extras and backfills a title from the type", () => {
    const {extras} = normalizeExtractedSections(
      base([
        {type: "custom", title: "", items: []},
        {type: "achievements", title: "", items: ["Won an award"]},
      ]),
    );
    expect(extras).toEqual([{type: "achievements", title: "Achievements", items: ["Won an award"]}]);
  });

  it("trims and drops blank lines across core sections", () => {
    const out = normalizeExtractedSections({
      personal: emptyPersonal,
      summary: "  Backend engineer.  ",
      experiences: [{title: " Eng ", company: "Acme", period: "", bullets: ["  Did work  ", "   "]}],
      skills: ["Go", "  ", "Python"],
      extras: [],
    });
    expect(out.summary).toBe("Backend engineer.");
    expect(out.experiences[0]).toEqual({title: "Eng", company: "Acme", period: "", bullets: ["Did work"]});
    expect(out.skills).toEqual(["Go", "Python"]);
  });
});
