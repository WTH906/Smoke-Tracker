import { useState, useEffect } from "react";
import { X, Save } from "lucide-react";

export default function SettingsModal({ settings, onSave, onClose }) {
  const [form, setForm] = useState(settings);

  useEffect(() => { setForm(settings); }, [settings]);

  const set = (key, raw) => {
    const val = key === "currency" ? raw : Number(raw);
    setForm((f) => ({ ...f, [key]: val }));
  };

  const handleSave = () => {
    onSave(form);
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal modal-settings" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Settings</h2>
          <button className="icon-btn" onClick={onClose}><X size={18} /></button>
        </div>

        <div className="settings-grid">
          <label className="settings-field">
            <span className="settings-label">Daily target (total)</span>
            <input
              type="number"
              min="0"
              value={form.daily_target}
              onChange={(e) => set("daily_target", e.target.value)}
            />
          </label>

          <label className="settings-field">
            <span className="settings-label">Baseline daily (before tracking)</span>
            <input
              type="number"
              min="0"
              value={form.baseline_daily}
              onChange={(e) => set("baseline_daily", e.target.value)}
            />
          </label>

          <label className="settings-field">
            <span className="settings-label">Price per cigarette ({form.currency})</span>
            <input
              type="number"
              min="0"
              step="0.01"
              value={form.price_per_cig}
              onChange={(e) => set("price_per_cig", e.target.value)}
            />
          </label>

          <label className="settings-field">
            <span className="settings-label">Price per spliff ({form.currency})</span>
            <input
              type="number"
              min="0"
              step="0.01"
              value={form.price_per_spliff}
              onChange={(e) => set("price_per_spliff", e.target.value)}
            />
          </label>

          <label className="settings-field">
            <span className="settings-label">Currency symbol</span>
            <input
              type="text"
              maxLength="3"
              value={form.currency}
              onChange={(e) => set("currency", e.target.value)}
            />
          </label>
        </div>

        <button className="save-btn" onClick={handleSave}>
          <Save size={18} />
          Save Settings
        </button>
      </div>
    </div>
  );
}
