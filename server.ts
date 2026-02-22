import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Proxy NextDNS API to avoid CORS and handle authentication
  app.all("/api/nextdns/*", async (req, res) => {
    const apiKey = process.env.NEXTDNS_API_KEY;
    if (!apiKey) {
      return res.status(401).json({ error: "NEXTDNS_API_KEY not configured in environment" });
    }

    const nextDnsPath = req.params[0];
    const query = req.url.includes('?') ? '?' + req.url.split('?')[1] : '';
    const url = `https://api.nextdns.io/${nextDnsPath}${query}`;

    try {
      const response = await fetch(url, {
        method: req.method,
        headers: {
          "X-Api-Key": apiKey,
          "Content-Type": "application/json",
        },
        body: ["POST", "PUT", "PATCH"].includes(req.method) ? JSON.stringify(req.body) : undefined,
      });

      const data = await response.json();
      res.status(response.status).json(data);
    } catch (error) {
      console.error("NextDNS API Proxy Error:", error);
      res.status(500).json({ error: "Failed to communicate with NextDNS API" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
