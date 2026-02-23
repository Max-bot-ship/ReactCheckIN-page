//Saved on local until sent to database.
import { useState } from "react";

export default function App() {
  const [name, setName] = useState("");
  const [sid, setSid] = useState("");
  const [activity, setActivity] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState({ type: "", message: "" });

  //Sync submit function
  async function handleSubmit(event) {
    event.preventDefault();

    //Data needs to look pretty for database.
    const trimmedName = name.trim();
    const trimmedSid = sid.trim();
    const trimmedActivity = activity.trim();

    //If not entered please enter
    if (!trimmedName || !trimmedSid || !trimmedActivity) {
      setStatus({ type: "error", message: "Name, Student ID, and activity are required." });
      return;
    }

    //Submit
    setIsSubmitting(true);
    setStatus({ type: "", message: "" });

    //Fetch API
    try {
      const response = await fetch("/api/checkins", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ name: trimmedName, sid: trimmedSid, activity: trimmedActivity })
      });

      //Needs dependency
      const payload = await response.json();

      // Error catch
      if (!response.ok) {
        throw new Error(payload.error || "Failed to submit check-in.");
      }

      //Good Job you entered your name.
      //Send information into const.
      setStatus({ type: "success", message: "Check-in saved successfully." });
      setName("");
      setSid("");
      setActivity("");
    } catch (error) {
      setStatus({ type: "error", message: error.message || "Unexpected error occurred." });
    } finally {
      setIsSubmitting(false);
    }
  }

  //UI Parts
  return (
    <main className="min-h-screen bg-slate-100 p-6 text-slate-900">
      <div className="mx-auto max-w-xl rounded-2xl bg-white p-8 shadow-lg ring-1 ring-slate-200">
        <h1 className="text-3xl font-bold tracking-tight">Peery Hall Makerspace Check-in</h1>
        <p className="mt-3 text-slate-600">
          Please leave your name and student ID number below.
        </p>

        <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
          <div>
            <label htmlFor="name" className="mb-1.5 block text-sm font-medium text-slate-700">
              Full name
            </label>
            <input
              className="form-input"
              type="text"
              id="name"
              name="name"
              placeholder="Jane Doe"
              autoComplete="name"
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
          </div>
          <div>
            <label htmlFor="sid" className="mb-1.5 block text-sm font-medium text-slate-700">
              Student ID
            </label>
            <input
              className="form-input"
              type="text"
              id="sid"
              name="sid"
              placeholder="901123456"
              inputMode="numeric"
              value={sid}
              onChange={(event) => setSid(event.target.value)}
            />
            <p className="mt-1.5 text-xs text-slate-500">Use your official university ID.</p>
          </div>

          <div>
            <label htmlFor="activity" className="mb-1.5 block text-sm font-medium text-slate-700">
              What are you using today?
            </label>
            <input
              className="form-input"
              type="text"
              id="activity"
              name="activity"
              placeholder="Sewing, 3D printing"
              value={activity}
              onChange={(event) => setActivity(event.target.value)}
            />
          </div>

          {status.message ? (
            <p
              className={`rounded-lg px-3 py-2 text-sm ${
                status.type === "success"
                  ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200"
                  : "bg-red-50 text-red-700 ring-1 ring-red-200"
              }`}
            >
              {status.message}
            </p>
          ) : null}

          <div className="mt-8 grid gap-3">
            <button
              type="Check-in"
              disabled={isSubmitting}
              className="rounded-xl bg-slate-900 px-4 py-2.5 font-medium text-white shadow-sm transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? "Submitting..." : "Submit"}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}
