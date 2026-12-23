import { defineConfig } from "tsup";

export default defineConfig({
  entry: ["./src/index.ts"],
  // Workspace packages expose TypeScript source without compiled Node entry points.
  noExternal: [/^@repo\//],
  splitting: false,
  bundle: true,
  outDir: "./dist",
  clean: true,
  env: { IS_SERVER_BUILD: "true" },
  loader: { ".json": "copy" },
  minify: true,
  sourcemap: false,
});
