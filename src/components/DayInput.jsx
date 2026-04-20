import { useState, useEffect, useRef } from "react";
import { Cigarette, Leaf, Save, Loader2, Plus } from "lucide-react";

export default function DayInput({ todayLog, onSave, onLogEvent, saving }) {
  const [cigs, setCigs] = useState(0);
  const [spliffs, setSpliffs] = useState(0);
  const [quickFeedback, setQuickFeedback] = useState(null);
  const feedbackTimer = useRef(null);

  useEffect(() => {
    if (todayLog) {
      setCigs(todayLog.cigarettes);
      setSpliffs(todayLog.spliffs);
    }
  }, [todayLog]);

  const handleSave = () => onSave(cigs, spliffs);

  const quickAdd = (type) => {
    const newCigs = type === "cig" ? (todayLog?.cigarettes ?? cigs) + 1 : (todayLog?.cigarettes ?? cigs);
    const newSpliffs = type === "spliff" ? (todayLog?.spliffs ?? spliffs) + 1 : (todayLog?.spliffs ?? spliffs);
    setCigs(newCigs);
    setSpliffs(newSpliffs);
    onSave(newCigs, newSpliffs);
    onLogEvent(type === "cig" ? "cigarette" : "spliff");

    setQuickFeedback(type);
    clearTimeout(feedbackTimer.current);
    feedbackTimer.current = setTimeout(() => setQuickFeedback(null), 600);
  };

  const hasChanges =
    !todayLog ||
    todayLog.cigarettes !== cigs ||
    todayLog.spliffs !== spliffs;

  return (
    <div className="day-input">
      <h2 className="section-title">Today</h2>

      <div className="quick-row">
        <button
          className={`quick-btn quick-cig ${quickFeedback === "cig" ? "flash" : ""}`}
          onClick={() => quickAdd("cig")}
          disabled={saving}
        >
          <Plus size={20} strokeWidth={2.5} />
          <Cigarette size={18} />
          <span>Cigarette</span>
        </button>
        <button
          className={`quick-btn quick-spliff ${quickFeedback === "spliff" ? "flash" : ""}`}
          onClick={() => quickAdd("spliff")}
          disabled={saving}
        >
          <Plus size={20} strokeWidth={2.5} />
          <Leaf size={18} />
          <span>Spliff</span>
        </button>
      </div>

      <div className="input-row">
        <div className="input-group">
          <div className="input-label">
            <Cigarette size={16} />
            <span>Cigarettes</span>
          </div>
          <div className="stepper">
            <button className="stepper-btn" onClick={() => setCigs(Math.max(0, cigs - 1))}>−</button>
            <span className="stepper-value cig-color">{cigs}</span>
            <button className="stepper-btn" onClick={() => setCigs(cigs + 1)}>+</button>
          </div>
        </div>

        <div className="input-group">
          <div className="input-label">
            <Leaf size={16} />
            <span>Spliffs</span>
          </div>
          <div className="stepper">
            <button className="stepper-btn" onClick={() => setSpliffs(Math.max(0, spliffs - 1))}>−</button>
            <span className="stepper-value spliff-color">{spliffs}</span>
            <button className="stepper-btn" onClick={() => setSpliffs(spliffs + 1)}>+</button>
          </div>
        </div>
      </div>

      <button
        className={`save-btn ${!hasChanges ? "saved" : ""}`}
        onClick={handleSave}
        disabled={saving || !hasChanges}
      >
        {saving ? <Loader2 size={18} className="spin" /> : <Save size={18} />}
        {saving ? "Saving…" : hasChanges ? "Save" : "Saved"}
      </button>
    </div>
  );
}
