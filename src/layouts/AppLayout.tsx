import { useState, type ReactNode } from 'react';
import {
  Sun,
  Target,
  BarChart3,
  BookOpen,
  User,
  Leaf,
  Repeat,
  Clock,
  HeartPulse,
  Compass,
  Dumbbell,
  Utensils,
  Menu,
  X,
} from 'lucide-react';
import { SyncStatusBadge, type SyncStatus } from '../components/SyncStatusBadge';

export type NavTab =
  | 'today'
  | 'goals'
  | 'habits'
  | 'routines'
  | 'health'
  | 'exercises'
  | 'recipes'
  | 'travel'
  | 'progress'
  | 'journal'
  | 'profile';

interface AppLayoutProps {
  activeTab: NavTab;
  onTabChange: (tab: NavTab) => void;
  dayLabel: string;
  syncStatus: SyncStatus;
  children: ReactNode;
}

const SIDEBAR_ITEMS: { id: NavTab; label: string; icon: typeof Sun }[] = [
  { id: 'today', label: 'Today Tasks', icon: Sun },
  { id: 'habits', label: 'Habits', icon: Repeat },
  { id: 'routines', label: 'Routines', icon: Clock },
  { id: 'health', label: 'Health', icon: HeartPulse },
  { id: 'exercises', label: 'Exercises', icon: Dumbbell },
  { id: 'recipes', label: 'Breakfast Recipes', icon: Utensils },
  { id: 'travel', label: 'Travel', icon: Compass },
  { id: 'goals', label: 'Goals', icon: Target },
  { id: 'progress', label: 'Progress', icon: BarChart3 },
  { id: 'journal', label: 'Journal', icon: BookOpen },
  { id: 'profile', label: 'Profile', icon: User },
];

const MOBILE_BOTTOM_ITEMS: { id: NavTab; label: string; icon: typeof Sun }[] = [
  { id: 'today', label: 'Today', icon: Sun },
  { id: 'goals', label: 'Goals', icon: Target },
  { id: 'progress', label: 'Progress', icon: BarChart3 },
  { id: 'journal', label: 'Journal', icon: BookOpen },
  { id: 'profile', label: 'Profile', icon: User },
];

export function AppLayout({ activeTab, onTabChange, dayLabel, syncStatus, children }: AppLayoutProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSelect = (id: NavTab) => {
    onTabChange(id);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-dvh bg-[#F8F7F3] text-[#252824]">
      {/* Desktop Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-[#EAEAE4] bg-[#FFFFFF] md:flex">
        <div className="flex items-center gap-3 border-b border-[#EAEAE4] px-6 py-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#244C3B] text-[#F8F7F3]">
            <Leaf className="h-5 w-5" />
          </div>
          <div>
            <div className="font-display text-lg font-semibold tracking-tight text-[#252824]">
              LIFE 365
            </div>
            <div className="text-[11px] font-medium text-[#858980]">
              Every Day Counts
            </div>
          </div>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {SIDEBAR_ITEMS.map(({ id, label, icon: Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                onClick={() => handleSelect(id)}
                className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                  active
                    ? 'bg-[#244C3B] text-[#F8F7F3] shadow-sm'
                    : 'text-[#858980] hover:bg-[#F8F7F3] hover:text-[#252824]'
                }`}
              >
                <Icon className="h-[18px] w-[18px]" />
                <span>{label}</span>
              </button>
            );
          })}
        </nav>

        <div className="border-t border-[#EAEAE4] p-4">
          <div className="rounded-xl bg-[#F8F7F3] p-3.5">
            <div className="flex items-center justify-between gap-2">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#858980]">
                2027 Journey
              </div>
              <SyncStatusBadge status={syncStatus} />
            </div>
            <div className="mt-1.5 text-sm font-semibold text-[#244C3B]">{dayLabel}</div>
            <div className="mt-1 text-xs text-[#858980]">Consistency over perfection.</div>
          </div>
        </div>
      </aside>

      {/* Mobile Top Header */}
      <header className="sticky top-0 z-20 flex items-center justify-between border-b border-[#EAEAE4] bg-[#FFFFFF]/95 px-4 py-3 backdrop-blur md:hidden">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#244C3B] text-[#F8F7F3]">
            <Leaf className="h-4 w-4" />
          </div>
          <span className="font-display text-base font-semibold text-[#252824]">LIFE 365</span>
        </div>
        <div className="flex items-center gap-2">
          <SyncStatusBadge status={syncStatus} compact />
          <button
            onClick={() => setMobileMenuOpen((o) => !o)}
            className="rounded-lg border border-[#EAEAE4] p-2 text-[#252824]"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </header>

      {/* Mobile Slide-down Menu */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-[#252824]/40 md:hidden"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div
            className="animate-fade-in absolute right-0 top-0 h-full w-64 overflow-y-auto border-l border-[#EAEAE4] bg-[#FFFFFF] p-4 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <span className="font-display text-lg font-semibold text-[#252824]">Menu</span>
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg p-1.5 text-[#858980]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-1">
              {SIDEBAR_ITEMS.map(({ id, label, icon: Icon }) => {
                const active = activeTab === id;
                return (
                  <button
                    key={id}
                    onClick={() => handleSelect(id)}
                    className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                      active
                        ? 'bg-[#244C3B] text-[#F8F7F3]'
                        : 'text-[#858980] hover:bg-[#F8F7F3] hover:text-[#252824]'
                    }`}
                  >
                    <Icon className="h-[18px] w-[18px]" />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="min-h-dvh pb-24 md:pl-64 md:pb-10">
        <div className="mx-auto max-w-5xl px-4 py-5 sm:px-6 lg:px-8 lg:py-8">
          {children}
        </div>
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="pb-safe fixed inset-x-0 bottom-0 z-30 border-t border-[#EAEAE4] bg-[#FFFFFF]/95 backdrop-blur md:hidden">
        <div className="mx-auto grid max-w-lg grid-cols-5">
          {MOBILE_BOTTOM_ITEMS.map(({ id, label, icon: Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                onClick={() => handleSelect(id)}
                className={`flex flex-col items-center justify-center gap-1 py-2.5 text-[11px] font-medium transition ${
                  active ? 'text-[#244C3B]' : 'text-[#858980]'
                }`}
              >
                <div
                  className={`flex h-7 w-11 items-center justify-center rounded-full transition ${
                    active ? 'bg-[#E6ECE3]' : ''
                  }`}
                >
                  <Icon className={`h-[18px] w-[18px] ${active ? 'stroke-[2.25]' : ''}`} />
                </div>
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
