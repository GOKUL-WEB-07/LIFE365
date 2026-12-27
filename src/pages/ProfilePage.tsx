import { useState, useRef } from 'react';
import { Download, Upload, FileSpreadsheet, Trash2, Save, ShieldCheck } from 'lucide-react';
import { db } from '../database/db';
import { seedDatabaseIfNeeded } from '../database/seed';
import type { UserProfile } from '../types';
import { nowIso } from '../utils/date';
import {
  exportAllDataAsJSON,
  importDataFromJSON,
  downloadCSVReport,
  resetAllAppData,
} from '../services/backup';
import { usePreferences } from '../hooks/usePreferences';
import { ConfirmDialog } from '../components/ConfirmDialog';

interface ProfilePageProps {
  profile: UserProfile | null;
  onProfileUpdated: () => void;
  onNotify: (text: string, type?: 'success' | 'error') => void;
}

export function ProfilePage({ profile, onProfileUpdated, onNotify }: ProfilePageProps) {
  const { prefs, updatePref } = usePreferences();
  const [name, setName] = useState(profile?.name ?? 'Friend');
  const [startDate, setStartDate] = useState(profile?.startDate ?? '2027-01-01');
  const [heightCm, setHeightCm] = useState(String(profile?.heightCm ?? 175));
  const [targetWeightKg, setTargetWeightKg] = useState(String(profile?.targetWeightKg ?? 70));
  const [vision, setVision] = useState(profile?.personalVision ?? '');
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const ts = nowIso();
    await db.userProfile.put({
      id: 'default',
      name: name.trim() || 'Friend',
      tagline: 'Your Life. Your Goals. Every Day Counts.',
      startDate,
      timezone: prefs.timezone || 'Asia/Kolkata',
      heightCm: Number(heightCm) || undefined,
      targetWeightKg: Number(targetWeightKg) || undefined,
      personalVision: vision.trim(),
      createdAt: profile?.createdAt ?? ts,
      updatedAt: ts,
    });
    onNotify('Profile saved');
    onProfileUpdated();
  };

  const handleExportJSON = async () => {
    await exportAllDataAsJSON();
    onNotify('JSON backup downloaded');
  };

  const handleImportJSON = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const res = await importDataFromJSON(file);
      onNotify(`Restored ${res.totalRecords} records across ${res.importedTables} tables`);
      onProfileUpdated();
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to import backup', 'error');
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleReset = async () => {
    await resetAllAppData();
    await seedDatabaseIfNeeded();
    onNotify('Application data reset to defaults');
    onProfileUpdated();
  };

  return (
    <div className="animate-fade-in space-y-6">
      <div>
        <h1 className="font-display text-3xl font-semibold tracking-tight text-[#252824]">
          Profile & Settings
        </h1>
        <p className="mt-1 text-sm text-[#858980]">
          100% local-first. Your data lives exclusively on this device.
        </p>
      </div>

      {/* Personal Profile */}
      <form onSubmit={saveProfile} className="card-surface space-y-4 p-5 sm:p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-[#252824]">Personal Profile</h2>
          <span className="inline-flex items-center gap-1 rounded-full bg-[#E6ECE3] px-2.5 py-1 text-[11px] font-medium text-[#244C3B]">
            <ShieldCheck className="h-3.5 w-3.5" /> Local Only
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-[#252824]">Display Name</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-[#EAEAE4] bg-[#F8F7F3] px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[#252824]">Journey Start Date</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full rounded-xl border border-[#EAEAE4] bg-[#F8F7F3] px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[#252824]">Height (cm)</label>
            <input
              type="number"
              value={heightCm}
              onChange={(e) => setHeightCm(e.target.value)}
              className="w-full rounded-xl border border-[#EAEAE4] bg-[#F8F7F3] px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[#252824]">Target Weight (kg)</label>
            <input
              type="number"
              step="0.1"
              value={targetWeightKg}
              onChange={(e) => setTargetWeightKg(e.target.value)}
              className="w-full rounded-xl border border-[#EAEAE4] bg-[#F8F7F3] px-3.5 py-2.5 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-[#252824]">Personal Vision</label>
          <textarea
            rows={2}
            value={vision}
            onChange={(e) => setVision(e.target.value)}
            className="w-full resize-none rounded-xl border border-[#EAEAE4] bg-[#F8F7F3] px-3.5 py-2 text-sm"
          />
        </div>

        <button
          type="submit"
          className="inline-flex items-center gap-2 rounded-xl bg-[#244C3B] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#2E614B]"
        >
          <Save className="h-4 w-4" /> Save Profile
        </button>
      </form>

      {/* Preferences */}
      <section className="card-surface space-y-4 p-5 sm:p-6">
        <h2 className="text-base font-semibold text-[#252824]">Preferences</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-[#858980]">Weight Unit</label>
            <select
              value={prefs.weightUnit}
              onChange={(e) => updatePref('weightUnit', e.target.value as 'kg' | 'lb')}
              className="w-full rounded-xl border border-[#EAEAE4] bg-[#F8F7F3] px-3 py-2 text-sm"
            >
              <option value="kg">Kilograms (kg)</option>
              <option value="lb">Pounds (lb)</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[#858980]">Height Unit</label>
            <select
              value={prefs.heightUnit}
              onChange={(e) => updatePref('heightUnit', e.target.value as 'cm' | 'ft')}
              className="w-full rounded-xl border border-[#EAEAE4] bg-[#F8F7F3] px-3 py-2 text-sm"
            >
              <option value="cm">Centimetres (cm)</option>
              <option value="ft">Feet / Inches</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[#858980]">Week Starts On</label>
            <select
              value={prefs.weekStart}
              onChange={(e) => updatePref('weekStart', e.target.value as 'monday' | 'sunday')}
              className="w-full rounded-xl border border-[#EAEAE4] bg-[#F8F7F3] px-3 py-2 text-sm"
            >
              <option value="monday">Monday</option>
              <option value="sunday">Sunday</option>
            </select>
          </div>
        </div>
      </section>

      {/* Data Management & Backup */}
      <section className="card-surface space-y-4 p-5 sm:p-6">
        <h2 className="text-base font-semibold text-[#252824]">Backup & Data Management</h2>
        <div className="flex flex-wrap gap-3">
          <button
            onClick={handleExportJSON}
            className="inline-flex items-center gap-2 rounded-xl bg-[#244C3B] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#2E614B]"
          >
            <Download className="h-4 w-4" /> Export JSON Backup
          </button>
          <button
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 rounded-xl border border-[#EAEAE4] bg-white px-4 py-2.5 text-sm font-medium text-[#252824] hover:bg-[#F8F7F3]"
          >
            <Upload className="h-4 w-4" /> Restore JSON Backup
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleImportJSON}
            className="hidden"
          />
        </div>

        <div className="pt-2">
          <div className="mb-2 text-xs font-medium text-[#858980]">Download CSV Reports</div>
          <div className="flex flex-wrap gap-2">
            {(['goals', 'habits', 'tasks', 'healthMetrics', 'sleepLogs', 'journalEntries', 'travelRecords'] as const).map((tbl) => (
              <button
                key={tbl}
                onClick={() => {
                  downloadCSVReport(tbl);
                  onNotify(`Downloaded ${tbl} CSV`);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#EAEAE4] bg-[#F8F7F3] px-3 py-1.5 text-xs font-medium text-[#252824] hover:border-[#A7B7A0]"
              >
                <FileSpreadsheet className="h-3.5 w-3.5 text-[#244C3B]" /> {tbl}
              </button>
            ))}
          </div>
        </div>

        <div className="border-t border-[#EAEAE4] pt-4">
          <button
            onClick={() => setResetConfirmOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-xs font-semibold text-red-700 hover:bg-red-100"
          >
            <Trash2 className="h-3.5 w-3.5" /> Reset Application Data
          </button>
        </div>
      </section>

      <ConfirmDialog
        open={resetConfirmOpen}
        onClose={() => setResetConfirmOpen(false)}
        onConfirm={handleReset}
        title="Reset All Data?"
        message="This will erase all your local LIFE 365 records and restore the default 2027 starter goals. Please export a JSON backup first."
        confirmLabel="Yes, Reset Data"
      />
    </div>
  );
}
