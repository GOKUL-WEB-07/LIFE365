import { useState, useEffect, useCallback } from 'react';
import { ArrowLeft, Plus, Trash2, Sunrise, Moon, Clock } from 'lucide-react';
import { db } from '../database/db';
import type { RoutineItem, RoutineType } from '../types';
import { formatTime12h, generateId, nowIso } from '../utils/date';

interface RoutinesPageProps {
  onBack: () => void;
  onNotify: (text: string, type?: 'success' | 'error') => void;
}

export function RoutinesPage({ onBack, onNotify }: RoutinesPageProps) {
  const [items, setItems] = useState<RoutineItem[]>([]);
  const [typeFilter, setTypeFilter] = useState<RoutineType>('morning');
  const [time, setTime] = useState('07:30');
  const [title, setTitle] = useState('');

  const loadData = useCallback(async () => {
    const all = await db.routineItems.toArray();
    setItems(all.sort((a, b) => a.time.localeCompare(b.time)));
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const addItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const ts = nowIso();
    const routineName =
      typeFilter === 'morning'
        ? 'Morning Routine'
        : typeFilter === 'evening'
        ? 'Evening Routine'
        : 'Custom Routine';
    await db.routineItems.put({
      id: generateId('rt'),
      routineName,
      routineType: typeFilter,
      time,
      title: title.trim(),
      order: items.filter((i) => i.routineType === typeFilter).length + 1,
      isActive: true,
      createdAt: ts,
      updatedAt: ts,
    });
    setTitle('');
    onNotify('Routine activity added');
    await loadData();
  };

  const deleteItem = async (id: string) => {
    await db.routineItems.delete(id);
    onNotify('Activity removed');
    await loadData();
  };

  const filtered = items.filter((i) => i.routineType === typeFilter);

  return (
    <div className="animate-fade-in space-y-6">
      <div className="flex items-center gap-3">
        <button
          onClick={onBack}
          className="rounded-xl border border-[#EAEAE4] bg-white p-2 text-[#252824] hover:bg-[#F8F7F3]"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>
        <div>
          <h1 className="font-display text-2xl font-semibold text-[#252824] sm:text-3xl">
            Daily Routines
          </h1>
          <p className="text-xs text-[#858980]">
            Design your morning, evening, and custom rhythms.
          </p>
        </div>
      </div>

      <div className="flex gap-2">
        {[
          { id: 'morning' as const, label: 'Morning', icon: Sunrise },
          { id: 'evening' as const, label: 'Evening', icon: Moon },
          { id: 'custom' as const, label: 'Custom', icon: Clock },
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setTypeFilter(id)}
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-medium transition ${
              typeFilter === id
                ? 'bg-[#244C3B] text-white'
                : 'border border-[#EAEAE4] bg-white text-[#858980]'
            }`}
          >
            <Icon className="h-3.5 w-3.5" /> {label}
          </button>
        ))}
      </div>

      <div className="card-surface p-5">
        <form onSubmit={addItem} className="mb-5 flex flex-wrap gap-2">
          <input
            type="time"
            value={time}
            onChange={(e) => setTime(e.target.value)}
            className="rounded-xl border border-[#EAEAE4] bg-[#F8F7F3] px-3 py-2 text-sm"
          />
          <input
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="New routine activity..."
            className="min-w-[180px] flex-1 rounded-xl border border-[#EAEAE4] bg-[#F8F7F3] px-3.5 py-2 text-sm"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1 rounded-xl bg-[#244C3B] px-4 py-2 text-sm font-medium text-white hover:bg-[#2E614B]"
          >
            <Plus className="h-4 w-4" /> Add
          </button>
        </form>

        <div className="space-y-2">
          {filtered.length === 0 ? (
            <p className="rounded-xl bg-[#F8F7F3] p-5 text-center text-sm text-[#858980]">
              No activities in this routine yet.
            </p>
          ) : (
            filtered.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between rounded-xl border border-[#EAEAE4] px-4 py-3"
              >
                <div className="flex items-center gap-4">
                  <span className="w-20 text-xs font-semibold text-[#244C3B]">
                    {formatTime12h(item.time)}
                  </span>
                  <span className="text-sm font-medium text-[#252824]">{item.title}</span>
                </div>
                <button
                  onClick={() => deleteItem(item.id)}
                  className="rounded-lg p-1.5 text-[#858980] hover:bg-red-50 hover:text-red-700"
                  aria-label="Remove routine item"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
