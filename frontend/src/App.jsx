import { useEffect, useState } from "react";
import { goalsApi, runsApi } from "./api";
import AuthView from "./components/AuthView";
import GoalsView from "./components/GoalsView";
import RunsView from "./components/RunsView";
import "./styles.css";

const TOKEN_KEY = "pbgo_token";
const USER_KEY = "pbgo_user";

function formatAveragePace(totalKm, totalMinutes) {
  if (!totalKm || totalKm <= 0 || !totalMinutes || totalMinutes <= 0) {
    return "—";
  }
  const paceDecimal = totalMinutes / totalKm;
  const mins = Math.floor(paceDecimal);
  const secs = Math.round((paceDecimal - mins) * 60);
  const paddedSecs = secs === 60 ? "00" : String(secs).padStart(2, "0");
  const adjustedMins = secs === 60 ? mins + 1 : mins;
  return `${adjustedMins}:${paddedSecs} /km`;
}

export default function App() {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY) || "");
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem(USER_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [activeTab, setActiveTab] = useState("runs");
  const [runs, setRuns] = useState([]);
  const [goals, setGoals] = useState([]);
  const [loadingData, setLoadingData] = useState(false);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    if (!token) {
      setRuns([]);
      setGoals([]);
      return;
    }

    let cancelled = false;

    async function fetchDashboardData() {
      setLoadingData(true);
      setLoadError("");
      try {
        const [runsRes, goalsRes] = await Promise.all([
          runsApi.list(token),
          goalsApi.list(token),
        ]);
        if (!cancelled) {
          setRuns(runsRes.runs || []);
          setGoals(goalsRes.goals || []);
        }
      } catch (err) {
        if (!cancelled) {
          setLoadError(err.message);
        }
      } finally {
        if (!cancelled) {
          setLoadingData(false);
        }
      }
    }

    fetchDashboardData();

    return () => {
      cancelled = true;
    };
  }, [token]);

  function handleAuthSuccess(newToken, newUser) {
    localStorage.setItem(TOKEN_KEY, newToken);
    localStorage.setItem(USER_KEY, JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
  }

  function handleLogout() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setToken("");
    setUser(null);
    setRuns([]);
    setGoals([]);
    setActiveTab("runs");
  }

  const totalDistance = runs.reduce((sum, r) => sum + Number(r.distanceKm || 0), 0);
  const totalMinutes = runs.reduce((sum, r) => sum + Number(r.durationMinutes || 0), 0);
  const upcomingGoalsCount = goals.filter((g) => !g.completed).length;

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand-block">
          <h1 id="project-name">PB-go</h1>
          <p className="brand-tagline">Run Training & Race Log</p>
        </div>

        {token && user && (
          <div className="topbar-right">
            <span className="runner-badge">Runner: {user.name}</span>
            <button type="button" className="btn btn-secondary btn-sm" onClick={handleLogout}>
              Log Out
            </button>
          </div>
        )}
      </header>

      {!token ? (
        <AuthView onAuthSuccess={handleAuthSuccess} />
      ) : (
        <>
          <section className="stats-grid" aria-label="Training Summary">
            <div className="stat-card">
              <div className="stat-label">Total Runs</div>
              <div className="stat-value">{runs.length}</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Total Distance</div>
              <div className="stat-value">{totalDistance.toFixed(1)} km</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Average Pace</div>
              <div className="stat-value">{formatAveragePace(totalDistance, totalMinutes)}</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Upcoming Races</div>
              <div className="stat-value">{upcomingGoalsCount}</div>
            </div>
          </section>

          <nav className="nav-tabs" aria-label="Primary sections">
            <button
              type="button"
              className={`tab-btn ${activeTab === "runs" ? "active" : ""}`}
              onClick={() => setActiveTab("runs")}
            >
              Training Runs
            </button>
            <button
              type="button"
              className={`tab-btn ${activeTab === "goals" ? "active" : ""}`}
              onClick={() => setActiveTab("goals")}
            >
              Race Goals
            </button>
          </nav>

          {loadError && <div className="alert alert-error">{loadError}</div>}

          {loadingData ? (
            <div className="panel">
              <p className="empty-state">Loading your training log and race goals...</p>
            </div>
          ) : activeTab === "runs" ? (
            <RunsView token={token} runs={runs} onRunsChange={setRuns} />
          ) : (
            <GoalsView token={token} goals={goals} onGoalsChange={setGoals} />
          )}
        </>
      )}
    </div>
  );
}