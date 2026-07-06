import { defineConfig, transformWithOxc } from "vite";
import react from "@vitejs/plugin-react";

const jsxInJsPlugin = () => ({
  name: "jsx-in-js",
  enforce: "pre",
  async transform(code, id) {
    if (!id.match(/src\/.*\.js$/)) return null;

    return transformWithOxc(code, id, {
      lang: "jsx",
      jsx: {
        runtime: "automatic",
        importSource: "react",
      },
    });
  },
});

// https://vite.dev/config/
export default defineConfig({
  optimizeDeps: {
    noDiscovery: true,
    include: [
      "axios",
      "framer-motion",
      "lucide-react",
      "react",
      "react-dom",
      "react-router-dom",
    ],
  },
  plugins: [jsxInJsPlugin(), react()],
});
