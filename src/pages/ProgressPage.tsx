import { useState, useEffect, useCallback } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { db } from '../database/db';
import type { Goal, Habit, HabitSchedule, SleepLog, TravelRecord } from '../types';
import { addDays } from '../utils/date';

interface ProgressPageProps {
  today: string;
}

export function ProgressPage({ today }: ProgressPageProps) {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [habits, setHabits] = useState<Habit[]>([]);
  const [schedules, setSchedules] = useState<HabitSchedule[]>([]);
  const [sleepLogs, setSleepLogs] = useState<SleepLog[]>([]);
  const [trips, setTrips] = useState<TravelRecord[]>([]);

  const loadData = useCallback(async () => {
    const [g, h, s, sl, tr] = await Promise.all([
      db.goals.filter((item) => !item.isArchived).toArray(),
      db.habits.where('status').equals('active').toArray(),
      db.habitSchedules.toArray(),
      db.sleepLogs.toArray(),
      db.travelRecords.toArray(),
    ]);
    setGoals(g);
    setHabits(h);
    setSchedules(s);
    setSleepLogs(sl);
    setTrips(tr);
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Last 12 weeks (84 days) activity grid for clean responsive display
  const heatmapDays = Array.from({ length: 84 }, (_, i) => addDays(today, i - 83));
  const getDayCompletionRatio = (date: string) => {
    if (habits.length === 0) return 0;
    const done = schedules.filter((s) => s.date === date && s.status === 'completed').length;
    return done / habits.length;
  };

  // Last 7 days bar chart
  const weeklyData = Array.from({ length: 7 }, (_, i) => {
    const d = addDays(today, i - 6);
    const done = schedules.filter((s) => s.date === d && s.status === 'completed').length;
    const pct = habits.length > 0 ? Math.round((done / habits.length) * 100) : 0;
    return { day: d.slice(5), pct };
  });

  const avgGoalProgress =
    goals.length > 0
      ? Math.round(goals.reduce((sum, g) => sum + g.progress, 0) / goals.length)
      : 0;
  const totalHabitCheckins = schedules.filter((s) => s.status === 'completed').length;
  const avgSleep =
    sleepLogs.length > 0
      ? Math.round((sleepLogs.reduce((sum, s) => sum + s.durationHours, 0) / sleepLogs.length) * 10) / 10
      : 0;
  const completedTrips = trips.filter((t) => t.status === 'completed').length;

  return (
    <div className="animate-fade-in space-y-6">
      <div>
        <h1 className="font-display text-3xl font-semibold tracking-tight text-[#252824]">
          Progress
        </h1>
        <p className="mt-1 text-sm text-[#858980]">
          Real analytics built from your actual daily check-ins and records.
        </p>
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="card-surface p-4">
          <div className="text-xs text-[#858980]">Avg Goal Progress</div>
          <div className="mt-1 text-2xl font-semibold text-[#244C3B]">{avgGoalProgress}%</div>
        </div>
        <div className="card-surface p-4">
          <div className="text-xs text-[#858980]">Habit Check-ins</div>
          <div className="mt-1 text-2xl font-semibold text-[#244C3B]">{totalHabitCheckins}</div>
        </div>
        <div className="card-surface p-4">
          <div className="text-xs text-[#858980]">Avg Sleep</div>
          <div className="mt-1 text-2xl font-semibold text-[#244C3B]">
            {avgSleep > 0 ? `${avgSleep}h` : '—'}
          </div>
        </div>
        <div className="card-surface p-4">
          <div className="text-xs text-[#858980]">Trips Completed</div>
          <div className="mt-1 text-2xl font-semibold text-[#244C3B]">
            {completedTrips}/{trips.length || 3}
          </div>
        </div>
      </div>

      {/* Consistency Heatmap */}
      <section className="card-surface p-5">
        <div className="mb-3 flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-[#252824]">Consistency Calendar</h2>
            <p className="text-xs text-[#858980]">Last 12 weeks of habit completion</p>
          </div>
        </div>
        <div className="grid grid-cols-12 gap-1.5 sm:grid-cols-14">
          {heatmapDays.map((d) => {
            const ratio = getDayCompletionRatio(d);
            const bg =
              ratio === 0
                ? 'bg-[#F0EFEA]'
                : ratio < 0.4
                ? 'bg-[#CFD9C9]'
                : ratio < 0.75
                ? 'bg-[#A7B7A0]'
                : 'bg-[#244C3B]';
            return (
              <div
                key={d}
                title={`${d}: ${Math.round(ratio * 100)}%`}
                className={`aspect-square rounded-sm ${bg} transition`}
              />
            );
          })}
        </div>
      </section>

      {/* Weekly Habit Completion Chart */}
      <section className="card-surface p-5">
        <h2 className="mb-3 text-base font-semibold text-[#252824]">Weekly Habit Consistency</h2>
        <div className="h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={weeklyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#EAEAE4" vertical={false} />
              <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#858980' }} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#858980' }} unit="%" />
              <Tooltip formatter={(val: number) => [`${val}%`, 'Completion']} />
              <Bar dataKey="pct" fill="#244C3B" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Goal Progress List */}
      <section className="card-surface p-5">
        <h2 className="mb-4 text-base font-semibold text-[#252824]">Goal Completion</h2>
        <div className="space-y-3">
          {goals.map((g) => (
            <div key={g.id}>
              <div className="mb-1 flex items-center justify-between text-sm">
                <span className="font-medium text-[#252824]">{g.title}</span>
                <span className="text-xs font-semibold text-[#244C3B]">{g.progress}%</span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-[#EAEAE4]">
                <div
                  className="h-full rounded-full bg-[#244C3B] transition-all"
                  style={{ width: `${g.progress}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
