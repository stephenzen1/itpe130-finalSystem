import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react()],
  // The server only allows http://localhost:5173 (CORS), so do not switch ports silently.
  server: { port: 5173, strictPort: true },
});
