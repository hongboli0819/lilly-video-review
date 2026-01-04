import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "node:path";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
      // 子项目入口别名（指向源码，开发模式下无需构建）
      "@lilly/video-transcriber": path.resolve(
        __dirname,
        "./packages/video-transcriber/src/core/index.ts"
      ),
    },
  },
  server: {
    host: "127.0.0.1",
    port: 8096,
    strictPort: false,
  },
  preview: {
    port: 8096,
  },
  envPrefix: "VITE_",
});

