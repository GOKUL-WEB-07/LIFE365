import { useState, useEffect, useCallback } from 'react';
import {
  ArrowLeft,
  Plus,
  Check,
  Archive,
  Edit3,
  Flame,
  Coffee,
  Trash2,
} from 'lucide-react';
import { db } from '../database/db';
import type { Habit, HabitSchedule, LifeArea, Goal, HabitFrequency } from '../types';
import { addDays, generateId, nowIso } from '../utils/date';
import { Modal } from '../components/Modal';
import { ConfirmDialog } from '../components/ConfirmDialog';

interface HabitsPageProps {
  today: string;
  onBack: () => void;
  onNotify: (text: string, type?: 'success' | 'error') => void;
}

const WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

export function HabitsPage({ today, onBack, onNotify }: HabitsPageProps) {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [schedules, setSchedules] = useState<HabitSchedule[]>([]);
  const [areas, setAreas] = useState<LifeArea[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [showArchived, setShowArchived] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Habit | null>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [areaId, setAreaId] = useState('area_routine');
  const [goalId, setGoalId] = useState('');
  const [frequency, setFrequency] = useState<HabitFrequency>('daily');
  const [daysOfWeek, setDaysOfWeek] = useState<number[]>([0, 1, 2, 3, 4, 5, 6]);
  const [targetLabel, setTargetLabel] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<Habit | null>(null);

  const loadData = useCallback(async () => {
    const [h, s, a, g] = await Promise.all([
      db.habits.toArray(),
      db.habitSchedules.toArray(),
      db.lifeAreas.orderBy('order').toArray(),
      db.goals.filter((item) => !item.isArchived).toArray(),
    ]);
    setHabits(h);
    setSchedules(s);
    setAreas(a);
    setGoals(g);
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const last7Days = Array.from({ length: 7 }, (_, i) => addDays(today, i - 6));

  const getStreak = (habitId: string): number => {
    let streak = 0;
    for (let i = 0; i < 60; i++) {
      const d = addDays(today, -i);
      const rec = schedules.find((s) => s.habitId === habitId && s.date === d);
      if (rec?.status === 'completed' || rec?.status === 'rest') {
        if (rec.status === 'completed') streak++;
      } else {
        if (i === 0) continue; // Allow today not yet done
        break;
      }
    }
    return streak;
  };

  const getCompletionRate = (habitId: string): number => {
    const recent = Array.from({ length: 14 }, (_, i) => addDays(today, -i));
    const records = recent
      .map((d) => schedules.find((s) => s.habitId === habitId && s.date === d))
      .filter(Boolean);
    const completed = records.filter((r) => r?.status === 'completed').length;
    const rest = records.filter((r) => r?.status === 'rest').length;
    const denom = Math.max(1, 14 - rest);
    return Math.round((completed / denom) * 100);
  };

  const toggleDayStatus = async (habitId: string, date: string, mode: 'completed' | 'rest') => {
    const existing = schedules.find((s) => s.habitId === habitId && s.date === date);
    const ts = nowIso();
    if (existing && existing.status === mode) {
      await db.habitSchedules.delete(existing.id);
    } else {
      await db.habitSchedules.put({
        id: existing?.id ?? `hs_${habitId}_${date}`,
        habitId,
        date,
        status: mode,
        createdAt: existing?.createdAt ?? ts,
        updatedAt: ts,
      });
    }
    await loadData();
  };

  const openCreate = () => {
    setEditing(null);
    setName('');
    setDescription('');
    setAreaId(areas[0]?.id ?? 'area_routine');
    setGoalId('');
    setFrequency('daily');
    setDaysOfWeek([0, 1, 2, 3, 4, 5, 6]);
    setTargetLabel('');
    setModalOpen(true);
  };

  const openEdit = (h: Habit) => {
    setEditing(h);
    setName(h.name);
    setDescription(h.description);
    setAreaId(h.areaId);
    setGoalId(h.goalId ?? '');
    setFrequency(h.frequency);
    setDaysOfWeek(h.daysOfWeek);
    setTargetLabel(h.targetLabel ?? '');
    setModalOpen(true);
  };

  const saveHabit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const ts = nowIso();
    if (editing) {
      await db.habits.update(editing.id, {
        name: name.trim(),
        description: description.trim(),
        areaId,
        goalId: goalId || undefined,
        frequency,
        daysOfWeek,
        targetLabel: targetLabel.trim() || undefined,
        updatedAt: ts,
      });
      onNotify('Habit updated (history preserved)');
    } else {
      await db.habits.put({
        id: generateId('hab'),
        name: name.trim(),
        description: description.trim(),
        areaId,
        goalId: goalId || undefined,
        frequency,
        daysOfWeek,
        startDate: today,
        targetLabel: targetLabel.trim() || undefined,
        status: 'active',
        createdAt: ts,
        updatedAt: ts,
      });
      onNotify('Habit created');
    }
    setModalOpen(false);
    await loadData();
  };

  const toggleArchive = async (h: Habit) => {
    await db.habits.update(h.id, {
      status: h.status === 'active' ? 'archived' : 'active',
      updatedAt: nowIso(),
    });
    onNotify(h.status === 'active' ? 'Habit archived (history kept)' : 'Habit restored');
    await loadData();
  };

  const confirmDeleteHabit = async () => {
    if (!deleteTarget) return;
    await db.transaction('rw', [db.habits, db.habitSchedules], async () => {
      await db.habitSchedules.where('habitId').equals(deleteTarget.id).delete();
      await db.habits.delete(deleteTarget.id);
    });
    setDeleteTarget(null);
    onNotify('Habit removed');
    await loadData();
  };

  const visibleHabits = habits.filter((h) =>
    showArchived ? h.status === 'archived' : h.status === 'active'
  );

  return (
    <div className="animate-fade-in space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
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
              Habit Tracker
            </h1>
            <p className="text-xs text-[#858980]">
              Consistent action beats perfection. History is never erased.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowArchived((s) => !s)}
            className="rounded-xl border border-[#EAEAE4] bg-white px-3 py-2 text-xs font-medium text-[#252824]"
          >
            {showArchived ? 'Active' : 'Archived'}
          </button>
          <button
            onClick={openCreate}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#244C3B] px-3.5 py-2 text-sm font-medium text-white hover:bg-[#2E614B]"
          >
            <Plus className="h-4 w-4" /> New Habit
          </button>
        </div>
      </div>

      <div className="space-y-3">
        {visibleHabits.length === 0 ? (
          <div className="card-surface p-8 text-center text-sm text-[#858980]">
            No {showArchived ? 'archived' : 'active'} habits yet.
          </div>
        ) : (
          visibleHabits.map((h) => {
            const streak = getStreak(h.id);
            const rate = getCompletionRate(h.id);
            return (
              <div key={h.id} className="card-surface p-4 sm:p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="text-base font-semibold text-[#252824]">{h.name}</h3>
                    {h.description && (
                      <p className="mt-0.5 text-xs text-[#858980]">{h.description}</p>
                    )}
                    <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] font-medium">
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#E6ECE3] px-2.5 py-0.5 text-[#244C3B]">
                        <Flame className="h-3 w-3" /> {streak}d streak
                      </span>
                      <span className="rounded-full bg-[#F8F7F3] px-2.5 py-0.5 text-[#858980]">
                        {rate}% (14d)
                      </span>
                      {h.targetLabel && (
                        <span className="rounded-full bg-[#F8F7F3] px-2.5 py-0.5 text-[#858980]">
                          {h.targetLabel}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => toggleDayStatus(h.id, today, 'rest')}
                      title="Mark today as rest day"
                      className="rounded-lg border border-[#EAEAE4] p-1.5 text-[#858980] hover:bg-[#F8F7F3] hover:text-[#244C3B]"
                    >
                      <Coffee className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => openEdit(h)}
                      className="rounded-lg p-1.5 text-[#858980] hover:bg-[#F8F7F3] hover:text-[#252824]"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => toggleArchive(h)}
                      title={h.status === 'active' ? 'Archive habit' : 'Restore habit'}
                      className="rounded-lg p-1.5 text-[#858980] hover:bg-[#F8F7F3] hover:text-[#252824]"
                    >
                      <Archive className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => setDeleteTarget(h)}
                      title="Remove habit"
                      className="rounded-lg p-1.5 text-[#858980] hover:bg-red-50 hover:text-red-700"
                      aria-label="Remove habit"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {/* Last 7 Days Strip */}
                <div className="mt-4 grid grid-cols-7 gap-2">
                  {last7Days.map((d) => {
                    const rec = schedules.find((s) => s.habitId === h.id && s.date === d);
                    const isDone = rec?.status === 'completed';
                    const isRest = rec?.status === 'rest';
                    const dayNum = Number(d.slice(-2));
                    const isToday = d === today;
                    return (
                      <button
                        key={d}
                        onClick={() => toggleDayStatus(h.id, d, 'completed')}
                        className={`flex flex-col items-center justify-center rounded-xl border py-2 text-xs transition ${
                          isDone
                            ? 'border-[#244C3B] bg-[#244C3B] text-white'
                            : isRest
                            ? 'border-[#A7B7A0] bg-[#E6ECE3] text-[#244C3B]'
                            : isToday
                            ? 'border-[#244C3B] bg-white text-[#252824]'
                            : 'border-[#EAEAE4] bg-[#F8F7F3] text-[#858980]'
                        }`}
                      >
                        <span className="text-[10px] opacity-80">
                          {isToday ? 'Today' : dayNum}
                        </span>
                        <span className="mt-0.5">
                          {isDone ? <Check className="h-3.5 w-3.5 stroke-[3]" /> : isRest ? 'Rest' : '·'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })
        )}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Habit' : 'New Habit'}
      >
        <form onSubmit={saveHabit} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-[#252824]">Name</label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Drink 3L water"
              className="w-full rounded-xl border border-[#EAEAE4] bg-[#F8F7F3] px-3.5 py-2.5 text-sm focus:border-[#244C3B] focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[#252824]">Description</label>
            <input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-xl border border-[#EAEAE4] bg-[#F8F7F3] px-3.5 py-2 text-sm focus:border-[#244C3B] focus:bg-white focus:outline-none"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-[#252824]">Life Area</label>
              <select
                value={areaId}
                onChange={(e) => setAreaId(e.target.value)}
                className="w-full rounded-xl border border-[#EAEAE4] bg-[#F8F7F3] px-3 py-2 text-sm"
              >
                {areas.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#252824]">Linked Goal</label>
              <select
                value={goalId}
                onChange={(e) => setGoalId(e.target.value)}
                className="w-full rounded-xl border border-[#EAEAE4] bg-[#F8F7F3] px-3 py-2 text-sm"
              >
                <option value="">None</option>
                {goals.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.title}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-[#252824]">Frequency</label>
              <select
                value={frequency}
                onChange={(e) => setFrequency(e.target.value as HabitFrequency)}
                className="w-full rounded-xl border border-[#EAEAE4] bg-[#F8F7F3] px-3 py-2 text-sm"
              >
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
                <option value="custom">Custom Days</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#252824]">Target Label</label>
              <input
                value={targetLabel}
                onChange={(e) => setTargetLabel(e.target.value)}
                placeholder="e.g., 15 min"
                className="w-full rounded-xl border border-[#EAEAE4] bg-[#F8F7F3] px-3 py-2 text-sm"
              />
            </div>
          </div>
          {frequency === 'custom' && (
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#252824]">Active Days</label>
              <div className="flex gap-1.5">
                {WEEKDAYS.map((label, idx) => {
                  const active = daysOfWeek.includes(idx);
                  return (
                    <button
                      type="button"
                      key={idx}
                      onClick={() =>
                        setDaysOfWeek((prev) =>
                          prev.includes(idx) ? prev.filter((d) => d !== idx) : [...prev, idx]
                        )
                      }
                      className={`h-9 w-9 rounded-full text-xs font-semibold transition ${
                        active
                          ? 'bg-[#244C3B] text-white'
                          : 'border border-[#EAEAE4] bg-[#F8F7F3] text-[#858980]'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-xl border border-[#EAEAE4] px-4 py-2 text-sm font-medium text-[#252824]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-[#244C3B] px-4 py-2 text-sm font-medium text-white hover:bg-[#2E614B]"
            >
              Save Habit
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDeleteHabit}
        title="Remove Habit"
        message={`Remove "${deleteTarget?.name}" and its schedule records? To keep history, cancel and use Archive instead.`}
        confirmLabel="Remove"
      />
    </div>
  );
}
