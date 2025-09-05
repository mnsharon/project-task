import { useEffect, useState } from "react";
import Nav from "../components/Nav";
import { API } from "../lib/api";

type Answer = { id: string; questionId: string; value: string };
type Survey = { title: string };
type ResponseItem = {
  id: string; createdAt: string; survey: Survey; answers: Answer[];
};

export default function Review() {
  const [items, setItems] = useState<ResponseItem[] | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    API.get("/responses/mine")
      .then(r => setItems(r.data))
      .catch(e => setErr(String(e?.message || e)));
  }, []);

  return (
    <main className="min-h-screen bg-gradient-to-br from-white to-sky-50 text-slate-900">
      <Nav />
      <div className="max-w-4xl mx-auto p-6">
        <h1 className="text-2xl font-semibold mb-4">My Responses</h1>
        {err && <div className="rounded border border-rose-200 bg-rose-50 text-rose-800 p-3">{err}</div>}
        {!items && !err && <div>Loading…</div>}
        {items?.length === 0 && <div className="text-gray-700">No responses yet.</div>}
        <div className="space-y-4">
          {items?.map(r => (
            <div key={r.id} className="rounded-xl border bg-white/80 p-4">
              <div className="text-sm text-gray-500">{new Date(r.createdAt).toLocaleString()}</div>
              <div className="font-medium">{r.survey?.title || "Survey"}</div>
              <div className="mt-2 text-sm">
                {r.answers.map(a => {
                  let v: any = a.value;
                  try { const maybe = JSON.parse(a.value); if (Array.isArray(maybe)) v = maybe.join(", "); } catch {}
                  return <div key={a.id} className="text-gray-800">• {v}</div>;
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
