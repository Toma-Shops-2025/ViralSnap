import { defineConfig } from "@lovable.dev/vite-tanstack-config";

export default defineConfig({
  tanstackStart: {
    client: { entry: "src/app/client.tsx" },
    server: { entry: "server" },
  },
  // Vercel: explicit preset for local builds; Vercel CI also auto-detects TanStack Start + Nitro.
  nitro: { preset: "vercel" },
});
