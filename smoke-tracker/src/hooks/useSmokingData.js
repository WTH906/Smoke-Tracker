import { useState, useEffect, useCallback } from "react";
import { supabase, supabaseMissing } from "../lib/supabase";
import {
  format, subDays, startOfWeek, endOfWeek, startOfMonth, endOfMonth,
  subWeeks, subMonths, eachDayOfInterval,
} from "date-fns";

const toDateStr = (d) => format(d, "yyyy-MM-dd");

function fetchRange(username, from, to) {
  return supabase
    .from("smoking_logs")
    .select("*")
    .eq("username", username)
    .gte("date", toDateStr(from))
    .lte("date", toDateStr(to))
    .order("date", { ascending: true })
    .then(({ data, error }) => { if (error) throw error; return data || []; });
}

function sumLogs(logs) {
  return logs.reduce(
    (acc, l) => ({ cigarettes: acc.cigarettes + l.cigarettes, spliffs: acc.spliffs + l.spliffs, total: acc.total + l.cigarettes + l.spliffs }),
    { cigarettes: 0, spliffs: 0, total: 0 }
  );
}

function buildChartData(logs, days) {
  const map = new Map(logs.map((l) => [l.date, l]));
  return days.map((d) => {
    const key = toDateStr(d);
    const entry = map.get(key);
    return { date: key, label: format(d, "EEE d"), shortLabel: format(d, "dd"), cigarettes: entry?.cigarettes || 0, spliffs: entry?.spliffs || 0 };
  });
}

function calcStreak(allLogs, target) {
  if (!allLogs.length) return { underTarget: 0, decreasing: 0 };
  const sorted = [...allLogs].sort((a, b) => b.date.localeCompare(a.date));
  let underTarget = 0;
  for (const log of sorted) { if (log.cigarettes + log.spliffs <= target) underTarget++; else break; }
  let decreasing = 0;
  for (let i = 0; i < sorted.length - 1; i++) {
    if (sorted[i].cigarettes + sorted[i].spliffs <= sorted[i + 1].cigarettes + sorted[i + 1].spliffs) decreasing++; else break;
  }
  return { underTarget, decreasing };
}

function calcMoneySaved(allLogs, settings) {
  if (!allLogs.length) return { saved: 0, spent: 0, baselineSpent: 0, days: 0 };
  const days = allLogs.length;
  const totalCigs = allLogs.reduce((s, l) => s + l.cigarettes, 0);
  const totalSpliffs = allLogs.reduce((s, l) => s + l.spliffs, 0);
  const spent = totalCigs * settings.price_per_cig + totalSpliffs * settings.price_per_spliff;
  const baselineSpent = days * settings.baseline_daily * settings.price_per_cig;
  return { saved: Math.max(0, baselineSpent - spent), spent, baselineSpent, days };
}

export function useSmokingData(username, settings) {
  const [today, setToday] = useState(new Date());
  const [todayLog, setTodayLog] = useState(null);
  const [stats, setStats] = useState(null);
  const [weekChart, setWeekChart] = useState([]);
  const [monthChart, setMonthChart] = useState([]);
  const [todayEvents, setTodayEvents] = useState([]);
  const [streak, setStreak] = useState({ underTarget: 0, decreasing: 0 });
  const [money, setMoney] = useState({ saved: 0, spent: 0, baselineSpent: 0, days: 0 });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(
    supabaseMissing ? "Missing env vars. Copy .env.example → .env and add your Supabase URL + anon key, then restart the dev server." : null
  );

  const refresh = useCallback(async () => {
    if (supabaseMissing || !username) { setLoading(false); return; }
    setLoading(true);
    setError(null);
    try {
      const now = new Date();
      setToday(now);
      const todayStr = toDateStr(now);
      const yesterdayStr = toDateStr(subDays(now, 1));

      const { data: todayData } = await supabase.from("smoking_logs").select("*").eq("username", username).eq("date", todayStr).maybeSingle();
      setTodayLog(todayData);

      const { data: yesterdayData } = await supabase.from("smoking_logs").select("*").eq("username", username).eq("date", yesterdayStr).maybeSingle();

      // Today's events
      try {
        const { data: events } = await supabase.from("smoke_events").select("*").eq("username", username).eq("date", todayStr).order("smoked_at", { ascending: true });
        setTodayEvents(events || []);
      } catch { setTodayEvents([]); }

      // Weeks
      const weekStart = startOfWeek(now, { weekStartsOn: 1 });
      const weekEnd = endOfWeek(now, { weekStartsOn: 1 });
      const prevWeekStart = startOfWeek(subWeeks(now, 1), { weekStartsOn: 1 });
      const prevWeekEnd = endOfWeek(subWeeks(now, 1), { weekStartsOn: 1 });
      const [thisWeekLogs, prevWeekLogs] = await Promise.all([fetchRange(username, weekStart, weekEnd), fetchRange(username, prevWeekStart, prevWeekEnd)]);
      setWeekChart(buildChartData(thisWeekLogs, eachDayOfInterval({ start: weekStart, end: weekEnd })));

      // Months
      const monthStart = startOfMonth(now);
      const monthEnd = endOfMonth(now);
      const prevMonthStart = startOfMonth(subMonths(now, 1));
      const prevMonthEnd = endOfMonth(subMonths(now, 1));
      const [thisMonthLogs, prevMonthLogs] = await Promise.all([fetchRange(username, monthStart, monthEnd), fetchRange(username, prevMonthStart, prevMonthEnd)]);
      setMonthChart(buildChartData(thisMonthLogs, eachDayOfInterval({ start: monthStart, end: monthEnd })));

      // Stats
      const toSums = (d) => d ? { cigarettes: d.cigarettes, spliffs: d.spliffs, total: d.cigarettes + d.spliffs } : { cigarettes: 0, spliffs: 0, total: 0 };
      setStats({
        daily: { current: toSums(todayData), previous: toSums(yesterdayData) },
        weekly: { current: sumLogs(thisWeekLogs), previous: sumLogs(prevWeekLogs) },
        monthly: { current: sumLogs(thisMonthLogs), previous: sumLogs(prevMonthLogs) },
      });

      // Streak + money
      const { data: allLogs } = await supabase.from("smoking_logs").select("*").eq("username", username).order("date", { ascending: false });
      if (allLogs) {
        setStreak(calcStreak(allLogs, settings?.daily_target ?? 10));
        setMoney(calcMoneySaved(allLogs, settings ?? { price_per_cig: 0.5, price_per_spliff: 1, baseline_daily: 20 }));
      }
    } catch (err) {
      console.error("Failed to load data:", err);
      setError("Could not connect to Supabase. Check your .env credentials and that the migrations have been run.");
    } finally {
      setLoading(false);
    }
  }, [username, settings]);

  useEffect(() => { refresh(); }, [refresh]);

  const upsertDay = useCallback(async (date, cigarettes, spliffs) => {
    if (!username) return;
    setSaving(true);
    try {
      const { error } = await supabase.from("smoking_logs").upsert(
        { username, date, cigarettes, spliffs },
        { onConflict: "username,date" }
      );
      if (error) throw error;
      await refresh();
    } catch (err) {
      console.error("Failed to save:", err);
      setError("Failed to save — check console for details.");
    } finally {
      setSaving(false);
    }
  }, [username, refresh]);

  const upsertToday = useCallback(
    (cigarettes, spliffs) => upsertDay(toDateStr(new Date()), cigarettes, spliffs),
    [upsertDay]
  );

  const logEvent = useCallback(async (type) => {
    if (supabaseMissing || !username) return;
    try {
      await supabase.from("smoke_events").insert({
        username, type, date: toDateStr(new Date()), smoked_at: new Date().toISOString(),
      });
    } catch (err) {
      console.warn("Event logging failed:", err.message);
    }
  }, [username]);

  const exportCSV = useCallback(async () => {
    if (supabaseMissing || !username) return;
    const { data } = await supabase.from("smoking_logs").select("*").eq("username", username).order("date", { ascending: true });
    if (!data?.length) return;
    const header = "date,cigarettes,spliffs,total\n";
    const rows = data.map((r) => `${r.date},${r.cigarettes},${r.spliffs},${r.cigarettes + r.spliffs}`).join("\n");
    const blob = new Blob([header + rows], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = `fadeout-${username}-${toDateStr(new Date())}.csv`; a.click();
    URL.revokeObjectURL(url);
  }, [username]);

  return {
    today, todayLog, stats, weekChart, monthChart,
    todayEvents, streak, money,
    loading, saving, error,
    upsertToday, upsertDay, logEvent, exportCSV, refresh,
  };
}
