import { useState, useEffect, useCallback } from 'react';
import { Plus, Search, Trash2, BookOpen } from 'lucide-react';
import { db } from '../database/db';
import type { JournalEntry, JournalType } from '../types';
import { generateId, nowIso, formatShortDate } from '../utils/date';
import { ConfirmDialog } from '../components/ConfirmDialog';

interface JournalPageProps {
  today: string;
  onNotify: (text: string, type?: 'success' | 'error') => void;
}

const JOURNAL_TYPES: { id: JournalType; label: string }[] = [
  { id: 'morning_pages', label: 'Morning Pages' },
  { id: 'evening_reflection', label: 'Evening Reflection' },
  { id: 'daily_note', label: 'Daily Note' },
  { id: 'gratitude', label: 'Gratitude' },
  { id: 'weekly_review', label: 'Weekly Review' },
  { id: 'monthly_reflection', label: 'Monthly Reflection' },
];

export function JournalPage({ today, onNotify }: JournalPageProps) {
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<JournalType | 'all'>('all');

  const [entryType, setEntryType] = useState<JournalType>('morning_pages');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [entryDate, setEntryDate] = useState(today);
  const [deleteTarget, setDeleteTarget] = useState<JournalEntry | null>(null);

  const loadData = useCallback(async () => {
    const all = await db.journalEntries.toArray();
    setEntries(all.sort((a, b) => b.date.localeCompare(a.date) || b.updatedAt.localeCompare(a.updatedAt)));
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const saveEntry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;
    const ts = nowIso();
    const label = JOURNAL_TYPES.find((t) => t.id === entryType)?.label ?? 'Entry';
    await db.journalEntries.put({
      id: generateId('jrn'),
      date: entryDate,
      type: entryType,
      title: title.trim() || label,
      content: content.trim(),
      tags: [],
      createdAt: ts,
      updatedAt: ts,
    });
    setTitle('');
    setContent('');
    onNotify('Journal entry saved');
    await loadData();
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    await db.journalEntries.delete(deleteTarget.id);
    setDeleteTarget(null);
    onNotify('Entry deleted');
    await loadData();
  };

  const filtered = entries.filter((item) => {
    if (typeFilter !== 'all' && item.type !== typeFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return item.title.toLowerCase().includes(q) || item.content.toLowerCase().includes(q);
    }
    return true;
  });

  return (
    <div className="animate-fade-in space-y-6">
      <div>
        <h1 className="font-display text-3xl font-semibold tracking-tight text-[#252824]">
          Journal
        </h1>
        <p className="mt-1 text-sm text-[#858980]">
          Morning pages, reflections, gratitude, and clarity.
        </p>
      </div>

      {/* Composer */}
      <form onSubmit={saveEntry} className="card-surface space-y-3 p-5">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <select
            value={entryType}
            onChange={(e) => setEntryType(e.target.value as JournalType)}
            className="rounded-xl border border-[#EAEAE4] bg-[#F8F7F3] px-3 py-2 text-sm"
          >
            {JOURNAL_TYPES.map((t) => (
              <option key={t.id} value={t.id}>
                {t.label}
              </option>
            ))}
          </select>
          <input
            type="date"
            value={entryDate}
            onChange={(e) => setEntryDate(e.target.value)}
            className="rounded-xl border border-[#EAEAE4] bg-[#F8F7F3] px-3 py-2 text-sm"
          />
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Title (optional)"
            className="rounded-xl border border-[#EAEAE4] bg-[#F8F7F3] px-3 py-2 text-sm"
          />
        </div>
        <textarea
          required
          rows={4}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Write freely. Your thoughts stay private on this device..."
          className="w-full resize-none rounded-xl border border-[#EAEAE4] bg-[#F8F7F3] px-3.5 py-3 text-sm focus:border-[#244C3B] focus:bg-white focus:outline-none"
        />
        <div className="flex justify-end">
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#244C3B] px-4 py-2 text-sm font-medium text-white hover:bg-[#2E614B]"
          >
            <Plus className="h-4 w-4" /> Save Entry
          </button>
        </div>
      </form>

      {/* Search & Filter */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#858980]" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search journal entries..."
            className="w-full rounded-xl border border-[#EAEAE4] bg-white py-2 pl-9 pr-3 text-sm"
          />
        </div>
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value as JournalType | 'all')}
          className="rounded-xl border border-[#EAEAE4] bg-white px-3 py-2 text-sm"
        >
          <option value="all">All Types</option>
          {JOURNAL_TYPES.map((t) => (
            <option key={t.id} value={t.id}>
              {t.label}
            </option>
          ))}
        </select>
      </div>

      {/* Entries */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="card-surface p-10 text-center">
            <BookOpen className="mx-auto h-8 w-8 text-[#A7B7A0]" />
            <p className="mt-2 text-sm text-[#858980]">No journal entries found.</p>
          </div>
        ) : (
          filtered.map((entry) => (
            <article key={entry.id} className="card-surface p-5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2 text-[11px] font-medium text-[#244C3B]">
                    <span className="rounded-full bg-[#E6ECE3] px-2.5 py-0.5">
                      {JOURNAL_TYPES.find((t) => t.id === entry.type)?.label ?? entry.type}
                    </span>
                    <span className="text-[#858980]">{formatShortDate(entry.date)}</span>
                  </div>
                  <h3 className="mt-2 text-base font-semibold text-[#252824]">{entry.title}</h3>
                </div>
                <button
                  onClick={() => setDeleteTarget(entry)}
                  className="rounded-lg p-1.5 text-[#858980] hover:bg-red-50 hover:text-red-700"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-[#252824]/90">
                {entry.content}
              </p>
            </article>
          ))
        )}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title="Delete Entry"
        message="Delete this journal entry permanently?"
        confirmLabel="Delete"
      />
    </div>
  );
}
