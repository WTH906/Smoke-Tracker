import { useState } from "react";
import { useAuth } from "./hooks/useAuth";
import { useSmokingData } from "./hooks/useSmokingData";
import { useSettings } from "./hooks/useSettings";
import LoginScreen from "./components/LoginScreen";
import DayInput from "./components/DayInput";
import StatsCards from "./components/StatsCards";
import SmokingChart from "./components/SmokingChart";
import StreakBanner from "./components/StreakBanner";
import MoneySaved from "./components/MoneySaved";
import Timeline from "./components/Timeline";
import EditDayModal from "./components/EditDayModal";
import SettingsModal from "./components/SettingsModal";
import { Flame, RefreshCw, Settings, AlertTriangle, Download, LogOut } from "lucide-react";
import { format } from "date-fns";

export default function App() {
  const { username, login, logout } = useAuth();

  if (!username) {
    return <LoginScreen onLogin={login} />;
  }

  return <Dashboard username={username} onLogout={logout} />;
}

function Dashboard({ username, onLogout }) {
  const { settings, save: saveSettings } = useSettings(username);
  const {
    today, todayLog, stats, weekChart, monthChart,
    todayEvents, streak, money,
    loading, saving, error,
    upsertToday, upsertDay, logEvent, exportCSV, refresh,
  } = useSmokingData(username, settings);

  const [editDay, setEditDay] = useState(null);
  const [showSettings, setShowSettings] = useState(false);

  const handleBarClick = (bar) => {
    if (bar?.date) setEditDay(bar);
  };

  return (
    <div className="app">
      <header className="header">
        <div className="header-left">
          <Flame size={22} className="logo-icon" />
          <h1>Fade Out</h1>
        </div>
        <div className="header-right">
          <span className="header-user">{username}</span>
          <button className="icon-btn" onClick={() => setShowSettings(true)} aria-label="Settings">
            <Settings size={16} />
          </button>
          <button className="icon-btn" onClick={refresh} aria-label="Refresh">
            <RefreshCw size={16} className={loading ? "spin" : ""} />
          </button>
          <button className="icon-btn" onClick={onLogout} aria-label="Log out" title="Log out">
            <LogOut size={16} />
          </button>
        </div>
      </header>

      {error && (
        <div className="error-banner">
          <AlertTriangle size={18} />
          <div>
            <strong>Connection error</strong>
            <p>{error}</p>
          </div>
        </div>
      )}

      {loading ? (
        <div className="loader">
          <RefreshCw size={24} className="spin" />
          <span>Loading…</span>
        </div>
      ) : !error ? (
        <main className="main">
          <StreakBanner streak={streak} target={settings.daily_target} />

          <DayInput
            todayLog={todayLog}
            onSave={upsertToday}
            onLogEvent={logEvent}
            saving={saving}
          />

          <StatsCards stats={stats} />
          <MoneySaved money={money} currency={settings.currency} />
          <Timeline events={todayEvents} />

          <SmokingChart
            data={weekChart}
            title="This Week"
            labelKey="label"
            target={settings.daily_target}
            onBarClick={handleBarClick}
          />
          <SmokingChart
            data={monthChart}
            title="This Month"
            labelKey="shortLabel"
            target={settings.daily_target}
            onBarClick={handleBarClick}
          />

          <button className="export-btn" onClick={exportCSV}>
            <Download size={16} />
            Export CSV
          </button>
        </main>
      ) : null}

      {editDay && (
        <EditDayModal day={editDay} onSave={upsertDay} onClose={() => setEditDay(null)} />
      )}
      {showSettings && (
        <SettingsModal settings={settings} onSave={saveSettings} onClose={() => setShowSettings(false)} />
      )}
    </div>
  );
}
