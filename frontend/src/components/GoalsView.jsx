import { useState } from "react";
import { goalsApi } from "../api";

function formatDateDisplay(isoString) {
  if (!isoString) return "";
  return new Date(isoString).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function getCountdownLabel(isoString, completed) {
  if (completed) return "Completed";
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const raceDay = new Date(isoString);
  raceDay.setHours(0, 0, 0, 0);
  const diffDays = Math.round((raceDay - today) / (1000 * 60 * 60 * 24));
  if (diffDays === 0) return "Race Day!";
  if (diffDays > 0) return `${diffDays} day${diffDays === 1 ? "" : "s"} left`;
  return `${Math.abs(diffDays)} day${Math.abs(diffDays) === 1 ? "" : "s"} ago`;
}

export default function GoalsView({ token, goals, onGoalsChange }) {
  const [raceName, setRaceName] = useState("");
  const [raceDate, setRaceDate] = useState("");
  const [targetDistanceKm, setTargetDistanceKm] = useState("");
  const [goalTime, setGoalTime] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleCreate(e) {
    e.preventDefault();
    setError("");
    setSuccess("");
    setSubmitting(true);

    try {
      const data = await goalsApi.create(
        {
          raceName,
          raceDate,
          targetDistanceKm: Number(targetDistanceKm),
          goalTime,
        },
        token
      );
      onGoalsChange([...goals, data.goal]);
      setRaceName("");
      setRaceDate("");
      setTargetDistanceKm("");
      setGoalTime("");
      setSuccess("Race goal added.");
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleToggleComplete(goal) {
    setError("");
    setSuccess("");
    try {
      const data = await goalsApi.update(
        goal._id,
        { completed: !goal.completed },
        token
      );
      onGoalsChange(goals.map((g) => (g._id === goal._id ? data.goal : g)));
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(id) {
    setError("");
    setSuccess("");
    try {
      await goalsApi.remove(id, token);
      onGoalsChange(goals.filter((g) => g._id !== id));
      setSuccess("Race goal removed.");
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div style={{ display: "grid", gap: "20px" }}>
      <section className="panel">
        <h2 className="panel-title">Add a Race Goal</h2>

        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        <form onSubmit={handleCreate} className="form-grid">
          <div className="field">
            <label htmlFor="goal-name">Race Name</label>
            <input
              id="goal-name"
              type="text"
              placeholder="e.g., Berlin Half Marathon"
              value={raceName}
              onChange={(e) => setRaceName(e.target.value)}
              required
            />
          </div>

          <div className="field">
            <label htmlFor="goal-date">Race Date</label>
            <input
              id="goal-date"
              type="date"
              value={raceDate}
              onChange={(e) => setRaceDate(e.target.value)}
              required
            />
          </div>

          <div className="field">
            <label htmlFor="goal-distance">Target Distance (km)</label>
            <input
              id="goal-distance"
              type="number"
              step="0.01"
              min="0.1"
              placeholder="21.1"
              value={targetDistanceKm}
              onChange={(e) => setTargetDistanceKm(e.target.value)}
              required
            />
          </div>

          <div className="field">
            <label htmlFor="goal-time">Goal Finish Time</label>
            <input
              id="goal-time"
              type="text"
              placeholder="e.g., 1:55:00"
              value={goalTime}
              onChange={(e) => setGoalTime(e.target.value)}
              required
            />
          </div>

          <div className="form-actions field-full">
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? "Saving..." : "Add Race Goal"}
            </button>
          </div>
        </form>
      </section>

      <section className="panel">
        <h2 className="panel-title">Upcoming & Completed Races ({goals.length})</h2>

        {goals.length === 0 ? (
          <div className="empty-state">
            No race goals yet. Set your next target race above!
          </div>
        ) : (
          <div className="item-list">
            {goals.map((goal) => (
              <article
                key={goal._id}
                className={`item-card ${goal.completed ? "completed" : ""}`}
              >
                <div>
                  <h3 className="item-title">
                    {goal.completed ? "✓ " : ""}
                    {goal.raceName}
                  </h3>
                  <div className="item-meta">
                    <span>{formatDateDisplay(goal.raceDate)}</span>
                    <span>
                      <strong>{Number(goal.targetDistanceKm).toFixed(2)} km</strong>
                    </span>
                    <span>Target: {goal.goalTime}</span>
                    <span>
                      <strong>{getCountdownLabel(goal.raceDate, goal.completed)}</strong>
                    </span>
                  </div>
                </div>

                <div className="item-actions">
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => handleToggleComplete(goal)}
                  >
                    {goal.completed ? "Mark Upcoming" : "Mark Completed"}
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() => handleDelete(goal._id)}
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