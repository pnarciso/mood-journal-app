import { useState } from "react";
import { supabase } from "./lib/supabaseClient";
import { v4 as uuidv4 } from "uuid";
import type { Entry } from "./types";

export default function EntryForm({
  userId,
  onNewEntry,
}: {
  userId: string;
  onNewEntry?: (entry: Entry) => void;
}) {
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!text.trim()) return;

    setLoading(true);
    setErr(null);

    const entryId = uuidv4();
    const nowIso = new Date().toISOString();

    const newEntry: Entry = {
      id: entryId,
      user_id: userId,
      timestamp: nowIso,
      text,
      mood: null,
      intensity: null,
      tags: [],
      meta: { source: "typed", analyzing: true, confidence: null },
    };

    // Insert immediately into Supabase
    const { error } = await supabase.from("entries").insert([newEntry]);
    if (error) {
      console.error(error);
      setErr(error.message);
      setLoading(false);
      return;
    }

    // Optimistic UI update
    if (onNewEntry) onNewEntry(newEntry);

    setText("");
    setLoading(false);

    // Kick off background analysis via serverless function
    await fetch("/api/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ entryId, text, source: "typed" }),
    });
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-2 w-full">
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="How are you feeling today?"
        className="border rounded p-2 min-h-28 w-full text-sm"
      />
      <div className="flex flex-col gap-2 w-full">
        <button
          type="submit"
          disabled={loading}
          className="bg-blue-600 text-white px-4 py-2 rounded w-full"
        >
          {loading ? "Saving..." : "Save Entry"}
        </button>
        {err && <span className="text-red-600 text-sm">{err}</span>}
      </div>
    </form>
  );
}
