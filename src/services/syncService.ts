import {
  collection,
  doc,
  getDoc,
  onSnapshot,
  setDoc,
  type Unsubscribe,
} from 'firebase/firestore';
import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import { auth, firestore, isFirebaseConfigured } from '../firebase/config';
import { db } from '../database/db';
import type { SyncStatus } from '../components/SyncStatusBadge';

/** All 17+ LIFE 365 entities synchronized per authenticated user UID */
export const SYNC_COLLECTIONS = [
  'userProfile',
  'lifeAreas',
  'goals',
  'milestones',
  'habits',
  'habitSchedules',
  'tasks',
  'dailyLogs',
  'nutritionLogs',
  'healthMetrics',
  'sleepLogs',
  'journalEntries',
  'travelRecords',
  'reviews',
  'reminders',
  'appSettings',
  'routineItems',
] as const;

type SyncCollectionName = (typeof SYNC_COLLECTIONS)[number];

interface SyncRecord {
  id?: string;
  key?: string;
  updatedAt?: string;
  [k: string]: unknown;
}

function getRecordId(collectionName: SyncCollectionName, record: SyncRecord): string | null {
  if (collectionName === 'appSettings') return record.key ?? null;
  return record.id ?? null;
}

function isNewer(candidateTs?: string, existingTs?: string): boolean {
  if (!candidateTs) return false;
  if (!existingTs) return true;
  return new Date(candidateTs).getTime() > new Date(existingTs).getTime();
}

export function subscribeAuth(cb: (user: User | null) => void): () => void {
  if (!auth) {
    cb(null);
    return () => {};
  }
  return onAuthStateChanged(auth, cb);
}

export async function signInWithEmail(email: string, password: string): Promise<User> {
  if (!auth) throw new Error('Firebase is not configured. Add VITE_FIREBASE_* keys to .env');
  const cred = await signInWithEmailAndPassword(auth, email, password);
  return cred.user;
}

export async function signUpWithEmail(email: string, password: string): Promise<User> {
  if (!auth) throw new Error('Firebase is not configured. Add VITE_FIREBASE_* keys to .env');
  const cred = await createUserWithEmailAndPassword(auth, email, password);
  return cred.user;
}

export async function signInWithGoogle(): Promise<User> {
  if (!auth) throw new Error('Firebase is not configured. Add VITE_FIREBASE_* keys to .env');
  const provider = new GoogleAuthProvider();
  const cred = await signInWithPopup(auth, provider);
  return cred.user;
}

export async function signOutUser(): Promise<void> {
  if (!auth) return;
  await signOut(auth);
}

/**
 * Safely migrates existing local IndexedDB records into Firestore under users/{uid}/...
 * Uses updatedAt comparison so newer cloud data is NEVER silently overwritten by older local data.
 */
export async function migrateLocalToCloud(
  uid: string,
  onStatus?: (status: SyncStatus) => void
): Promise<{ uploaded: number; skippedNewerInCloud: number }> {
  if (!firestore || !isFirebaseConfigured) {
    throw new Error('Firebase is not configured.');
  }
  if (!navigator.onLine) {
    onStatus?.('offline');
    throw new Error('You are currently offline. Changes will sync when reconnected.');
  }

  onStatus?.('syncing');
  let uploaded = 0;
  let skippedNewerInCloud = 0;

  try {
    for (const colName of SYNC_COLLECTIONS) {
      const localRecords = (await db.table(colName).toArray()) as SyncRecord[];
      for (const rec of localRecords) {
        const docId = getRecordId(colName, rec);
        if (!docId) continue;

        const ref = doc(firestore, 'users', uid, colName, docId);
        const snap = await getDoc(ref);
        if (snap.exists()) {
          const cloudData = snap.data() as SyncRecord;
          if (!isNewer(rec.updatedAt, cloudData.updatedAt)) {
            // Cloud copy is equal or newer — do NOT overwrite it
            if (isNewer(cloudData.updatedAt, rec.updatedAt)) {
              await db.table(colName).put(cloudData);
            }
            skippedNewerInCloud++;
            continue;
          }
        }

        await setDoc(ref, {
          ...rec,
          updatedAt: rec.updatedAt || new Date().toISOString(),
        });
        uploaded++;
      }
    }
    onStatus?.('synced');
    return { uploaded, skippedNewerInCloud };
  } catch (err) {
    console.error('Migration error:', err);
    onStatus?.('error');
    throw err;
  }
}

/**
 * Starts real-time Firestore listeners for all 17 collections under users/{uid}.
 * Only applies incoming cloud updates if their updatedAt is newer than the local record.
 */
export function startRealtimeSync(
  uid: string,
  onStatus: (status: SyncStatus) => void
): () => void {
  if (!firestore || !isFirebaseConfigured) {
    onStatus('offline');
    return () => {};
  }

  const unsubs: Unsubscribe[] = [];
  onStatus(navigator.onLine ? 'syncing' : 'offline');

  for (const colName of SYNC_COLLECTIONS) {
    const colRef = collection(firestore, 'users', uid, colName);
    const unsub = onSnapshot(
      colRef,
      { includeMetadataChanges: true },
      async (snapshot) => {
        if (snapshot.metadata.fromCache && !navigator.onLine) {
          onStatus('offline');
        } else if (snapshot.metadata.hasPendingWrites) {
          onStatus('syncing');
        } else {
          onStatus('synced');
        }

        for (const change of snapshot.docChanges()) {
          if (change.type === 'added' || change.type === 'modified') {
            const cloudRec = change.doc.data() as SyncRecord;
            const docId = getRecordId(colName, cloudRec);
            if (!docId) continue;

            const localRec = (await db.table(colName).get(docId)) as SyncRecord | undefined;
            if (!localRec || isNewer(cloudRec.updatedAt, localRec.updatedAt)) {
              await db.table(colName).put(cloudRec);
            }
          }
        }
      },
      (error) => {
        console.error(`Sync error on ${colName}:`, error);
        onStatus('error');
      }
    );
    unsubs.push(unsub);
  }

  const handleOnline = () => onStatus('syncing');
  const handleOffline = () => onStatus('offline');
  window.addEventListener('online', handleOnline);
  window.addEventListener('offline', handleOffline);

  return () => {
    unsubs.forEach((u) => u());
    window.removeEventListener('online', handleOnline);
    window.removeEventListener('offline', handleOffline);
  };
}
