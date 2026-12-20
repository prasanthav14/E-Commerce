import { defineConfig, loadEnv, transformWithEsbuild } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ mode, command }) => {
  const env = loadEnv(mode, process.cwd(), "REACT_APP_");
  const clientEnv = Object.fromEntries(
    Object.entries(env).filter(([key]) => key.startsWith("REACT_APP_"))
  );

  return {
    define: {
      "process.env": JSON.stringify({
        ...clientEnv, NODE_ENV: command === "build" ? "production" : "development"
      })
    },
    plugins: [
      {
        name: "jsx-in-js",
        enforce: "pre",
        async transform(code, id) {
          if (!/[/\\]src[/\\].*\.js$/.test(id)) return;
          return transformWithEsbuild(code, id, { loader: "jsx", jsx: "automatic" });
        }
      },
      react()
    ],
    optimizeDeps: { esbuildOptions: { loader: { ".js": "jsx" } } },
    server: { port: 3000, strictPort: true },
    build: { outDir: "build" }
  };
});
