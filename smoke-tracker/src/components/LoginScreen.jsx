import { useState } from "react";
import { Flame, ArrowRight } from "lucide-react";

export default function LoginScreen({ onLogin }) {
  const [name, setName] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (name.trim()) onLogin(name);
  };

  return (
    <div className="login-screen">
      <div className="login-card">
        <div className="login-logo">
          <Flame size={36} />
        </div>
        <h1 className="login-title">Fade Out</h1>
        <p className="login-subtitle">
          Track your smoking, quit progressively.
        </p>

        <form onSubmit={handleSubmit} className="login-form">
          <input
            type="text"
            className="login-input"
            placeholder="Enter your name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoFocus
            maxLength={30}
          />
          <button
            type="submit"
            className="login-btn"
            disabled={!name.trim()}
          >
            Start tracking
            <ArrowRight size={18} />
          </button>
        </form>

        <p className="login-hint">
          Use the same name on another device to sync your data.
        </p>
      </div>
    </div>
  );
}
