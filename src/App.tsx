import { useEffect, useState } from "react";
import { supabase } from "./lib/supabaseClient";
import type { User } from "@supabase/supabase-js";

import EntryForm from "./EntryForm";
import EntriesList from "./EntriesList";
import VoiceEntry from "./VoiceEntry";
import type { Entry } from "./types"; // ✅ get Entry type from types.ts


function AuthButtons() {
  async function signInWithGoogle() {
    const { error } = await supabase.auth.signInWithOAuth({ provider: "google" });
    if (error) alert(error.message);
  }

  async function signOut() {
    await supabase.auth.signOut();
  }

  return (
    <div className="flex gap-3 my-3">
      <button onClick={signInWithGoogle} className="bg-gray-200 px-3 py-1 rounded">
        Sign in with Google
      </button>
      <button onClick={signOut} className="bg-gray-200 px-3 py-1 rounded">
        Sign out
      </button>
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [lastInserted, setLastInserted] = useState<Entry | null>(null);

  useEffect(() => {
    let mounted = true;

    (async () => {
      const { data } = await supabase.auth.getSession();
      if (mounted) setUser(data.session?.user ?? null);
    })();

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  if (!user) {
    return (
      <div className="p-4 max-w-xl mx-auto">
        <h1 className="text-xl font-bold">Mood Journal</h1>
        <AuthButtons />
        <p className="text-sm text-gray-600">Sign in to start journaling.</p>
      </div>
    );
  }

  return (
    <div className="p-4 max-w-xl mx-auto">
      <h1 className="text-xl font-bold mb-4">Welcome back</h1>
      <AuthButtons />
      <EntryForm userId={user.id} onNewEntry={setLastInserted} />
      <VoiceEntry user={user} />
      <EntriesList userId={user.id} lastInserted={lastInserted} />
    </div>
  );
}
