import { queryOptions } from "@tanstack/react-query";

export interface Skill {
  name: string;
  category: string;
  summary: string;
  example?: string;
  outcome?: string;
}

export const catalog = queryOptions({
  queryKey: ["skills"],
  queryFn: async ({ signal }): Promise<Skill[]> => {
    const response = await fetch("/catalog.json", { signal });
    if (!response.ok) throw new Error(`Catalog unavailable (${response.status})`);
    return response.json();
  },
  staleTime: 60_000,
});

export function filterSkills(skills: Skill[], query: string, category: string) {
  const term = query.trim().toLowerCase().replace(/^\//, "");
  return skills.filter(
    (skill) =>
      (!category || skill.category === category) &&
      [skill.name, skill.category, skill.summary].some((value) =>
        value.toLowerCase().includes(term),
      ),
  );
}

export function results(matches: Skill[], selected: string, compact: boolean) {
  const size = compact ? 5 : 9;
  const index = Math.max(
    0,
    matches.findIndex((skill) => skill.name === selected),
  );
  const start = index - (index % size);
  return { current: matches.at(index), visible: matches.slice(start, start + size), start, size };
}
