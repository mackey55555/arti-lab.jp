export const PATTERNS = ["stack", "curl", "tear"] as const;
export type Pattern = (typeof PATTERNS)[number];

export const PATTERN_LABELS: Record<Pattern, string> = {
  stack: "A 重なる",
  curl: "B めくれる",
  tear: "C 破れる",
};

export function parsePattern(v: string | string[] | undefined): Pattern {
  const s = Array.isArray(v) ? v[0] : v;
  return (PATTERNS as readonly string[]).includes(s ?? "") ? (s as Pattern) : "stack";
}
