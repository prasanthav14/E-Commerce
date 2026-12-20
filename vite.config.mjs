import { defineConfig, loadEnv, transformWithEsbuild } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ mode, command }) => {
  const env = loadEnv(mode, process.cwd(), ["REACT_APP_", "PUBLIC_URL", "PORT"]);
  const publicUrl = (env.PUBLIC_URL || "").replace(/\/$/, "");
  const port = env.PORT === undefined ? 3000 : Number(env.PORT);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("PORT must be an integer between 1 and 65535");
  }
  const clientEnv = Object.fromEntries(
    Object.entries(env).filter(([key]) => key.startsWith("REACT_APP_"))
  );

  return {
    base: publicUrl ? `${publicUrl}/` : "/",
    define: {
      "process.env": JSON.stringify({
        ...clientEnv, PUBLIC_URL: publicUrl, NODE_ENV: command === "build" ? "production" : "development"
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
    server: { port, strictPort: true },
    build: { outDir: "build" }
  };
});
