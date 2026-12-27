import { useState, useEffect, useCallback } from 'react';
import type { User } from 'firebase/auth';
import { db, requestPersistentStorage } from './database/db';
import { seedDatabaseIfNeeded } from './database/seed';
import type { UserProfile } from './types';
import { getLocalDateString, getJourneyDay } from './utils/date';
import { AppLayout, type NavTab } from './layouts/AppLayout';
import { TodayPage } from './pages/TodayPage';
import { GoalsPage } from './pages/GoalsPage';
import { ProgressPage } from './pages/ProgressPage';
import { JournalPage } from './pages/JournalPage';
import { ProfilePage } from './pages/ProfilePage';
import { HabitsPage } from './pages/HabitsPage';
import { HealthPage } from './pages/HealthPage';
import { RoutinesPage } from './pages/RoutinesPage';
import { TravelPage } from './pages/TravelPage';
import { ExercisesPage } from './pages/ExercisesPage';
import { RecipesPage } from './pages/RecipesPage';
import { ToastContainer, type ToastMessage } from './components/Toast';
import type { SyncStatus } from './components/SyncStatusBadge';
import { isFirebaseConfigured } from './firebase/config';
import { startRealtimeSync, subscribeAuth } from './services/syncService';

export function App() {
  const [ready, setReady] = useState(false);
  const [activeTab, setActiveTab] = useState<NavTab>('today');
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>(
    typeof navigator !== 'undefined' && !navigator.onLine ? 'offline' : 'offline'
  );

  const notify = useCallback((text: string, type: 'success' | 'error' = 'success') => {
    const id = `${Date.now()}_${Math.random()}`;
    setToasts((prev) => [...prev, { id, type, text }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  }, []);

  const loadProfile = useCallback(async () => {
    const p = await db.userProfile.get('default');
    setProfile(p ?? null);
  }, []);

  useEffect(() => {
    (async () => {
      await seedDatabaseIfNeeded();
      await requestPersistentStorage();
      await loadProfile();
      setReady(true);
    })();
  }, [loadProfile]);

  useEffect(() => {
    if (!isFirebaseConfigured) {
      setSyncStatus('offline');
      return;
    }
    const unsubAuth = subscribeAuth((user) => {
      setAuthUser(user);
      if (!user) {
        setSyncStatus('offline');
      }
    });
    return unsubAuth;
  }, []);

  useEffect(() => {
    if (!authUser || !isFirebaseConfigured) return;
    const stopSync = startRealtimeSync(authUser.uid, setSyncStatus);
    return stopSync;
  }, [authUser]);

  const today = getLocalDateString(new Date(), profile?.timezone || 'Asia/Kolkata');
  const journey = getJourneyDay(today, profile?.startDate || '2027-01-01');

  if (!ready) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center bg-[#F8F7F3] text-[#244C3B]">
        <div className="font-display text-3xl font-semibold tracking-tight">LIFE 365</div>
        <p className="mt-2 text-xs text-[#858980]">Loading your personal operating system...</p>
      </div>
    );
  }

  return (
    <AppLayout
      activeTab={activeTab}
      onTabChange={setActiveTab}
      dayLabel={journey.label}
      syncStatus={syncStatus}
    >
      {activeTab === 'today' && (
        <TodayPage
          today={today}
          dayLabel={journey.label}
          profile={profile}
          onNotify={notify}
          onOpenSubView={(v) => setActiveTab(v)}
        />
      )}
      {activeTab === 'habits' && (
        <HabitsPage today={today} onBack={() => setActiveTab('today')} onNotify={notify} />
      )}
      {activeTab === 'health' && (
        <HealthPage today={today} profile={profile} onBack={() => setActiveTab('today')} onNotify={notify} />
      )}
      {activeTab === 'routines' && (
        <RoutinesPage onBack={() => setActiveTab('today')} onNotify={notify} />
      )}
      {activeTab === 'exercises' && <ExercisesPage onNotify={notify} />}
      {activeTab === 'recipes' && <RecipesPage today={today} onNotify={notify} />}
      {activeTab === 'travel' && (
        <TravelPage onBack={() => setActiveTab('today')} onNotify={notify} />
      )}
      {activeTab === 'goals' && <GoalsPage onNotify={notify} />}
      {activeTab === 'progress' && <ProgressPage today={today} />}
      {activeTab === 'journal' && <JournalPage today={today} onNotify={notify} />}
      {activeTab === 'profile' && (
        <ProfilePage profile={profile} onProfileUpdated={loadProfile} onNotify={notify} />
      )}
      <ToastContainer
        toasts={toasts}
        onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
      />
    </AppLayout>
  );
}

export default App;
