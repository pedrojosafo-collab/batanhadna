import express from "express";
import { createServer } from "http";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const server = createServer(app);

  // Pasta do frontend compilado pelo Vite
  const staticPath = path.resolve(__dirname, "..", "dist");

  // Servir arquivos estáticos do frontend
  app.use(express.static(staticPath));
  
   // =====================================================
  // MANUAL DO NUTRIGAME
  // =====================================================

  const manualPath = path.resolve(__dirname, "..", "manual.html");

  app.get("/manual", (_req, res) => {
    res.sendFile(manualPath);
  });

  app.get("/manual.html", (_req, res) => {
    res.sendFile(manualPath);
  });


  // Suporte às rotas do React
  app.get(/.*/, (_req, res) => {
    res.sendFile(path.join(staticPath, "index.html"));
  });

  const port = process.env.PORT || 3000;

  server.listen(port, () => {
    console.log(`Server running on http://localhost:${port}/`);
  });
}

startServer().catch((error) => {
  console.error("Erro ao iniciar o servidor:", error);
  process.exit(1);
});
