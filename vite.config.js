import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { fileURLToPath } from "url";
import { componentTagger } from "lovable-tagger";

// __dirname is not defined in ESM; recreate it so path.resolve works on Windows too.
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export default defineConfig(({ mode }) => ({
  server: {
    host: true, // listen on all addresses (0.0.0.0 / ::)
    port: 8080,
    strictPort: true, // fail if 8080 is in use instead of trying next port
    open: true, // open browser automatically when server starts
    hmr: { overlay: false },
    watch: { usePolling: false },
    cors: true,
  },
  preview: {
    host: true,
    port: 4173,
    open: true,
  },
  plugins: [react(), mode === "development" && componentTagger()].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));
