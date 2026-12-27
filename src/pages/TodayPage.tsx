import { useState, useEffect, useCallback } from 'react';
import {
  Check,
  Plus,
  Trash2,
  Edit3,
  Sunrise,
  Moon,
  Clock,
  HeartPulse,
  Compass,
  Repeat,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { db } from '../database/db';
import type {
  UserProfile,
  Habit,
  HabitSchedule,
  Task,
  RoutineItem,
  DailyLog,
  Goal,
  Priority,
} from '../types';
import {
  formatReadableDate,
  formatTime12h,
  getGreeting,
  getDayOfWeekIndex,
  generateId,
  nowIso,
} from '../utils/date';
import { ProgressRing } from '../components/ProgressRing';
import { Modal } from '../components/Modal';
import { ConfirmDialog } from '../components/ConfirmDialog';

interface TodayPageProps {
  today: string;
  dayLabel: string;
  profile: UserProfile | null;
  onNotify: (text: string, type?: 'success' | 'error') => void;
  onOpenSubView: (view: 'health' | 'routines' | 'travel' | 'habits') => void;
}

export function TodayPage({ today, dayLabel, profile, onNotify, onOpenSubView }: TodayPageProps) {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [schedules, setSchedules] = useState<HabitSchedule[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [routines, setRoutines] = useState<RoutineItem[]>([]);
  const [dailyLog, setDailyLog] = useState<DailyLog | null>(null);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [loading, setLoading] = useState(true);

  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [taskTitle, setTaskTitle] = useState('');
  const [taskPriority, setTaskPriority] = useState<Priority>('medium');
  const [taskGoalId, setTaskGoalId] = useState('');
  const [taskNotes, setTaskNotes] = useState('');

  const [deleteTaskTarget, setDeleteTaskTarget] = useState<Task | null>(null);
  const [reflectionDraft, setReflectionDraft] = useState('');
  const [savingReflection, setSavingReflection] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [h, s, t, r, g, log] = await Promise.all([
        db.habits.where('status').equals('active').toArray(),
        db.habitSchedules.where('date').equals(today).toArray(),
        db.tasks.where('dueDate').equals(today).toArray(),
        db.routineItems.toArray(),
        db.goals.filter((item) => !item.isArchived).toArray(),
        db.dailyLogs.where('date').equals(today).first(),
      ]);

      const dow = getDayOfWeekIndex(today);
      setHabits(h.filter((hab) => hab.frequency === 'daily' || hab.daysOfWeek.includes(dow)));
      setSchedules(s);
      setTasks(t.sort((a, b) => (a.status === b.status ? 0 : a.status === 'todo' ? -1 : 1)));
      setRoutines(r.filter((item) => item.isActive).sort((a, b) => a.order - b.order));
      setGoals(g);
      setDailyLog(log ?? null);
      setReflectionDraft(log?.reflection ?? '');
    } finally {
      setLoading(false);
    }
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

  const toggleHabit = async (habitId: string) => {
    const existing = schedules.find((s) => s.habitId === habitId);
    const ts = nowIso();
    if (existing && existing.status === 'completed') {
      await db.habitSchedules.delete(existing.id);
      onNotify('Habit marked incomplete');
    } else {
      const record: HabitSchedule = {
        id: existing?.id ?? `hs_${habitId}_${today}`,
        habitId,
        date: today,
        status: 'completed',
        createdAt: existing?.createdAt ?? ts,
        updatedAt: ts,
      };
      await db.habitSchedules.put(record);
      onNotify('Habit completed');
    }
    await loadData();
  };

  const toggleRoutine = async (routineId: string) => {
    const log = await ensureDailyLog();
    const has = log.completedRoutineIds.includes(routineId);
    const updatedIds = has
      ? log.completedRoutineIds.filter((id) => id !== routineId)
      : [...log.completedRoutineIds, routineId];
    await db.dailyLogs.update(log.id, {
      completedRoutineIds: updatedIds,
      updatedAt: nowIso(),
    });
    await loadData();
  };

  const openAddTask = () => {
    setEditingTask(null);
    setTaskTitle('');
    setTaskPriority('medium');
    setTaskGoalId('');
    setTaskNotes('');
    setTaskModalOpen(true);
  };

  const openEditTask = (task: Task) => {
    setEditingTask(task);
    setTaskTitle(task.title);
    setTaskPriority(task.priority);
    setTaskGoalId(task.goalId ?? '');
    setTaskNotes(task.notes ?? '');
    setTaskModalOpen(true);
  };

  const saveTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskTitle.trim()) return;
    const ts = nowIso();
    if (editingTask) {
      await db.tasks.update(editingTask.id, {
        title: taskTitle.trim(),
        priority: taskPriority,
        goalId: taskGoalId || undefined,
        notes: taskNotes.trim() || undefined,
        updatedAt: ts,
      });
      onNotify('Task updated');
    } else {
      const newTask: Task = {
        id: generateId('task'),
        title: taskTitle.trim(),
        dueDate: today,
        priority: taskPriority,
        status: 'todo',
        goalId: taskGoalId || undefined,
        notes: taskNotes.trim() || undefined,
        createdAt: ts,
        updatedAt: ts,
      };
      await db.tasks.put(newTask);
      onNotify('Task added');
    }
    setTaskModalOpen(false);
    await loadData();
  };

  const toggleTask = async (task: Task) => {
    const isDone = task.status === 'done';
    await db.tasks.update(task.id, {
      status: isDone ? 'todo' : 'done',
      completedAt: isDone ? undefined : nowIso(),
      updatedAt: nowIso(),
    });
    await loadData();
  };

  const confirmDeleteTask = async () => {
    if (!deleteTaskTarget) return;
    await db.tasks.delete(deleteTaskTarget.id);
    setDeleteTaskTarget(null);
    onNotify('Task deleted');
    await loadData();
  };

  const saveReflection = async () => {
    setSavingReflection(true);
    try {
      const log = await ensureDailyLog();
      await db.dailyLogs.update(log.id, {
        reflection: reflectionDraft,
        updatedAt: nowIso(),
      });
      setDailyLog({ ...log, reflection: reflectionDraft });
      onNotify('Daily reflection saved');
    } finally {
      setSavingReflection(false);
    }
  };

  const completedHabitsCount = habits.filter((h) =>
    schedules.some((s) => s.habitId === h.id && s.status === 'completed')
  ).length;
  const completedTasksCount = tasks.filter((t) => t.status === 'done').length;
  const morningRoutines = routines.filter((r) => r.routineType === 'morning');
  const eveningRoutines = routines.filter((r) => r.routineType === 'evening');
  const completedRoutinesCount = routines.filter((r) =>
    dailyLog?.completedRoutineIds.includes(r.id)
  ).length;

  const totalScheduled = habits.length + tasks.length + routines.length;
  const totalCompleted = completedHabitsCount + completedTasksCount + completedRoutinesCount;
  const overallPct = totalScheduled > 0 ? Math.round((totalCompleted / totalScheduled) * 100) : 0;

  return (
    <div className="animate-fade-in space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-[#EAEAE4] bg-white px-3 py-1 text-xs font-medium text-[#244C3B]">
            <Sparkles className="h-3.5 w-3.5" />
            <span>{dayLabel}</span>
          </div>
          <h1 className="font-display mt-3 text-3xl font-semibold tracking-tight text-[#252824] sm:text-4xl">
            {getGreeting(profile?.timezone)}, {profile?.name || 'Friend'}
          </h1>
          <p className="mt-1 text-sm text-[#858980]">{formatReadableDate(today)}</p>
        </div>

        <button
          onClick={openAddTask}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#244C3B] px-4 py-2.5 text-sm font-medium text-[#F8F7F3] shadow-sm transition hover:bg-[#2E614B]"
        >
          <Plus className="h-4 w-4" />
          <span>Quick Add Task</span>
        </button>
      </div>

      {/* Overview Hero Card */}
      <div className="card-surface p-5 sm:p-6">
        <div className="flex flex-col items-center gap-6 sm:flex-row">
          <ProgressRing
            value={overallPct}
            size={120}
            strokeWidth={10}
            sublabel="Complete"
          />
          <div className="flex-1 text-center sm:text-left">
            <h2 className="text-lg font-semibold text-[#252824]">Today's Momentum</h2>
            <p className="mt-1 text-sm text-[#858980]">
              {totalCompleted} of {totalScheduled} scheduled actions completed today.
            </p>
            <div className="mt-4 grid grid-cols-3 gap-3">
              <div className="rounded-xl bg-[#F8F7F3] p-3">
                <div className="text-xs text-[#858980]">Habits</div>
                <div className="mt-0.5 text-base font-semibold text-[#252824]">
                  {completedHabitsCount}/{habits.length}
                </div>
              </div>
              <div className="rounded-xl bg-[#F8F7F3] p-3">
                <div className="text-xs text-[#858980]">Tasks</div>
                <div className="mt-0.5 text-base font-semibold text-[#252824]">
                  {completedTasksCount}/{tasks.length}
                </div>
              </div>
              <div className="rounded-xl bg-[#F8F7F3] p-3">
                <div className="text-xs text-[#858980]">Routines</div>
                <div className="mt-0.5 text-base font-semibold text-[#252824]">
                  {completedRoutinesCount}/{routines.length}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Module Shortcuts */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { id: 'habits' as const, label: 'Habits', desc: 'Streaks & calendar', icon: Repeat },
          { id: 'health' as const, label: 'Health', desc: 'Nutrition, sleep, body', icon: HeartPulse },
          { id: 'routines' as const, label: 'Routines', desc: 'Morning & evening', icon: Clock },
          { id: 'travel' as const, label: 'Travel', desc: '2027 trip tracker', icon: Compass },
        ].map(({ id, label, desc, icon: Icon }) => (
          <button
            key={id}
            onClick={() => onOpenSubView(id)}
            className="card-surface flex items-center gap-3 p-3.5 text-left transition hover:border-[#A7B7A0]"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#E6ECE3] text-[#244C3B]">
              <Icon className="h-[18px] w-[18px]" />
            </div>
            <div className="min-w-0">
              <div className="truncate text-sm font-semibold text-[#252824]">{label}</div>
              <div className="truncate text-[11px] text-[#858980]">{desc}</div>
            </div>
          </button>
        ))}
      </div>

      {loading ? (
        <div className="card-surface p-8 text-center text-sm text-[#858980]">
          Loading your day...
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Today's Habits */}
          <section className="card-surface p-5">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="text-base font-semibold text-[#252824]">Today's Habits</h3>
                <p className="text-xs text-[#858980]">Tap to complete or undo</p>
              </div>
              <button
                onClick={() => onOpenSubView('habits')}
                className="text-xs font-medium text-[#244C3B] hover:underline"
              >
                Manage
              </button>
            </div>
            {habits.length === 0 ? (
              <p className="rounded-xl bg-[#F8F7F3] p-4 text-center text-sm text-[#858980]">
                No habits scheduled for today.
              </p>
            ) : (
              <div className="space-y-2">
                {habits.map((habit) => {
                  const done = schedules.some(
                    (s) => s.habitId === habit.id && s.status === 'completed'
                  );
                  return (
                    <button
                      key={habit.id}
                      onClick={() => toggleHabit(habit.id)}
                      className={`flex w-full items-center gap-3 rounded-xl border px-3.5 py-3 text-left transition ${
                        done
                          ? 'border-[#A7B7A0] bg-[#E6ECE3]/50'
                          : 'border-[#EAEAE4] bg-white hover:border-[#A7B7A0]'
                      }`}
                    >
                      <span
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition ${
                          done
                            ? 'border-[#244C3B] bg-[#244C3B] text-white'
                            : 'border-[#858980]/50'
                        }`}
                      >
                        {done && <Check className="h-3 w-3 stroke-[3]" />}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div
                          className={`truncate text-sm font-medium ${
                            done ? 'text-[#244C3B] line-through opacity-80' : 'text-[#252824]'
                          }`}
                        >
                          {habit.name}
                        </div>
                        {habit.targetLabel && (
                          <div className="text-[11px] text-[#858980]">{habit.targetLabel}</div>
                        )}
                      </div>
                      {done && (
                        <RotateCcw className="h-3.5 w-3.5 text-[#858980]" />
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </section>

          {/* Today's Tasks */}
          <section className="card-surface p-5">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="text-base font-semibold text-[#252824]">Today's Tasks</h3>
                <p className="text-xs text-[#858980]">Focus on what moves the needle</p>
              </div>
              <button
                onClick={openAddTask}
                className="inline-flex items-center gap-1 rounded-lg bg-[#E6ECE3] px-2.5 py-1 text-xs font-medium text-[#244C3B] hover:bg-[#d7e1d2]"
              >
                <Plus className="h-3.5 w-3.5" /> Add
              </button>
            </div>
            {tasks.length === 0 ? (
              <div className="rounded-xl bg-[#F8F7F3] p-5 text-center">
                <p className="text-sm text-[#858980]">No tasks yet for today.</p>
                <button
                  onClick={openAddTask}
                  className="mt-2 text-xs font-semibold text-[#244C3B] hover:underline"
                >
                  + Add your first task
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                {tasks.map((task) => {
                  const done = task.status === 'done';
                  return (
                    <div
                      key={task.id}
                      className={`flex items-start gap-3 rounded-xl border px-3.5 py-3 transition ${
                        done ? 'border-[#EAEAE4] bg-[#F8F7F3]/70' : 'border-[#EAEAE4] bg-white'
                      }`}
                    >
                      <button
                        onClick={() => toggleTask(task)}
                        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition ${
                          done
                            ? 'border-[#244C3B] bg-[#244C3B] text-white'
                            : 'border-[#858980]/50 hover:border-[#244C3B]'
                        }`}
                        aria-label={done ? 'Mark incomplete' : 'Mark complete'}
                      >
                        {done && <Check className="h-3 w-3 stroke-[3]" />}
                      </button>
                      <div className="min-w-0 flex-1">
                        <div
                          className={`text-sm font-medium ${
                            done ? 'text-[#858980] line-through' : 'text-[#252824]'
                          }`}
                        >
                          {task.title}
                        </div>
                        <div className="mt-0.5 flex items-center gap-2 text-[11px] text-[#858980]">
                          <span
                            className={`inline-block rounded-full px-1.5 py-0.5 capitalize ${
                              task.priority === 'high'
                                ? 'bg-amber-100 text-amber-800'
                                : task.priority === 'medium'
                                ? 'bg-[#E6ECE3] text-[#244C3B]'
                                : 'bg-[#F8F7F3] text-[#858980]'
                            }`}
                          >
                            {task.priority}
                          </span>
                          {task.notes && <span className="truncate">{task.notes}</span>}
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => openEditTask(task)}
                          className="rounded-lg p-1 text-[#858980] hover:bg-[#F8F7F3] hover:text-[#252824]"
                          aria-label="Edit task"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => setDeleteTaskTarget(task)}
                          className="rounded-lg p-1 text-[#858980] hover:bg-red-50 hover:text-red-700"
                          aria-label="Delete task"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Morning Routine */}
          <section className="card-surface p-5">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sunrise className="h-4 w-4 text-[#244C3B]" />
                <h3 className="text-base font-semibold text-[#252824]">Morning Routine</h3>
              </div>
              <button
                onClick={() => onOpenSubView('routines')}
                className="text-xs font-medium text-[#244C3B] hover:underline"
              >
                Edit
              </button>
            </div>
            <div className="space-y-1.5">
              {morningRoutines.map((item) => {
                const done = dailyLog?.completedRoutineIds.includes(item.id) ?? false;
                return (
                  <button
                    key={item.id}
                    onClick={() => toggleRoutine(item.id)}
                    className={`flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left transition ${
                      done ? 'bg-[#E6ECE3]/55' : 'hover:bg-[#F8F7F3]'
                    }`}
                  >
                    <span
                      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                        done
                          ? 'border-[#244C3B] bg-[#244C3B] text-white'
                          : 'border-[#858980]/50'
                      }`}
                    >
                      {done && <Check className="h-2.5 w-2.5 stroke-[3]" />}
                    </span>
                    <span className="w-16 shrink-0 text-xs font-medium text-[#858980]">
                      {formatTime12h(item.time)}
                    </span>
                    <span
                      className={`text-sm ${
                        done ? 'text-[#244C3B] line-through opacity-80' : 'text-[#252824]'
                      }`}
                    >
                      {item.title}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Evening Routine */}
          <section className="card-surface p-5">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Moon className="h-4 w-4 text-[#244C3B]" />
                <h3 className="text-base font-semibold text-[#252824]">Evening Routine</h3>
              </div>
              <button
                onClick={() => onOpenSubView('routines')}
                className="text-xs font-medium text-[#244C3B] hover:underline"
              >
                Edit
              </button>
            </div>
            <div className="space-y-1.5">
              {eveningRoutines.map((item) => {
                const done = dailyLog?.completedRoutineIds.includes(item.id) ?? false;
                return (
                  <button
                    key={item.id}
                    onClick={() => toggleRoutine(item.id)}
                    className={`flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left transition ${
                      done ? 'bg-[#E6ECE3]/55' : 'hover:bg-[#F8F7F3]'
                    }`}
                  >
                    <span
                      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                        done
                          ? 'border-[#244C3B] bg-[#244C3B] text-white'
                          : 'border-[#858980]/50'
                      }`}
                    >
                      {done && <Check className="h-2.5 w-2.5 stroke-[3]" />}
                    </span>
                    <span className="w-16 shrink-0 text-xs font-medium text-[#858980]">
                      {formatTime12h(item.time)}
                    </span>
                    <span
                      className={`text-sm ${
                        done ? 'text-[#244C3B] line-through opacity-80' : 'text-[#252824]'
                      }`}
                    >
                      {item.title}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {/* Daily Reflection */}
      <section className="card-surface p-5">
        <div className="mb-3 flex items-center justify-between">
          <div>
            <h3 className="text-base font-semibold text-[#252824]">Daily Reflection</h3>
            <p className="text-xs text-[#858980]">
              Capture a quick note on what went well today.
            </p>
          </div>
          <button
            onClick={saveReflection}
            disabled={savingReflection}
            className="rounded-xl bg-[#244C3B] px-3.5 py-1.5 text-xs font-medium text-white transition hover:bg-[#2E614B] disabled:opacity-50"
          >
            {savingReflection ? 'Saving...' : 'Save Note'}
          </button>
        </div>
        <textarea
          value={reflectionDraft}
          onChange={(e) => setReflectionDraft(e.target.value)}
          rows={3}
          placeholder="What did I show up for today? What small improvement can I make tomorrow?"
          className="w-full resize-none rounded-xl border border-[#EAEAE4] bg-[#F8F7F3] px-3.5 py-2.5 text-sm text-[#252824] placeholder:text-[#858980] focus:border-[#244C3B] focus:bg-white focus:outline-none"
        />
      </section>

      {/* Task Modal */}
      <Modal
        open={taskModalOpen}
        onClose={() => setTaskModalOpen(false)}
        title={editingTask ? 'Edit Task' : 'Quick Add Task'}
      >
        <form onSubmit={saveTask} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-[#252824]">Task Title</label>
            <input
              required
              autoFocus
              value={taskTitle}
              onChange={(e) => setTaskTitle(e.target.value)}
              placeholder="e.g., Practice English presentation for 15 min"
              className="w-full rounded-xl border border-[#EAEAE4] bg-[#F8F7F3] px-3.5 py-2.5 text-sm focus:border-[#244C3B] focus:bg-white focus:outline-none"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-[#252824]">Priority</label>
              <select
                value={taskPriority}
                onChange={(e) => setTaskPriority(e.target.value as Priority)}
                className="w-full rounded-xl border border-[#EAEAE4] bg-[#F8F7F3] px-3 py-2.5 text-sm focus:border-[#244C3B] focus:bg-white focus:outline-none"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#252824]">Linked Goal</label>
              <select
                value={taskGoalId}
                onChange={(e) => setTaskGoalId(e.target.value)}
                className="w-full rounded-xl border border-[#EAEAE4] bg-[#F8F7F3] px-3 py-2.5 text-sm focus:border-[#244C3B] focus:bg-white focus:outline-none"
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
          <div>
            <label className="mb-1 block text-xs font-medium text-[#252824]">Notes (optional)</label>
            <textarea
              rows={2}
              value={taskNotes}
              onChange={(e) => setTaskNotes(e.target.value)}
              placeholder="Add any context or details..."
              className="w-full resize-none rounded-xl border border-[#EAEAE4] bg-[#F8F7F3] px-3.5 py-2 text-sm focus:border-[#244C3B] focus:bg-white focus:outline-none"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setTaskModalOpen(false)}
              className="rounded-xl border border-[#EAEAE4] px-4 py-2 text-sm font-medium text-[#252824] hover:bg-[#F8F7F3]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-[#244C3B] px-4 py-2 text-sm font-medium text-white hover:bg-[#2E614B]"
            >
              {editingTask ? 'Save Changes' : 'Add Task'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTaskTarget)}
        onClose={() => setDeleteTaskTarget(null)}
        onConfirm={confirmDeleteTask}
        title="Delete Task"
        message={`Delete "${deleteTaskTarget?.title}"? This action cannot be undone.`}
        confirmLabel="Delete"
      />
    </div>
  );
}
