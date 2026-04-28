import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { createChatResponse } from "./src/server/chatHandlerSdk";
import { submitContactForm } from "./src/server/contactHandler";

async function readJsonBody(req: NodeJS.ReadableStream) {
  const chunks: Uint8Array[] = [];
  for await (const chunk of req) {
    chunks.push(typeof chunk === "string" ? Buffer.from(chunk) : chunk);
  }
  return JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}");
}

function apiPlugin() {
  const middleware = async (req: any, res: any, next: any) => {
    if (req.method === "POST" && req.url === "/api/chat") {
      const body = await readJsonBody(req);
      const payload = await createChatResponse(String(body.message || ""));
      res.setHeader("Content-Type", "application/json");
      res.end(JSON.stringify(payload));
      return;
    }
    if (req.method === "POST" && req.url === "/api/contact") {
      const body = await readJsonBody(req);
      const payload = await submitContactForm(body);
      res.setHeader("Content-Type", "application/json");
      res.end(JSON.stringify(payload));
      return;
    }
    next();
  };
  return {
    name: "ai-consultant-api",
    configureServer(server: any) {
      server.middlewares.use(middleware);
    },
    configurePreviewServer(server: any) {
      server.middlewares.use(middleware);
    }
  };
}

export default defineConfig({
  plugins: [react(), apiPlugin()]
});
