import { useState, useEffect, useCallback } from 'react';
import {
  Plus,
  Edit3,
  Trash2,
  Archive,
  Check,
  Target,
  ChevronRight,
} from 'lucide-react';
import { db } from '../database/db';
import type { Goal, LifeArea, Milestone, Priority, GoalStatus } from '../types';
import { generateId, nowIso, formatShortDate } from '../utils/date';
import { Modal } from '../components/Modal';
import { ConfirmDialog } from '../components/ConfirmDialog';

interface GoalsPageProps {
  onNotify: (text: string, type?: 'success' | 'error') => void;
}

export function GoalsPage({ onNotify }: GoalsPageProps) {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [areas, setAreas] = useState<LifeArea[]>([]);
  const [milestones, setMilestones] = useState<Milestone[]>([]);
  const [selectedArea, setSelectedArea] = useState<string>('all');
  const [showArchived, setShowArchived] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState<Goal | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [areaId, setAreaId] = useState('area_health');
  const [priority, setPriority] = useState<Priority>('high');
  const [status, setStatus] = useState<GoalStatus>('active');
  const [startDate, setStartDate] = useState('2027-01-01');
  const [targetDate, setTargetDate] = useState('2027-12-31');
  const [progress, setProgress] = useState(0);
  const [notes, setNotes] = useState('');

  const [detailGoal, setDetailGoal] = useState<Goal | null>(null);
  const [newMilestoneTitle, setNewMilestoneTitle] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<Goal | null>(null);

  const loadData = useCallback(async () => {
    const [g, a, m] = await Promise.all([
      db.goals.toArray(),
      db.lifeAreas.orderBy('order').toArray(),
      db.milestones.orderBy('order').toArray(),
    ]);
    setGoals(g);
    setAreas(a);
    setMilestones(m);
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const openCreate = () => {
    setEditingGoal(null);
    setTitle('');
    setDescription('');
    setAreaId(areas[0]?.id ?? 'area_health');
    setPriority('high');
    setStatus('active');
    setStartDate('2027-01-01');
    setTargetDate('2027-12-31');
    setProgress(0);
    setNotes('');
    setModalOpen(true);
  };

  const openEdit = (goal: Goal) => {
    setEditingGoal(goal);
    setTitle(goal.title);
    setDescription(goal.description);
    setAreaId(goal.areaId);
    setPriority(goal.priority);
    setStatus(goal.status);
    setStartDate(goal.startDate);
    setTargetDate(goal.targetDate);
    setProgress(goal.progress);
    setNotes(goal.notes);
    setModalOpen(true);
  };

  const saveGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const ts = nowIso();
    if (editingGoal) {
      await db.goals.update(editingGoal.id, {
        title: title.trim(),
        description: description.trim(),
        areaId,
        priority,
        status,
        startDate,
        targetDate,
        progress: Number(progress),
        notes: notes.trim(),
        updatedAt: ts,
      });
      onNotify('Goal updated');
    } else {
      const g: Goal = {
        id: generateId('goal'),
        title: title.trim(),
        description: description.trim(),
        areaId,
        priority,
        status,
        startDate,
        targetDate,
        progress: Number(progress),
        notes: notes.trim(),
        isArchived: false,
        createdAt: ts,
        updatedAt: ts,
      };
      await db.goals.put(g);
      onNotify('Goal created');
    }
    setModalOpen(false);
    await loadData();
  };

  const toggleArchive = async (goal: Goal) => {
    await db.goals.update(goal.id, {
      isArchived: !goal.isArchived,
      status: !goal.isArchived ? 'archived' : 'active',
      updatedAt: nowIso(),
    });
    onNotify(goal.isArchived ? 'Goal restored' : 'Goal archived');
    await loadData();
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    await db.transaction('rw', [db.goals, db.milestones], async () => {
      await db.milestones.where('goalId').equals(deleteTarget.id).delete();
      await db.goals.delete(deleteTarget.id);
    });
    setDeleteTarget(null);
    if (detailGoal?.id === deleteTarget.id) setDetailGoal(null);
    onNotify('Goal deleted');
    await loadData();
  };

  const addMilestone = async (goalId: string) => {
    if (!newMilestoneTitle.trim()) return;
    const existing = milestones.filter((m) => m.goalId === goalId);
    const ts = nowIso();
    await db.milestones.put({
      id: generateId('ms'),
      goalId,
      title: newMilestoneTitle.trim(),
      completed: false,
      order: existing.length + 1,
      createdAt: ts,
      updatedAt: ts,
    });
    setNewMilestoneTitle('');
    await loadData();
  };

  const toggleMilestone = async (m: Milestone) => {
    const next = !m.completed;
    await db.milestones.update(m.id, {
      completed: next,
      completedAt: next ? nowIso() : undefined,
      updatedAt: nowIso(),
    });
    const goalMilestones = await db.milestones.where('goalId').equals(m.goalId).toArray();
    if (goalMilestones.length > 0) {
      const doneCount = goalMilestones.filter((item) => item.completed).length;
      const pct = Math.round((doneCount / goalMilestones.length) * 100);
      await db.goals.update(m.goalId, { progress: pct, updatedAt: nowIso() });
    }
    await loadData();
  };

  const removeMilestone = async (m: Milestone) => {
    await db.milestones.delete(m.id);
    const remaining = await db.milestones.where('goalId').equals(m.goalId).toArray();
    const pct =
      remaining.length > 0
        ? Math.round((remaining.filter((item) => item.completed).length / remaining.length) * 100)
        : 0;
    await db.goals.update(m.goalId, { progress: pct, updatedAt: nowIso() });
    onNotify('Milestone removed');
    await loadData();
  };

  const filtered = goals.filter((g) => {
    if (!showArchived && g.isArchived) return false;
    if (showArchived && !g.isArchived) return false;
    if (selectedArea !== 'all' && g.areaId !== selectedArea) return false;
    return true;
  });

  const getAreaName = (id: string) => areas.find((a) => a.id === id)?.name ?? 'General';

  return (
    <div className="animate-fade-in space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-[#252824]">
            Goals
          </h1>
          <p className="mt-1 text-sm text-[#858980]">
            Your 2027 life pillars, milestones, and long-term direction.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowArchived((s) => !s)}
            className="rounded-xl border border-[#EAEAE4] bg-white px-3.5 py-2 text-xs font-medium text-[#252824] hover:bg-[#F8F7F3]"
          >
            {showArchived ? 'View Active' : 'Archived'}
          </button>
          <button
            onClick={openCreate}
            className="inline-flex items-center gap-2 rounded-xl bg-[#244C3B] px-4 py-2 text-sm font-medium text-[#F8F7F3] transition hover:bg-[#2E614B]"
          >
            <Plus className="h-4 w-4" />
            <span>New Goal</span>
          </button>
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        <button
          onClick={() => setSelectedArea('all')}
          className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
            selectedArea === 'all'
              ? 'bg-[#244C3B] text-white'
              : 'border border-[#EAEAE4] bg-white text-[#858980] hover:text-[#252824]'
          }`}
        >
          All Areas
        </button>
        {areas.map((a) => (
          <button
            key={a.id}
            onClick={() => setSelectedArea(a.id)}
            className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
              selectedArea === a.id
                ? 'bg-[#244C3B] text-white'
                : 'border border-[#EAEAE4] bg-white text-[#858980] hover:text-[#252824]'
            }`}
          >
            {a.name}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="card-surface p-10 text-center">
          <Target className="mx-auto h-8 w-8 text-[#A7B7A0]" />
          <p className="mt-3 text-sm font-medium text-[#252824]">No goals in this view</p>
          <p className="mt-1 text-xs text-[#858980]">
            Create a new goal or switch categories.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {filtered.map((goal) => {
            const goalMs = milestones.filter((m) => m.goalId === goal.id);
            const doneMs = goalMs.filter((m) => m.completed).length;
            return (
              <div
                key={goal.id}
                className="card-surface flex flex-col justify-between p-5 transition hover:border-[#A7B7A0]"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="rounded-full bg-[#E6ECE3] px-2.5 py-0.5 text-[11px] font-medium text-[#244C3B]">
                      {getAreaName(goal.areaId)}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => openEdit(goal)}
                        className="rounded-lg p-1 text-[#858980] hover:bg-[#F8F7F3] hover:text-[#252824]"
                        aria-label="Edit goal"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => toggleArchive(goal)}
                        className="rounded-lg p-1 text-[#858980] hover:bg-[#F8F7F3] hover:text-[#252824]"
                        aria-label="Archive goal"
                      >
                        <Archive className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => setDeleteTarget(goal)}
                        className="rounded-lg p-1 text-[#858980] hover:bg-red-50 hover:text-red-700"
                        aria-label="Delete goal"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                  <h3 className="mt-3 text-lg font-semibold text-[#252824]">{goal.title}</h3>
                  <p className="mt-1 text-sm text-[#858980]">{goal.description}</p>
                </div>

                <div className="mt-5">
                  <div className="mb-1.5 flex items-center justify-between text-xs">
                    <span className="font-medium text-[#858980]">
                      Progress {goalMs.length > 0 ? `(${doneMs}/${goalMs.length} milestones)` : ''}
                    </span>
                    <span className="font-semibold text-[#244C3B]">{goal.progress}%</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[#EAEAE4]">
                    <div
                      className="h-full rounded-full bg-[#244C3B] transition-all duration-300"
                      style={{ width: `${Math.min(100, Math.max(0, goal.progress))}%` }}
                    />
                  </div>
                  <div className="mt-3 flex items-center justify-between text-xs text-[#858980]">
                    <span>Target: {formatShortDate(goal.targetDate)}</span>
                    <button
                      onClick={() => setDetailGoal(goal)}
                      className="inline-flex items-center gap-0.5 font-medium text-[#244C3B] hover:underline"
                    >
                      Milestones <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Goal Create/Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingGoal ? 'Edit Goal' : 'Create Goal'}
      >
        <form onSubmit={saveGoal} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-[#252824]">Title</label>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Build Lean Strength"
              className="w-full rounded-xl border border-[#EAEAE4] bg-[#F8F7F3] px-3.5 py-2.5 text-sm focus:border-[#244C3B] focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[#252824]">Description</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full resize-none rounded-xl border border-[#EAEAE4] bg-[#F8F7F3] px-3.5 py-2 text-sm focus:border-[#244C3B] focus:bg-white focus:outline-none"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-[#252824]">Life Area</label>
              <select
                value={areaId}
                onChange={(e) => setAreaId(e.target.value)}
                className="w-full rounded-xl border border-[#EAEAE4] bg-[#F8F7F3] px-3 py-2.5 text-sm focus:border-[#244C3B] focus:bg-white focus:outline-none"
              >
                {areas.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#252824]">Priority</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as Priority)}
                className="w-full rounded-xl border border-[#EAEAE4] bg-[#F8F7F3] px-3 py-2.5 text-sm focus:border-[#244C3B] focus:bg-white focus:outline-none"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-[#252824]">Start Date</label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full rounded-xl border border-[#EAEAE4] bg-[#F8F7F3] px-3 py-2 text-sm focus:border-[#244C3B] focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#252824]">Target Date</label>
              <input
                type="date"
                value={targetDate}
                onChange={(e) => setTargetDate(e.target.value)}
                className="w-full rounded-xl border border-[#EAEAE4] bg-[#F8F7F3] px-3 py-2 text-sm focus:border-[#244C3B] focus:bg-white focus:outline-none"
              />
            </div>
          </div>
          <div>
            <label className="mb-1 flex justify-between text-xs font-medium text-[#252824]">
              <span>Progress</span>
              <span className="text-[#244C3B]">{progress}%</span>
            </label>
            <input
              type="range"
              min={0}
              max={100}
              value={progress}
              onChange={(e) => setProgress(Number(e.target.value))}
              className="w-full accent-[#244C3B]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[#252824]">Notes</label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full resize-none rounded-xl border border-[#EAEAE4] bg-[#F8F7F3] px-3.5 py-2 text-sm focus:border-[#244C3B] focus:bg-white focus:outline-none"
            />
          </div>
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
              {editingGoal ? 'Save Changes' : 'Create Goal'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Milestones Drawer/Modal */}
      <Modal
        open={Boolean(detailGoal)}
        onClose={() => setDetailGoal(null)}
        title={detailGoal?.title ?? 'Milestones'}
        subtitle={detailGoal?.description}
      >
        {detailGoal && (
          <div className="space-y-4">
            <div className="flex gap-2">
              <input
                value={newMilestoneTitle}
                onChange={(e) => setNewMilestoneTitle(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addMilestone(detailGoal.id);
                  }
                }}
                placeholder="Add a milestone..."
                className="flex-1 rounded-xl border border-[#EAEAE4] bg-[#F8F7F3] px-3.5 py-2 text-sm focus:border-[#244C3B] focus:bg-white focus:outline-none"
              />
              <button
                onClick={() => addMilestone(detailGoal.id)}
                className="rounded-xl bg-[#244C3B] px-3.5 py-2 text-sm font-medium text-white hover:bg-[#2E614B]"
              >
                Add
              </button>
            </div>
            <div className="space-y-2">
              {milestones.filter((m) => m.goalId === detailGoal.id).length === 0 ? (
                <p className="rounded-xl bg-[#F8F7F3] p-4 text-center text-xs text-[#858980]">
                  No milestones yet. Break this goal into smaller steps.
                </p>
              ) : (
                milestones
                  .filter((m) => m.goalId === detailGoal.id)
                  .map((m) => (
                    <div
                      key={m.id}
                      className={`flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 transition ${
                        m.completed
                          ? 'border-[#A7B7A0] bg-[#E6ECE3]/50'
                          : 'border-[#EAEAE4] bg-white'
                      }`}
                    >
                      <button
                        onClick={() => toggleMilestone(m)}
                        className="flex flex-1 items-center gap-3 text-left"
                      >
                        <span
                          className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                            m.completed
                              ? 'border-[#244C3B] bg-[#244C3B] text-white'
                              : 'border-[#858980]/50'
                          }`}
                        >
                          {m.completed && <Check className="h-2.5 w-2.5 stroke-[3]" />}
                        </span>
                        <span
                          className={`text-sm ${
                            m.completed ? 'text-[#244C3B] line-through' : 'text-[#252824]'
                          }`}
                        >
                          {m.title}
                        </span>
                      </button>
                      <button
                        onClick={() => removeMilestone(m)}
                        className="rounded-lg p-1 text-[#858980] hover:bg-red-50 hover:text-red-700"
                        title="Remove milestone"
                        aria-label="Remove milestone"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))
              )}
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title="Delete Goal"
        message={`Delete "${deleteTarget?.title}" and its milestones? Consider archiving instead to preserve history.`}
        confirmLabel="Delete"
      />
    </div>
  );
}
