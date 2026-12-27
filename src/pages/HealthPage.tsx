import { useState, useEffect, useCallback } from 'react';
import {
  ArrowLeft,
  Plus,
  Droplets,
  Moon,
  Scale,
  Smile,
  Sparkles,
  Check,
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { db } from '../database/db';
import type { DailyLog, HealthMetric, NutritionLog, SleepLog, UserProfile } from '../types';
import { calculateBMI, calculateSleepDuration, generateId, nowIso } from '../utils/date';

interface HealthPageProps {
  today: string;
  profile: UserProfile | null;
  onBack: () => void;
  onNotify: (text: string, type?: 'success' | 'error') => void;
}

type HealthTab = 'nutrition' | 'body' | 'care' | 'sleep';

export function HealthPage({ today, profile, onBack, onNotify }: HealthPageProps) {
  const [tab, setTab] = useState<HealthTab>('nutrition');
  const [dailyLog, setDailyLog] = useState<DailyLog | null>(null);
  const [meals, setMeals] = useState<NutritionLog[]>([]);
  const [metrics, setMetrics] = useState<HealthMetric[]>([]);
  const [sleepLogs, setSleepLogs] = useState<SleepLog[]>([]);

  // Nutrition form
  const [mealType, setMealType] = useState<NutritionLog['mealType']>('breakfast');
  const [mealDesc, setMealDesc] = useState('');
  const [mealProtein, setMealProtein] = useState('');

  // Body form
  const [weightInput, setWeightInput] = useState('');
  const [waistInput, setWaistInput] = useState('');

  // Care form
  const [careNote, setCareNote] = useState('');
  const [careType, setCareType] = useState<'hair_note' | 'skin_note' | 'dental_appointment'>('hair_note');

  // Sleep form
  const [bedtime, setBedtime] = useState('22:30');
  const [wakeTime, setWakeTime] = useState('05:00');
  const [sleepQuality, setSleepQuality] = useState(4);

  const loadData = useCallback(async () => {
    const [log, m, met, sl] = await Promise.all([
      db.dailyLogs.where('date').equals(today).first(),
      db.nutritionLogs.where('date').equals(today).toArray(),
      db.healthMetrics.orderBy('date').toArray(),
      db.sleepLogs.orderBy('date').toArray(),
    ]);
    setDailyLog(log ?? null);
    setMeals(m);
    setMetrics(met);
    setSleepLogs(sl);
  }, [today]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const ensureDailyLog = async (): Promise<DailyLog> => {
    const existing = await db.dailyLogs.where('date').equals(today).first();
    if (existing) return existing;
    const ts = nowIso();
    const created: DailyLog = {
      id: `log_${today}`,
      date: today,
      completedRoutineIds: [],
      dentalBrushedMorning: false,
      dentalBrushedNight: false,
      dentalFlossed: false,
      waterLitres: 0,
      proteinGrams: 0,
      hairCareDone: false,
      skinCareDone: false,
      reflection: '',
      createdAt: ts,
      updatedAt: ts,
    };
    await db.dailyLogs.put(created);
    return created;
  };

  const adjustWater = async (delta: number) => {
    const log = await ensureDailyLog();
    const next = Math.max(0, Math.round(((log.waterLitres || 0) + delta) * 10) / 10);
    await db.dailyLogs.update(log.id, { waterLitres: next, updatedAt: nowIso() });
    await loadData();
  };

  const addMeal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mealDesc.trim()) return;
    const ts = nowIso();
    const protein = Number(mealProtein) || 0;
    await db.nutritionLogs.put({
      id: generateId('meal'),
      date: today,
      mealType,
      description: mealDesc.trim(),
      proteinGrams: protein || undefined,
      createdAt: ts,
      updatedAt: ts,
    });
    if (protein > 0) {
      const log = await ensureDailyLog();
      await db.dailyLogs.update(log.id, {
        proteinGrams: (log.proteinGrams || 0) + protein,
        updatedAt: ts,
      });
    }
    setMealDesc('');
    setMealProtein('');
    onNotify('Meal logged');
    await loadData();
  };

  const saveBodyMetric = async (e: React.FormEvent) => {
    e.preventDefault();
    const ts = nowIso();
    if (weightInput) {
      await db.healthMetrics.put({
        id: generateId('hm'),
        date: today,
        type: 'weight',
        value: Number(weightInput),
        unit: 'kg',
        createdAt: ts,
        updatedAt: ts,
      });
      setWeightInput('');
    }
    if (waistInput) {
      await db.healthMetrics.put({
        id: generateId('hm'),
        date: today,
        type: 'waist',
        value: Number(waistInput),
        unit: 'cm',
        createdAt: ts,
        updatedAt: ts,
      });
      setWaistInput('');
    }
    onNotify('Body metrics saved');
    await loadData();
  };

  const toggleCareCheck = async (field: 'dentalBrushedMorning' | 'dentalBrushedNight' | 'dentalFlossed' | 'hairCareDone' | 'skinCareDone') => {
    const log = await ensureDailyLog();
    const updated: Partial<DailyLog> = {
      [field]: !log[field],
      updatedAt: nowIso(),
    };
    await db.dailyLogs.update(log.id, updated);
    await loadData();
  };

  const addCareNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!careNote.trim()) return;
    const ts = nowIso();
    await db.healthMetrics.put({
      id: generateId('hm'),
      date: today,
      type: careType,
      notes: careNote.trim(),
      createdAt: ts,
      updatedAt: ts,
    });
    setCareNote('');
    onNotify('Observation recorded');
    await loadData();
  };

  const saveSleep = async (e: React.FormEvent) => {
    e.preventDefault();
    const ts = nowIso();
    const duration = calculateSleepDuration(bedtime, wakeTime);
    const existing = await db.sleepLogs.where('date').equals(today).first();
    await db.sleepLogs.put({
      id: existing?.id ?? `sleep_${today}`,
      date: today,
      bedtime,
      wakeTime,
      durationHours: duration,
      quality: sleepQuality,
      createdAt: existing?.createdAt ?? ts,
      updatedAt: ts,
    });
    onNotify(`Sleep logged (${duration} hrs)`);
    await loadData();
  };

  const weightHistory = metrics
    .filter((m) => m.type === 'weight' && m.value)
    .map((m) => ({ date: m.date.slice(5), weight: m.value }));
  const latestWeight = weightHistory[weightHistory.length - 1]?.weight;
  const bmi = calculateBMI(latestWeight, profile?.heightCm);

  const sleepChartData = sleepLogs.slice(-14).map((s) => ({
    date: s.date.slice(5),
    hours: s.durationHours,
  }));

  return (
    <div className="animate-fade-in space-y-6">
      <div className="flex items-center gap-3">
        <button
          onClick={onBack}
          className="rounded-xl border border-[#EAEAE4] bg-white p-2 text-[#252824] hover:bg-[#F8F7F3]"
          aria-label="Back to Today"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>
        <div>
          <h1 className="font-display text-2xl font-semibold text-[#252824] sm:text-3xl">
            Health Tracker
          </h1>
          <p className="text-xs text-[#858980]">
            Informational personal tracking for nutrition, body, care, and sleep.
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {[
          { id: 'nutrition' as const, label: 'Nutrition', icon: Droplets },
          { id: 'body' as const, label: 'Body & BMI', icon: Scale },
          { id: 'care' as const, label: 'Hair, Skin & Dental', icon: Sparkles },
          { id: 'sleep' as const, label: 'Sleep', icon: Moon },
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-xs font-medium transition ${
              tab === id
                ? 'bg-[#244C3B] text-white'
                : 'border border-[#EAEAE4] bg-white text-[#858980] hover:text-[#252824]'
            }`}
          >
            <Icon className="h-3.5 w-3.5" /> {label}
          </button>
        ))}
      </div>

      {tab === 'nutrition' && (
        <div className="grid gap-5 lg:grid-cols-2">
          <div className="card-surface p-5">
            <h3 className="text-base font-semibold text-[#252824]">Hydration & Protein</h3>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-[#F8F7F3] p-4">
                <div className="text-xs text-[#858980]">Water Intake</div>
                <div className="mt-1 text-2xl font-semibold text-[#244C3B]">
                  {(dailyLog?.waterLitres ?? 0).toFixed(1)} L
                </div>
                <div className="mt-3 flex gap-2">
                  <button
                    onClick={() => adjustWater(-0.25)}
                    className="rounded-lg border border-[#EAEAE4] bg-white px-2.5 py-1 text-xs font-semibold"
                  >
                    -0.25
                  </button>
                  <button
                    onClick={() => adjustWater(0.25)}
                    className="rounded-lg bg-[#244C3B] px-2.5 py-1 text-xs font-semibold text-white"
                  >
                    +0.25L
                  </button>
                </div>
              </div>
              <div className="rounded-xl bg-[#F8F7F3] p-4">
                <div className="text-xs text-[#858980]">Protein Today</div>
                <div className="mt-1 text-2xl font-semibold text-[#244C3B]">
                  {dailyLog?.proteinGrams ?? 0} g
                </div>
                <div className="mt-3 text-[11px] text-[#858980]">
                  Auto-summed from logged meals
                </div>
              </div>
            </div>

            <form onSubmit={addMeal} className="mt-5 space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={mealType}
                  onChange={(e) => setMealType(e.target.value as NutritionLog['mealType'])}
                  className="rounded-xl border border-[#EAEAE4] bg-[#F8F7F3] px-3 py-2 text-sm"
                >
                  <option value="breakfast">Breakfast</option>
                  <option value="lunch">Lunch</option>
                  <option value="dinner">Dinner</option>
                  <option value="snack">Snack</option>
                </select>
                <input
                  type="number"
                  min={0}
                  value={mealProtein}
                  onChange={(e) => setMealProtein(e.target.value)}
                  placeholder="Protein (g)"
                  className="rounded-xl border border-[#EAEAE4] bg-[#F8F7F3] px-3 py-2 text-sm"
                />
              </div>
              <div className="flex gap-2">
                <input
                  required
                  value={mealDesc}
                  onChange={(e) => setMealDesc(e.target.value)}
                  placeholder="What did you eat?"
                  className="flex-1 rounded-xl border border-[#EAEAE4] bg-[#F8F7F3] px-3 py-2 text-sm"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-[#244C3B] px-3.5 py-2 text-sm font-medium text-white"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </form>
          </div>

          <div className="card-surface p-5">
            <h3 className="text-base font-semibold text-[#252824]">Today's Meals</h3>
            <div className="mt-3 space-y-2">
              {meals.length === 0 ? (
                <p className="rounded-xl bg-[#F8F7F3] p-4 text-center text-sm text-[#858980]">
                  No meals logged today yet.
                </p>
              ) : (
                meals.map((m) => (
                  <div
                    key={m.id}
                    className="flex items-center justify-between rounded-xl border border-[#EAEAE4] px-3.5 py-2.5"
                  >
                    <div>
                      <div className="text-[11px] font-semibold uppercase text-[#244C3B]">
                        {m.mealType}
                      </div>
                      <div className="text-sm text-[#252824]">{m.description}</div>
                    </div>
                    {m.proteinGrams && (
                      <span className="rounded-full bg-[#E6ECE3] px-2.5 py-0.5 text-xs font-medium text-[#244C3B]">
                        {m.proteinGrams}g P
                      </span>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {tab === 'body' && (
        <div className="grid gap-5 lg:grid-cols-2">
          <div className="card-surface p-5">
            <h3 className="text-base font-semibold text-[#252824]">Record Measurements</h3>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-[#F8F7F3] p-3.5">
                <div className="text-xs text-[#858980]">Latest Weight</div>
                <div className="mt-0.5 text-xl font-semibold text-[#252824]">
                  {latestWeight ? `${latestWeight} kg` : '—'}
                </div>
              </div>
              <div className="rounded-xl bg-[#F8F7F3] p-3.5">
                <div className="text-xs text-[#858980]">Calculated BMI</div>
                <div className="mt-0.5 text-xl font-semibold text-[#244C3B]">
                  {bmi ?? '—'}
                </div>
              </div>
            </div>
            <form onSubmit={saveBodyMetric} className="mt-4 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="number"
                  step="0.1"
                  value={weightInput}
                  onChange={(e) => setWeightInput(e.target.value)}
                  placeholder="Weight (kg)"
                  className="rounded-xl border border-[#EAEAE4] bg-[#F8F7F3] px-3 py-2.5 text-sm"
                />
                <input
                  type="number"
                  step="0.1"
                  value={waistInput}
                  onChange={(e) => setWaistInput(e.target.value)}
                  placeholder="Waist (cm)"
                  className="rounded-xl border border-[#EAEAE4] bg-[#F8F7F3] px-3 py-2.5 text-sm"
                />
              </div>
              <button
                type="submit"
                className="w-full rounded-xl bg-[#244C3B] py-2.5 text-sm font-medium text-white hover:bg-[#2E614B]"
              >
                Save Measurements
              </button>
            </form>
          </div>

          <div className="card-surface p-5">
            <h3 className="mb-3 text-base font-semibold text-[#252824]">Weight Trend</h3>
            {weightHistory.length < 1 ? (
              <p className="rounded-xl bg-[#F8F7F3] p-6 text-center text-sm text-[#858980]">
                Log your weight to see progression charts here.
              </p>
            ) : (
              <div className="h-52 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={weightHistory}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#EAEAE4" />
                    <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#858980' }} />
                    <YAxis domain={['auto', 'auto']} tick={{ fontSize: 11, fill: '#858980' }} />
                    <Tooltip />
                    <Line type="monotone" dataKey="weight" stroke="#244C3B" strokeWidth={2.5} dot={{ r: 4, fill: '#244C3B' }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'care' && (
        <div className="grid gap-5 lg:grid-cols-2">
          <div className="card-surface p-5">
            <h3 className="mb-3 flex items-center gap-2 text-base font-semibold text-[#252824]">
              <Smile className="h-4 w-4 text-[#244C3B]" /> Daily Care Checklist
            </h3>
            <div className="space-y-2">
              {[
                { key: 'dentalBrushedMorning' as const, label: 'Brushed teeth (Morning)' },
                { key: 'dentalBrushedNight' as const, label: 'Brushed teeth (Night)' },
                { key: 'dentalFlossed' as const, label: 'Flossed teeth' },
                { key: 'hairCareDone' as const, label: 'Hair care routine' },
                { key: 'skinCareDone' as const, label: 'Skin care routine' },
              ].map((item) => {
                const done = dailyLog?.[item.key] ?? false;
                return (
                  <button
                    key={item.key}
                    onClick={() => toggleCareCheck(item.key)}
                    className={`flex w-full items-center gap-3 rounded-xl border px-3.5 py-2.5 text-left transition ${
                      done ? 'border-[#A7B7A0] bg-[#E6ECE3]/50' : 'border-[#EAEAE4] bg-white'
                    }`}
                  >
                    <span
                      className={`flex h-4 w-4 items-center justify-center rounded-full border ${
                        done ? 'border-[#244C3B] bg-[#244C3B] text-white' : 'border-[#858980]/50'
                      }`}
                    >
                      {done && <Check className="h-2.5 w-2.5 stroke-[3]" />}
                    </span>
                    <span className={`text-sm ${done ? 'text-[#244C3B] line-through' : 'text-[#252824]'}`}>
                      {item.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="card-surface p-5">
            <h3 className="mb-3 text-base font-semibold text-[#252824]">Log Care Observations</h3>
            <form onSubmit={addCareNote} className="space-y-3">
              <select
                value={careType}
                onChange={(e) => setCareType(e.target.value as typeof careType)}
                className="w-full rounded-xl border border-[#EAEAE4] bg-[#F8F7F3] px-3 py-2 text-sm"
              >
                <option value="hair_note">Hair Care Note</option>
                <option value="skin_note">Skin Care Note</option>
                <option value="dental_appointment">Dental Appointment / Note</option>
              </select>
              <textarea
                rows={2}
                required
                value={careNote}
                onChange={(e) => setCareNote(e.target.value)}
                placeholder="Product notes, observations, or appointment details..."
                className="w-full resize-none rounded-xl border border-[#EAEAE4] bg-[#F8F7F3] px-3 py-2 text-sm"
              />
              <button
                type="submit"
                className="rounded-xl bg-[#244C3B] px-4 py-2 text-sm font-medium text-white"
              >
                Save Note
              </button>
            </form>
            <div className="mt-4 space-y-2">
              {metrics
                .filter((m) => ['hair_note', 'skin_note', 'dental_appointment'].includes(m.type))
                .slice(-5)
                .reverse()
                .map((m) => (
                  <div key={m.id} className="rounded-xl bg-[#F8F7F3] p-3 text-xs">
                    <div className="font-semibold text-[#244C3B]">
                      {m.date} · {m.type.replace('_', ' ')}
                    </div>
                    <div className="mt-0.5 text-[#252824]">{m.notes}</div>
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'sleep' && (
        <div className="grid gap-5 lg:grid-cols-2">
          <div className="card-surface p-5">
            <h3 className="mb-3 text-base font-semibold text-[#252824]">Log Today's Sleep</h3>
            <form onSubmit={saveSleep} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#252824]">Bedtime</label>
                  <input
                    type="time"
                    value={bedtime}
                    onChange={(e) => setBedtime(e.target.value)}
                    className="w-full rounded-xl border border-[#EAEAE4] bg-[#F8F7F3] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#252824]">Wake-up</label>
                  <input
                    type="time"
                    value={wakeTime}
                    onChange={(e) => setWakeTime(e.target.value)}
                    className="w-full rounded-xl border border-[#EAEAE4] bg-[#F8F7F3] px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 flex justify-between text-xs font-medium text-[#252824]">
                  <span>Sleep Quality</span>
                  <span className="text-[#244C3B]">{sleepQuality}/5</span>
                </label>
                <input
                  type="range"
                  min={1}
                  max={5}
                  value={sleepQuality}
                  onChange={(e) => setSleepQuality(Number(e.target.value))}
                  className="w-full accent-[#244C3B]"
                />
              </div>
              <div className="rounded-xl bg-[#F8F7F3] p-3 text-center text-sm text-[#244C3B]">
                Estimated duration: <strong>{calculateSleepDuration(bedtime, wakeTime)} hrs</strong>
              </div>
              <button
                type="submit"
                className="w-full rounded-xl bg-[#244C3B] py-2.5 text-sm font-medium text-white"
              >
                Save Sleep Log
              </button>
            </form>
          </div>

          <div className="card-surface p-5">
            <h3 className="mb-3 text-base font-semibold text-[#252824]">Sleep Duration Trend</h3>
            {sleepChartData.length < 1 ? (
              <p className="rounded-xl bg-[#F8F7F3] p-6 text-center text-sm text-[#858980]">
                Log sleep to view your duration trend.
              </p>
            ) : (
              <div className="h-52 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={sleepChartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#EAEAE4" />
                    <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#858980' }} />
                    <YAxis domain={[0, 12]} tick={{ fontSize: 11, fill: '#858980' }} />
                    <Tooltip />
                    <Line type="monotone" dataKey="hours" stroke="#244C3B" strokeWidth={2.5} dot={{ r: 4, fill: '#244C3B' }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
