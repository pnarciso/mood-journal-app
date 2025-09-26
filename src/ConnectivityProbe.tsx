import { useEffect, useState } from "react";

type Probe = { ok: boolean; status?: number; body?: string; error?: string };

export default function ConnectivityProbe() {
  const [jwks, setJwks] = useState<Probe>({ ok: false });
  const [authHealth, setAuthHealth] = useState<Probe>({ ok: false });
  const [restRoot, setRestRoot] = useState<Probe>({ ok: false });

  useEffect(() => {
    (async () => {
      const base = import.meta.env.VITE_SUPABASE_URL as string;
      const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

      async function probe(url: string, init?: RequestInit): Promise<Probe> {
        try {
          const res = await fetch(url, init);
          const txt = await res.text();
          return { ok: res.ok, status: res.status, body: txt.slice(0, 300) };
        } catch (e: any) {
          return { ok: false, error: e.message };
        }
      }

      const authHeaders = {
        apikey: key,
        Authorization: `Bearer ${key}`,
      };

      setJwks(await probe(`${base}/auth/v1/jwks`, { headers: authHeaders }));
      setAuthHealth(await probe(`${base}/auth/v1/health`, { headers: authHeaders }));
      setRestRoot(
        await probe(`${base}/rest/v1/`, {
          headers: authHeaders,
        })
      );
    })();
  }, []);

  return (
    <div style={{ fontFamily: "sans-serif", padding: 24 }}>
      <h2>Connectivity Probe</h2>
      <pre>JWKS: {JSON.stringify(jwks, null, 2)}</pre>
      <pre>Auth /health: {JSON.stringify(authHealth, null, 2)}</pre>
      <pre>REST root: {JSON.stringify(restRoot, null, 2)}</pre>
    </div>
  );
}
