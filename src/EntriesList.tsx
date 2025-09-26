import { useEffect, useState } from "react";
import { supabase } from "./lib/supabaseClient";
import type { Entry } from "./types";   // ✅ fixed import


function AnalysisStatus({ analyzing }: { analyzing: boolean }) {
  return analyzing ? (
    <span className="ml-auto flex items-center text-green-600 text-xs">
      <svg className="animate-spin h-4 w-4 mr-1" viewBox="0 0 24 24">
        <circle
          className="opacity-25"
          cx="12"
          cy="12"
          r="10"
          stroke="currentColor"
          strokeWidth="4"
          fill="none"
        />
        <path
          className="opacity-75"
          fill="currentColor"
          d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
        />
      </svg>
      Analyzing…
    </span>
  ) : (
    <span className="ml-auto text-green-600 text-xs">✓ Analyzed</span>
  );
}

export default function EntriesList({
  userId,
  lastInserted,
}: {
  userId: string;
  lastInserted?: Entry | null;
}) {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [err, setErr] = useState<string | null>(null);

  async function fetchEntries() {
    const { data, error } = await supabase
      .from("entries")
      .select("id,user_id,timestamp,text,meta")
      .eq("user_id", userId)
      .order("timestamp", { ascending: false });

    if (error) {
      console.error(error);
      setErr(error.message);
    } else {
      setEntries((data ?? []) as Entry[]);
    }
  }

  useEffect(() => {
    fetchEntries();
  }, [userId]);

  const allEntries = lastInserted
    ? [lastInserted, ...entries.filter((e) => e.id !== lastInserted.id)]
    : entries;

  return (
    <div className="flex flex-col gap-3 mt-4">
      {err && <div className="text-red-600 text-sm">{err}</div>}
      {allEntries.map((entry) => (
        <div
          key={entry.id}
          className="flex flex-col border rounded p-3 bg-white shadow-sm"
        >
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-600">
              {new Date(entry.timestamp).toLocaleString()}
            </p>
            <AnalysisStatus analyzing={entry.meta?.analyzing ?? false} />
          </div>
          <p className="mt-1 whitespace-pre-wrap text-gray-900">{entry.text}</p>
        </div>
      ))}
      {!allEntries.length && !err && (
        <p className="text-sm text-gray-500">No entries yet.</p>
      )}
    </div>
  );
}
