import type { VercelRequest, VercelResponse } from "@vercel/node";
import { generateKit, validateBody } from "./lib/generateKit";

export const config = {
  api: {
    bodyParser: {
      sizeLimit: "10mb",
    },
  },
};

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "POST") return res.status(405).json({ error: "POST only" });

  try {
    const data = validateBody(req.body);
    const kit = await generateKit(data);
    return res.status(200).json(kit);
  } catch (err) {
    console.error("postkit generate:", err);
    const msg = err instanceof Error ? err.message : "Generation failed";
    if (msg.includes("GEMINI_API_KEY")) {
      return res.status(503).json({ error: "Add GEMINI_API_KEY in Vercel → Settings → Environment Variables" });
    }
    if (/quota|resource_exhausted|429/i.test(msg)) {
      return res.status(429).json({ error: "Gemini quota hit — try again later or enable billing in Google AI Studio." });
    }
    return res.status(400).json({ error: msg.length > 200 ? `${msg.slice(0, 200)}…` : msg });
  }
}