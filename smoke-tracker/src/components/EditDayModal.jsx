import { useState, useEffect } from "react";
import { X, Save, Cigarette, Leaf } from "lucide-react";
import { format, parseISO } from "date-fns";

export default function EditDayModal({ day, onSave, onClose }) {
  const [cigs, setCigs] = useState(0);
  const [spliffs, setSpliffs] = useState(0);

  useEffect(() => {
    if (day) {
      setCigs(day.cigarettes || 0);
      setSpliffs(day.spliffs || 0);
    }
  }, [day]);

  if (!day) return null;

  const handleSave = () => {
    onSave(day.date, cigs, spliffs);
    onClose();
  };

  const dateLabel = (() => {
    try { return format(parseISO(day.date), "EEEE, MMM d"); }
    catch { return day.date; }
  })();

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Edit — {dateLabel}</h2>
          <button className="icon-btn" onClick={onClose}>
            <X size={18} />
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

        <button className="save-btn" onClick={handleSave}>
          <Save size={18} />
          Save
        </button>
      </div>
    </div>
  );
}
