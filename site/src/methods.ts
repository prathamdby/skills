export const methods = [
  {
    name: "Skills",
    command: "npx skills@latest add prathamdby/skills",
    hint: "Run in your terminal to pick skills.",
  },
  {
    name: "Claude Code",
    command: "/plugin marketplace add prathamdby/skills\n/plugin install skills@pratham-skills",
    hint: "Run each line in Claude Code.",
  },
  {
    name: "Codex",
    command:
      "codex plugin marketplace add prathamdby/skills\ncodex plugin add skills@pratham-skills",
    hint: "Run both lines in your terminal.",
  },
];
