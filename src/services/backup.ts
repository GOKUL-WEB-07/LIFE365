import { db } from '../database/db';

const TABLE_NAMES = [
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

export interface BackupPayload {
  app: 'LIFE 365';
  version: number;
  exportedAt: string;
  data: Record<string, unknown[]>;
}

export async function exportAllDataAsJSON(): Promise<void> {
  const data: Record<string, unknown[]> = {};
  for (const name of TABLE_NAMES) {
    data[name] = await db.table(name).toArray();
  }

  const payload: BackupPayload = {
    app: 'LIFE 365',
    version: 1,
    exportedAt: new Date().toISOString(),
    data,
  };

  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `life365-backup-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export async function importDataFromJSON(file: File): Promise<{ importedTables: number; totalRecords: number }> {
  const text = await file.text();
  const parsed = JSON.parse(text) as BackupPayload;

  if (!parsed || parsed.app !== 'LIFE 365' || !parsed.data || typeof parsed.data !== 'object') {
    throw new Error('Invalid LIFE 365 backup file.');
  }

  let importedTables = 0;
  let totalRecords = 0;

  await db.transaction('rw', TABLE_NAMES.map((n) => db.table(n)), async () => {
    for (const name of TABLE_NAMES) {
      const records = parsed.data[name];
      if (Array.isArray(records)) {
        const table = db.table(name);
        await table.clear();
        if (records.length > 0) {
          await table.bulkPut(records);
          totalRecords += records.length;
        }
        importedTables++;
      }
    }
  });

  return { importedTables, totalRecords };
}

function toCSV(rows: Record<string, unknown>[]): string {
  if (rows.length === 0) return '';
  const headers = Object.keys(rows[0]);
  const escapeCell = (val: unknown) => {
    const str = val === null || val === undefined ? '' : typeof val === 'object' ? JSON.stringify(val) : String(val);
    return `"${str.replace(/"/g, '""')}"`;
  };
  const lines = [
    headers.join(','),
    ...rows.map((r) => headers.map((h) => escapeCell(r[h])).join(',')),
  ];
  return lines.join('\n');
}

export async function downloadCSVReport(tableName: 'goals' | 'habits' | 'habitSchedules' | 'tasks' | 'healthMetrics' | 'sleepLogs' | 'nutritionLogs' | 'journalEntries' | 'travelRecords'): Promise<void> {
  const rows = await db.table(tableName).toArray();
  const csv = toCSV(rows as Record<string, unknown>[]);
  const blob = new Blob([csv || 'No records yet'], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `life365-${tableName}-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export async function resetAllAppData(): Promise<void> {
  await db.transaction('rw', db.tables, async () => {
    for (const table of db.tables) {
      await table.clear();
    }
  });
}
