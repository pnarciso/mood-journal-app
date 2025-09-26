import { useState, useRef } from "react";
import { supabase } from "./lib/supabaseClient";
import { v4 as uuidv4 } from "uuid";
import type { User } from "@supabase/supabase-js";
import type { Entry } from "./types";

export default function VoiceEntry({
  user,
  onNewEntry,
}: {
  user: User;
  onNewEntry?: (entry: Entry) => void;
}) {
  const [recording, setRecording] = useState(false);
  const [status, setStatus] = useState("");
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunks = useRef<Blob[]>([]);
  const stopTimer = useRef<NodeJS.Timeout | null>(null);

  async function startRecording() {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    mediaRecorderRef.current = new MediaRecorder(stream);
    audioChunks.current = [];

    mediaRecorderRef.current.ondataavailable = (event) => {
      if (event.data.size > 0) audioChunks.current.push(event.data);
    };

    mediaRecorderRef.current.onstop = async () => {
      setStatus("Transcribing...");
      const audioBlob = new Blob(audioChunks.current, { type: "audio/webm" });
      const file = new File([audioBlob], "voice.webm", { type: "audio/webm" });

      try {
        // Send to Whisper API directly
        const resp = await fetch("https://api.openai.com/v1/audio/transcriptions", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${import.meta.env.VITE_OPENAI_API_KEY}`,
          },
          body: (() => {
            const form = new FormData();
            form.append("file", file);
            form.append("model", "whisper-1");
            return form;
          })(),
        });

        const transcription = await resp.json();
        const text = transcription.text?.trim() || "";
        setStatus(`Transcribed: "${text}"`);

        const entryId = uuidv4();
        const nowIso = new Date().toISOString();

        const newEntry: Entry = {
          id: entryId,
          user_id: user.id,
          timestamp: nowIso,
          text,
          mood: null,
          intensity: null,
          tags: [],
          meta: { source: "voice", analyzing: true, confidence: null },
        };

        // Insert immediately
        const { error } = await supabase.from("entries").insert([newEntry]);
        if (error) {
          setStatus("Error saving: " + error.message);
          return;
        }

        if (onNewEntry) onNewEntry(newEntry);

        setStatus("Saved, analyzing...");

        // Background analysis via serverless function
        await fetch("/api/analyze", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ entryId, text, source: "voice" }),
        });

        setStatus("Saved & sent for analysis!");
      } catch (err: any) {
        console.error(err);
        setStatus("Error: " + err.message);
      }
    };

    mediaRecorderRef.current.start();
    setRecording(true);
    setStatus("Recording...");

    // auto-stop after 2 minutes
    stopTimer.current = setTimeout(stopRecording, 2 * 60 * 1000);
  }

  function stopRecording() {
    mediaRecorderRef.current?.stop();
    setRecording(false);
    if (stopTimer.current) {
      clearTimeout(stopTimer.current);
      stopTimer.current = null;
    }
  }

  return (
    <div className="flex flex-col gap-2 w-full mt-3">
      <button
        onClick={recording ? stopRecording : startRecording}
        className={`w-full px-4 py-2 rounded text-white ${
          recording ? "bg-red-600" : "bg-green-600"
        }`}
      >
        {recording ? "Stop Recording" : "Start Recording"}
      </button>
      <p className="text-sm text-gray-600">{status}</p>
    </div>
  );
}
