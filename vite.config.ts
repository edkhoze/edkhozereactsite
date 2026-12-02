import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "path";

// https://vitejs.dev/config/
export default defineConfig({
    base: "/",
    server: {
        // Dev server listens on localhost only. Use `npm run dev -- --host`
        // if you need to test from another device on your network.
        port: 8080,
    },
    plugins: [react(), tailwindcss()],
    build: {
        outDir: "build",
    },
    resolve: {
        alias: {
            "@": path.resolve(import.meta.dirname, "./src"),
        },
    },
});
