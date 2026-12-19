import babel from "@rolldown/plugin-babel";
import stylex from "@stylexjs/unplugin/vite";
import { redact } from "@tanstack/redact/vite";
import { tanstackRouter } from "@tanstack/router-plugin/vite";
import react, { reactCompilerPreset } from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { publish } from "./tools/publish.ts";

export default defineConfig(({ mode }) => ({
  appType: "mpa",
  plugins: [
    tanstackRouter({ target: "react", autoCodeSplitting: true }),
    stylex({ runtimeInjection: false }),
    react(),
    babel({ presets: [reactCompilerPreset()] }),
    mode !== "dom" && redact(),
    publish(),
  ],
  build: { manifest: true },
}));
