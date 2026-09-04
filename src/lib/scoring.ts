import type { Requirement, ScoreBreakdown } from "@/lib/types";

const weights = {
  mustHave: 0.45,
  preferred: 0.2,
  responsibility: 0.15,
  keywords: 0.1,
  profile: 0.1,
} as const;

function coverage(requirements: Requirement[], category: Requirement["category"]): number {
  const group = requirements.filter((requirement) => requirement.category === category);
  if (!group.length) return 100;
  return Math.round((group.filter((requirement) => requirement.covered).length / group.length) * 100);
}

export function calculateMatchScore(requirements: Requirement[], profileCompleteness: number): ScoreBreakdown {
  const mustHave = coverage(requirements, "must_have");
  const preferred = coverage(requirements, "preferred");
  const responsibility = coverage(requirements, "responsibility");
  const keywords = coverage(requirements, "keyword");
  const profile = Math.max(0, Math.min(100, profileCompleteness));
  const overall = Math.round(
    mustHave * weights.mustHave +
      preferred * weights.preferred +
      responsibility * weights.responsibility +
      keywords * weights.keywords +
      profile * weights.profile,
  );
  return { overall, mustHave, preferred, responsibility, keywords, profile };
}

