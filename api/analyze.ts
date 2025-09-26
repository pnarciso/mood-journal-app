// api/analyze.ts
import type { VercelRequest, VercelResponse } from "@vercel/node";
import OpenAI from "openai";
import { createClient } from "@supabase/supabase-js";
import { safeParse } from "../src/utils"; // adjust path if needed


// Initialize OpenAI client
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY!,
});

// Initialize Supabase client (server-side)
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }

  const { entryId, text, source } = req.body as {
    entryId: string;
    text: string;
    source: string;
  };

  if (!text || typeof text !== "string") {
    res.status(400).json({ error: "Text must be a non-empty string" });
    return;
  }

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: `You are a mood analysis engine. Return only valid JSON:
          {
            "mood": "string",
            "intensity": number (0.2–0.9),
            "tags": ["string"],
            "confidence": number (0.0–1.0)
          }`,
        },
        { role: "user", content: text },
      ],
      response_format: { type: "json_object" },
    });

  const result = safeParse(response.choices[0].message.content);

    await supabase
      .from("entries")
      .update({
        mood: result.mood,
        intensity: result.intensity,
        tags: result.tags,
        meta: { source, analyzing: false, confidence: result.confidence },
      })
      .eq("id", entryId);

    res.status(200).json({ ok: true });
  } catch (err: any) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
}
