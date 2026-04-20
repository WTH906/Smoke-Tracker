import { useState, useEffect, useCallback } from "react";
import { supabase, supabaseMissing } from "../lib/supabase";

const DEFAULTS = {
  daily_target: 10,
  price_per_cig: 0.5,
  price_per_spliff: 1.0,
  baseline_daily: 20,
  currency: "€",
};

export function useSettings(username) {
  const [settings, setSettings] = useState(DEFAULTS);
  const [loaded, setLoaded] = useState(false);

  const load = useCallback(async () => {
    if (supabaseMissing || !username) { setLoaded(true); return; }
    try {
      const { data, error } = await supabase
        .from("user_settings")
        .select("*")
        .eq("username", username)
        .maybeSingle();
      if (error) throw error;
      if (data) setSettings({ ...DEFAULTS, ...data });
    } catch (err) {
      console.warn("Settings not loaded:", err.message);
    } finally {
      setLoaded(true);
    }
  }, [username]);

  useEffect(() => { load(); }, [load]);

  const save = useCallback(async (updates) => {
    const next = { ...settings, ...updates, updated_at: new Date().toISOString() };
    setSettings(next);
    if (supabaseMissing || !username) return;
    try {
      const { error } = await supabase
        .from("user_settings")
        .upsert({ username, ...next }, { onConflict: "username" });
      if (error) throw error;
    } catch (err) {
      console.error("Failed to save settings:", err);
    }
  }, [settings, username]);

  return { settings, loaded, save };
}
