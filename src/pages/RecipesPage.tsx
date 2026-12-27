import { useState } from 'react';
import { Search, Clock, Utensils, Plus } from 'lucide-react';
import { BREAKFAST_RECIPES, type BreakfastRecipe } from '../data/recipes';
import { db } from '../database/db';
import { generateId, nowIso } from '../utils/date';
import { Modal } from '../components/Modal';

interface RecipesPageProps {
  today: string;
  onNotify: (text: string, type?: 'success' | 'error') => void;
}

const CATEGORIES = ['All', 'High Protein', 'South Indian', 'Quick & Easy', 'Oats & Bowls', 'Savory'] as const;

export function RecipesPage({ today, onNotify }: RecipesPageProps) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<string>('All');
  const [selected, setSelected] = useState<BreakfastRecipe | null>(null);

  const filtered = BREAKFAST_RECIPES.filter((r) => {
    if (category !== 'All' && r.category !== category) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        r.name.toLowerCase().includes(q) ||
        r.ingredients.some((i) => i.toLowerCase().includes(q))
      );
    }
    return true;
  });

  const logAsBreakfast = async (recipe: BreakfastRecipe) => {
    const ts = nowIso();
    await db.nutritionLogs.put({
      id: generateId('meal'),
      date: today,
      mealType: 'breakfast',
      description: recipe.name,
      calories: recipe.calories,
      proteinGrams: recipe.proteinGrams,
      notes: `Logged from Breakfast Recipes (${recipe.prepMin} min)`,
      createdAt: ts,
      updatedAt: ts,
    });

    const existing = await db.dailyLogs.where('date').equals(today).first();
    if (existing) {
      await db.dailyLogs.update(existing.id, {
        proteinGrams: (existing.proteinGrams || 0) + recipe.proteinGrams,
        updatedAt: ts,
      });
    } else {
      await db.dailyLogs.put({
        id: `log_${today}`,
        date: today,
        completedRoutineIds: [],
        dentalBrushedMorning: false,
        dentalBrushedNight: false,
        dentalFlossed: false,
        waterLitres: 0,
        proteinGrams: recipe.proteinGrams,
        hairCareDone: false,
        skinCareDone: false,
        reflection: '',
        createdAt: ts,
        updatedAt: ts,
      });
    }

    onNotify(`Logged "${recipe.name}" as today's breakfast`);
    setSelected(null);
  };

  return (
    <div className="animate-fade-in space-y-6">
      <div>
        <h1 className="font-display text-3xl font-semibold tracking-tight text-[#252824]">
          50 Morning Breakfast Recipes
        </h1>
        <p className="mt-1 text-sm text-[#858980]">
          Simple, healthy, everyday breakfasts. Tap any recipe for steps or log it to today.
        </p>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#858980]" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search recipes or ingredients (e.g., oats, eggs, idli, paneer)..."
          className="w-full rounded-xl border border-[#EAEAE4] bg-white py-2.5 pl-10 pr-4 text-sm focus:border-[#244C3B] focus:outline-none"
        />
      </div>

      {/* Category Pills */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {CATEGORIES.map((c) => (
          <button
            key={c}
            onClick={() => setCategory(c)}
            className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
              category === c
                ? 'bg-[#244C3B] text-white'
                : 'border border-[#EAEAE4] bg-white text-[#858980] hover:text-[#252824]'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="text-xs font-medium text-[#858980]">
        Showing {filtered.length} of {BREAKFAST_RECIPES.length} recipes
      </div>

      {/* Grid */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((r) => (
          <button
            key={r.id}
            onClick={() => setSelected(r)}
            className="card-surface flex flex-col justify-between p-4 text-left transition hover:border-[#A7B7A0]"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full bg-[#E6ECE3] px-2.5 py-0.5 text-[10px] font-semibold text-[#244C3B]">
                  {r.category}
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] text-[#858980]">
                  <Clock className="h-3 w-3" /> {r.prepMin}m
                </span>
              </div>
              <h3 className="mt-2.5 text-sm font-semibold text-[#252824]">{r.name}</h3>
            </div>
            <div className="mt-3 flex items-center gap-3 text-[11px] font-medium text-[#858980]">
              <span className="text-[#244C3B]">{r.proteinGrams}g protein</span>
              <span>·</span>
              <span>~{r.calories} kcal</span>
            </div>
          </button>
        ))}
      </div>

      {/* Recipe Detail Modal */}
      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.name ?? 'Recipe'}
        subtitle={
          selected
            ? `${selected.category} · ${selected.prepMin} min · ${selected.proteinGrams}g protein · ~${selected.calories} kcal`
            : ''
        }
      >
        {selected && (
          <div className="space-y-4">
            <div>
              <h4 className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#244C3B]">
                <Utensils className="h-3.5 w-3.5" /> Ingredients
              </h4>
              <ul className="list-disc space-y-1 pl-5 text-sm text-[#252824]">
                {selected.ingredients.map((ing, i) => (
                  <li key={i}>{ing}</li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="mb-1 text-xs font-semibold uppercase tracking-wider text-[#244C3B]">
                Simple Steps
              </h4>
              <p className="text-sm leading-relaxed text-[#252824]/90">{selected.steps}</p>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setSelected(null)}
                className="rounded-xl border border-[#EAEAE4] px-4 py-2 text-sm font-medium text-[#252824]"
              >
                Close
              </button>
              <button
                onClick={() => logAsBreakfast(selected)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#244C3B] px-4 py-2 text-sm font-medium text-white hover:bg-[#2E614B]"
              >
                <Plus className="h-4 w-4" /> Log as Breakfast
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
