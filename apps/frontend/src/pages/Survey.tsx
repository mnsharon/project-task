import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import Nav from "../components/Nav";
import { API } from "../lib/api";

type Question = {
  id: string;
  type: "TEXT" | "NUMBER" | "SELECT" | "MULTISELECT" | "DATE";
  title: string;
  description?: string | null;
  required: boolean;
  options?: string | null; // JSON for SELECT/MULTISELECT
  order: number;
};
type Survey = { id: string; title: string; description?: string | null; questions: Question[]; };

export default function SurveyPage() {
  const [survey, setSurvey] = useState<Survey | null>(null);
  const [step, setStep] = useState(0);
  const [state, setState] = useState<{status:"loading"|"ok"|"empty"|"error", detail?:string}>({status:"loading"});
  const { register, handleSubmit, getValues } = useForm();

  useEffect(() => {
    API.get("/surveys")
      .then(r => {
        const list: Survey[] = Array.isArray(r.data) ? r.data : [];
        if (!list.length) { setState({status:"empty"}); return; }
        list[0].questions?.sort?.((a,b)=>a.order-b.order);
        setSurvey(list[0]);
        setState({status:"ok"});
      })
      .catch(err => setState({status:"error", detail: String(err?.message || err)}));
  }, []);

  const currentQ = useMemo(() => survey?.questions?.[step], [survey, step]);
  const total = survey?.questions?.length ?? 0;
  const progress = total ? Math.round(((step + 1) / total) * 100) : 0;

  async function onSubmitAll(data: any) {
    if (!survey) return;
    const answers = survey.questions.map(q => ({
      questionId: q.id,
      value: Array.isArray(data[q.id]) ? data[q.id] : (data[q.id] ?? ""),
    }));
    await API.post("/responses", { surveyId: survey.id, answers });
    alert("Submitted! Check My Responses page.");
  }

  function next() {
    const v = getValues();
    if (currentQ?.required) {
      const val = v[currentQ.id];
      const ok = Array.isArray(val) ? val.length > 0 : String(val ?? "").trim().length > 0;
      if (!ok) { alert("Please answer the required question."); return; }
    }
    setStep(s => Math.min(total - 1, s + 1));
  }
  function prev() { setStep(s => Math.max(0, s - 1)); }

  if (state.status === "loading") {
    return <main className="min-h-screen grid place-items-center bg-gradient-to-br from-sky-50 to-emerald-50 text-slate-900"><div className="text-xl">Loading…</div></main>;
  }
  if (state.status === "empty") {
    return <main className="min-h-screen bg-gradient-to-br from-sky-50 to-emerald-50 text-slate-900"><Nav /><div className="max-w-3xl mx-auto p-6"><h1 className="text-2xl font-semibold mb-2">No surveys available</h1><p className="text-gray-700">Add one in Prisma Studio and refresh.</p></div></main>;
  }
  if (state.status === "error") {
    return <main className="min-h-screen grid place-items-center bg-rose-50 text-rose-900"><div className="text-xl">Couldn’t load survey. {state.detail}</div></main>;
  }
  if (!survey) return null;

  return (
    <main className="min-h-screen bg-gradient-to-br from-sky-50 to-emerald-50 text-slate-900">
      <Nav />
      <div className="max-w-3xl mx-auto p-6 space-y-6">
        <header>
          <h1 className="text-2xl font-semibold">{survey.title}</h1>
          {survey.description && <p className="text-gray-700">{survey.description}</p>}
          <div className="w-full bg-gray-200 h-2 rounded mt-4">
            <div className="h-2 bg-emerald-600 rounded" style={{ width: `${progress}%` }} />
          </div>
        </header>

        <form onSubmit={handleSubmit(onSubmitAll)} className="space-y-6">
          {currentQ && (
            <div className="p-4 border rounded-2xl bg-white/80 backdrop-blur">
              <h2 className="font-medium">
                {currentQ.title} {currentQ.required && <span className="text-rose-600">*</span>}
              </h2>
              {currentQ.description && (
                <p className="text-sm text-gray-600 mb-2">{currentQ.description}</p>
              )}
              <Field question={currentQ} register={register} />
            </div>
          )}

          <div className="flex justify-between">
            <button type="button" className="px-4 py-2 rounded bg-gray-200" disabled={step === 0} onClick={prev}>
              Previous
            </button>
            {step < total - 1 ? (
              <button type="button" className="px-4 py-2 rounded bg-black text-white" onClick={next}>
                Next
              </button>
            ) : (
              <button type="submit" className="px-4 py-2 rounded bg-emerald-600 text-white">
                Submit Survey
              </button>
            )}
          </div>
        </form>
      </div>
    </main>
  );
}

function Field({ question, register }: { question: Question; register: any }) {
  const opts: string[] = question.options ? (() => { try { return JSON.parse(question.options); } catch { return []; } })() : [];

  if (question.type === "TEXT")
    return <input className="mt-2 w-full border rounded px-3 py-2 bg-white" {...register(question.id, { required: question.required })} />;

  if (question.type === "NUMBER")
    return <input type="number" className="mt-2 w-full border rounded px-3 py-2 bg-white" {...register(question.id, { valueAsNumber: true, required: question.required })} />;

  if (question.type === "DATE")
    return <input type="date" className="mt-2 w-full border rounded px-3 py-2 bg-white" {...register(question.id, { required: question.required })} />;

  if (question.type === "SELECT")
    return (
      <select className="mt-2 w-full border rounded px-3 py-2 bg-white" {...register(question.id, { required: question.required })}>
        <option value="">Select…</option>
        {opts.map(o => <option key={o} value={o}>{o}</option>)}
      </select>
    );

  if (question.type === "MULTISELECT")
    return (
      <div className="mt-2 grid grid-cols-2 gap-2">
        {opts.map(o => (
          <label key={o} className="flex items-center gap-2">
            <input type="checkbox" value={o} {...register(question.id)} />
            <span>{o}</span>
          </label>
        ))}
      </div>
    );

  return <div className="text-sm text-rose-700">Unknown question type: {question.type}</div>;
}
