import { useState } from "react";
import { authApi } from "../api";

export default function AuthView({ onAuthSuccess }) {
  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const data =
        mode === "register"
          ? await authApi.register({ name, email, password })
          : await authApi.login({ email, password });

      onAuthSuccess(data.token, data.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function switchMode(nextMode) {
    setMode(nextMode);
    setError("");
  }

  return (
    <section className="panel auth-card">
      <div className="auth-switch">
        <button
          type="button"
          className={`tab-btn ${mode === "login" ? "active" : ""}`}
          onClick={() => switchMode("login")}
        >
          Log In
        </button>
        <button
          type="button"
          className={`tab-btn ${mode === "register" ? "active" : ""}`}
          onClick={() => switchMode("register")}
        >
          Create Account
        </button>
      </div>

      <h2 className="panel-title">
        {mode === "register" ? "Create Your Runner Account" : "Welcome Back, Runner"}
      </h2>

      {error && <div className="alert alert-error">{error}</div>}

      <form onSubmit={handleSubmit} className="form-grid">
        {mode === "register" && (
          <div className="field field-full">
            <label htmlFor="auth-name">Full Name</label>
            <input
              id="auth-name"
              type="text"
              placeholder="e.g., Hazem Abouelela"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
        )}

        <div className="field field-full">
          <label htmlFor="auth-email">Email Address</label>
          <input
            id="auth-email"
            type="email"
            placeholder="runner@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        <div className="field field-full">
          <label htmlFor="auth-password">Password</label>
          <input
            id="auth-password"
            type="password"
            placeholder="Minimum 6 characters"
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>

        <div className="form-actions field-full">
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading
              ? "Please wait..."
              : mode === "register"
              ? "Register & Start Logging"
              : "Log In"}
          </button>
        </div>
      </form>
    </section>
  );
}