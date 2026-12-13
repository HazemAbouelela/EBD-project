import { useState } from "react";
import { runsApi } from "../api";

function formatPace(distanceKm, durationMinutes) {
  if (!distanceKm || distanceKm <= 0 || !durationMinutes || durationMinutes <= 0) {
    return "—";
  }
  const paceDecimal = durationMinutes / distanceKm;
  const mins = Math.floor(paceDecimal);
  const secs = Math.round((paceDecimal - mins) * 60);
  const paddedSecs = secs === 60 ? "00" : String(secs).padStart(2, "0");
  const adjustedMins = secs === 60 ? mins + 1 : mins;
  return `${adjustedMins}:${paddedSecs} /km`;
}

function formatDateDisplay(isoString) {
  if (!isoString) return "";
  return new Date(isoString).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function toInputDate(isoString) {
  if (!isoString) return new Date().toISOString().split("T")[0];
  return new Date(isoString).toISOString().split("T")[0];
}

export default function RunsView({ token, runs, onRunsChange }) {
  const [title, setTitle] = useState("");
  const [distanceKm, setDistanceKm] = useState("");
  const [durationMinutes, setDurationMinutes] = useState("");
  const [runDate, setRunDate] = useState(() => new Date().toISOString().split("T")[0]);
  const [notes, setNotes] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  function resetForm() {
    setTitle("");
    setDistanceKm("");
    setDurationMinutes("");
    setRunDate(new Date().toISOString().split("T")[0]);
    setNotes("");
    setEditingId(null);
  }

  function startEdit(run) {
    setEditingId(run._id);
    setTitle(run.title);
    setDistanceKm(String(run.distanceKm));
    setDurationMinutes(String(run.durationMinutes));
    setRunDate(toInputDate(run.runDate));
    setNotes(run.notes || "");
    setError("");
    setSuccess("");
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSuccess("");
    setSubmitting(true);

    const payload = {
      title,
      distanceKm: Number(distanceKm),
      durationMinutes: Number(durationMinutes),
      runDate,
      notes,
    };

    try {
      if (editingId) {
        const data = await runsApi.update(editingId, payload, token);
        onRunsChange(runs.map((r) => (r._id === editingId ? data.run : r)));
        setSuccess("Training run updated.");
      } else {
        const data = await runsApi.create(payload, token);
        onRunsChange([data.run, ...runs]);
        setSuccess("Training run logged.");
      }
      resetForm();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id) {
    setError("");
    setSuccess("");
    try {
      await runsApi.remove(id, token);
      onRunsChange(runs.filter((r) => r._id !== id));
      if (editingId === id) resetForm();
      setSuccess("Training run deleted.");
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div style={{ display: "grid", gap: "20px" }}>
      <section className="panel">
        <h2 className="panel-title">
          {editingId ? "Edit Training Run" : "Log a New Training Run"}
        </h2>

        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        <form onSubmit={handleSubmit} className="form-grid">
          <div className="field">
            <label htmlFor="run-title">Run Title</label>
            <input
              id="run-title"
              type="text"
              placeholder="e.g., Morning Tempo 10K"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          <div className="field">
            <label htmlFor="run-distance">Distance (km)</label>
            <input
              id="run-distance"
              type="number"
              step="0.01"
              min="0.05"
              placeholder="10.0"
              value={distanceKm}
              onChange={(e) => setDistanceKm(e.target.value)}
              required
            />
          </div>

          <div className="field">
            <label htmlFor="run-duration">Duration (minutes)</label>
            <input
              id="run-duration"
              type="number"
              step="0.1"
              min="0.1"
              placeholder="52.5"
              value={durationMinutes}
              onChange={(e) => setDurationMinutes(e.target.value)}
              required
            />
          </div>

          <div className="field">
            <label htmlFor="run-date">Run Date</label>
            <input
              id="run-date"
              type="date"
              value={runDate}
              onChange={(e) => setRunDate(e.target.value)}
              required
            />
          </div>

          <div className="field field-full">
            <label htmlFor="run-notes">Notes (optional)</label>
            <textarea
              id="run-notes"
              rows={2}
              placeholder="Weather, effort level, shoes, or splits..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          <div className="form-actions field-full">
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? "Saving..." : editingId ? "Save Changes" : "Add Run"}
            </button>
            {editingId && (
              <button type="button" className="btn btn-secondary" onClick={resetForm}>
                Cancel Edit
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="panel">
        <h2 className="panel-title">Training Log ({runs.length})</h2>

        {runs.length === 0 ? (
          <div className="empty-state">
            No runs logged yet. Add your first training session above to track distance and pace!
          </div>
        ) : (
          <div className="item-list">
            {runs.map((run) => (
              <article key={run._id} className="item-card">
                <div>
                  <h3 className="item-title">{run.title}</h3>
                  <div className="item-meta">
                    <span>{formatDateDisplay(run.runDate)}</span>
                    <span>
                      <strong>{Number(run.distanceKm).toFixed(2)} km</strong>
                    </span>
                    <span>{run.durationMinutes} min</span>
                    <span>
                      Pace: <strong>{formatPace(run.distanceKm, run.durationMinutes)}</strong>
                    </span>
                  </div>
                  {run.notes && <p className="item-notes">{run.notes}</p>}
                </div>

                <div className="item-actions">
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => startEdit(run)}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() => handleDelete(run._id)}
                  >
                    Delete
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}