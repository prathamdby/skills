export const repo = "https://github.com/prathamdby/skills";
export const guide = `${repo}/blob/main/authoring/README.md`;
export const historyUrl = `${repo}/commits/main/skills`;
export const profile = "https://github.com/prathamdby";
export const license = `${repo}/blob/main/LICENSE`;
export const skillPath = (name: string) => `/skills/${encodeURIComponent(name)}/`;
export const skillSource = (category: string, name: string) =>
  `${repo}/blob/main/skills/${encodeURIComponent(category)}/${encodeURIComponent(name)}/SKILL.md`;
export const external = { target: "_blank", rel: "noopener" };
