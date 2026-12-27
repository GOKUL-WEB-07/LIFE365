import { useState, useEffect } from 'react';
import { Dumbbell, Clock, Flame, Play, Pause, RotateCcw, CheckCircle2 } from 'lucide-react';
import {
  EXERCISE_ROUTINES,
  type ExerciseLevel,
  type ExerciseDuration,
  type ExerciseRoutine,
} from '../data/exercises';
import { Modal } from '../components/Modal';
import { ExerciseIllustration } from '../components/ExerciseIllustration';

interface ExercisesPageProps {
  onNotify: (text: string, type?: 'success' | 'error') => void;
}

export function ExercisesPage({ onNotify }: ExercisesPageProps) {
  const [level, setLevel] = useState<ExerciseLevel | 'all'>('all');
  const [duration, setDuration] = useState<ExerciseDuration | 'all'>('all');
  const [activeRoutine, setActiveRoutine] = useState<ExerciseRoutine | null>(null);

  // Built-in countdown timer
  const [running, setRunning] = useState(false);
  const [moveIndex, setMoveIndex] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(0);

  const openRoutine = (routine: ExerciseRoutine) => {
    setActiveRoutine(routine);
    setMoveIndex(0);
    setSecondsLeft(routine.moves[0]?.durationSec ?? 0);
    setRunning(false);
  };

  useEffect(() => {
    if (!running || !activeRoutine) return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev > 1) return prev - 1;
        // Move to next
        const nextIdx = moveIndex + 1;
        if (nextIdx < activeRoutine.moves.length) {
          setMoveIndex(nextIdx);
          return activeRoutine.moves[nextIdx].durationSec;
        }
        setRunning(false);
        onNotify(`Completed "${activeRoutine.title}"!`);
        return 0;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [running, activeRoutine, moveIndex, onNotify]);

  const filtered = EXERCISE_ROUTINES.filter((r) => {
    if (level !== 'all' && r.level !== level) return false;
    if (duration !== 'all' && r.durationMin !== duration) return false;
    return true;
  });

  const levelBadge = (l: ExerciseLevel) => {
    if (l === 'easy') return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    if (l === 'medium') return 'bg-amber-50 text-amber-800 border-amber-200';
    return 'bg-rose-50 text-rose-700 border-rose-200';
  };

  return (
    <div className="animate-fade-in space-y-6">
      <div>
        <h1 className="font-display text-3xl font-semibold tracking-tight text-[#252824]">
          Exercise Routines
        </h1>
        <p className="mt-1 text-sm text-[#858980]">
          Pre-built guided workouts for Easy, Medium, and Hard levels in 5, 10, or 15 minutes.
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex gap-1.5 rounded-full border border-[#EAEAE4] bg-white p-1">
          {(['all', 'easy', 'medium', 'hard'] as const).map((l) => (
            <button
              key={l}
              onClick={() => setLevel(l)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium capitalize transition ${
                level === l ? 'bg-[#244C3B] text-white' : 'text-[#858980] hover:text-[#252824]'
              }`}
            >
              {l === 'all' ? 'All Levels' : l}
            </button>
          ))}
        </div>

        <div className="flex gap-1.5 rounded-full border border-[#EAEAE4] bg-white p-1">
          {(['all', 5, 10, 15] as const).map((d) => (
            <button
              key={String(d)}
              onClick={() => setDuration(d)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                duration === d ? 'bg-[#244C3B] text-white' : 'text-[#858980] hover:text-[#252824]'
              }`}
            >
              {d === 'all' ? 'Any Time' : `${d} min`}
            </button>
          ))}
        </div>
      </div>

      {/* Routine Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((r) => (
          <div
            key={r.id}
            className="card-surface flex flex-col justify-between p-5 transition hover:border-[#A7B7A0]"
          >
            <div>
              <ExerciseIllustration level={r.level} className="mb-3 h-24 w-full" />
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold capitalize ${levelBadge(
                    r.level
                  )}`}
                >
                  {r.level}
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-medium text-[#244C3B]">
                  <Clock className="h-3.5 w-3.5" /> {r.durationMin} min
                </span>
              </div>
              <h3 className="mt-3 text-base font-semibold text-[#252824]">{r.title}</h3>
              <p className="mt-1 text-xs text-[#858980]">{r.focus}</p>
              <div className="mt-3 flex items-center gap-3 text-[11px] text-[#858980]">
                <span className="inline-flex items-center gap-1">
                  <Dumbbell className="h-3 w-3" /> {r.moves.length} moves
                </span>
                <span className="inline-flex items-center gap-1">
                  <Flame className="h-3 w-3" /> {r.caloriesEst}
                </span>
              </div>
            </div>

            <button
              onClick={() => openRoutine(r)}
              className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#244C3B] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#2E614B]"
            >
              <Play className="h-4 w-4" /> Start Routine
            </button>
          </div>
        ))}
      </div>

      {/* Guided Workout Modal */}
      <Modal
        open={Boolean(activeRoutine)}
        onClose={() => {
          setRunning(false);
          setActiveRoutine(null);
        }}
        title={activeRoutine?.title ?? 'Workout'}
        subtitle={
          activeRoutine
            ? `${activeRoutine.level.toUpperCase()} · ${activeRoutine.durationMin} min · ${activeRoutine.focus}`
            : ''
        }
      >
        {activeRoutine && (
          <div className="space-y-4">
            {/* Timer Card */}
            <div className="rounded-2xl bg-[#F8F7F3] p-5 text-center">
              <ExerciseIllustration level={activeRoutine.level} className="mx-auto mb-3 h-20 w-48" />
              <div className="text-xs font-medium uppercase tracking-wider text-[#858980]">
                Move {moveIndex + 1} of {activeRoutine.moves.length}
              </div>
              <div className="mt-1 text-lg font-semibold text-[#252824]">
                {activeRoutine.moves[moveIndex]?.name}
              </div>
              {activeRoutine.moves[moveIndex]?.reps && (
                <div className="text-xs font-medium text-[#244C3B]">
                  {activeRoutine.moves[moveIndex].reps}
                </div>
              )}
              <div className="font-display my-3 text-5xl font-semibold text-[#244C3B]">
                {String(Math.floor(secondsLeft / 60)).padStart(2, '0')}:
                {String(secondsLeft % 60).padStart(2, '0')}
              </div>
              <div className="flex items-center justify-center gap-2">
                <button
                  onClick={() => setRunning((s) => !s)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#244C3B] px-5 py-2 text-sm font-medium text-white hover:bg-[#2E614B]"
                >
                  {running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                  {running ? 'Pause' : 'Start'}
                </button>
                <button
                  onClick={() => {
                    setRunning(false);
                    setMoveIndex(0);
                    setSecondsLeft(activeRoutine.moves[0]?.durationSec ?? 0);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#EAEAE4] bg-white px-4 py-2 text-sm font-medium text-[#252824]"
                >
                  <RotateCcw className="h-4 w-4" /> Reset
                </button>
              </div>
            </div>

            {/* Move List */}
            <div className="space-y-1.5">
              {activeRoutine.moves.map((m, i) => {
                const isCurrent = i === moveIndex;
                const isDone = i < moveIndex;
                return (
                  <button
                    key={i}
                    onClick={() => {
                      setRunning(false);
                      setMoveIndex(i);
                      setSecondsLeft(m.durationSec);
                    }}
                    className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-sm transition ${
                      isCurrent
                        ? 'border-[#244C3B] bg-[#E6ECE3]/60 font-semibold text-[#244C3B]'
                        : isDone
                        ? 'border-[#EAEAE4] bg-[#F8F7F3] text-[#858980] line-through'
                        : 'border-[#EAEAE4] bg-white text-[#252824]'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      {isDone && <CheckCircle2 className="h-4 w-4 text-[#244C3B]" />}
                      <span>{m.name}</span>
                    </span>
                    <span className="text-xs text-[#858980]">{m.durationSec}s</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
