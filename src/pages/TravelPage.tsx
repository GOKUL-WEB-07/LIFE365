import { useState, useEffect, useCallback } from 'react';
import { ArrowLeft, Plus, MapPin, Trash2 } from 'lucide-react';
import { db } from '../database/db';
import type { TravelRecord } from '../types';
import { generateId, nowIso, formatShortDate } from '../utils/date';
import { Modal } from '../components/Modal';

interface TravelPageProps {
  onBack: () => void;
  onNotify: (text: string, type?: 'success' | 'error') => void;
}

export function TravelPage({ onBack, onNotify }: TravelPageProps) {
  const [trips, setTrips] = useState<TravelRecord[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [destination, setDestination] = useState('');
  const [location, setLocation] = useState('');
  const [plannedDate, setPlannedDate] = useState('2027-06-01');
  const [budget, setBudget] = useState('15000');
  const [savedAmount, setSavedAmount] = useState('0');
  const [status, setStatus] = useState<TravelRecord['status']>('planned');
  const [notes, setNotes] = useState('');

  const loadData = useCallback(async () => {
    const all = await db.travelRecords.orderBy('plannedDate').toArray();
    setTrips(all);
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const addTrip = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!destination.trim()) return;
    const ts = nowIso();
    await db.travelRecords.put({
      id: generateId('tr'),
      destination: destination.trim(),
      location: location.trim() || 'Outside Chennai',
      plannedDate,
      budget: Number(budget) || 0,
      savedAmount: Number(savedAmount) || 0,
      status,
      notes: notes.trim(),
      photoIds: [],
      createdAt: ts,
      updatedAt: ts,
    });
    setModalOpen(false);
    setDestination('');
    setLocation('');
    setNotes('');
    onNotify('Trip added');
    await loadData();
  };

  const cycleStatus = async (trip: TravelRecord) => {
    const next: TravelRecord['status'] =
      trip.status === 'planned' ? 'booked' : trip.status === 'booked' ? 'completed' : 'planned';
    await db.travelRecords.update(trip.id, { status: next, updatedAt: nowIso() });
    await loadData();
  };

  const deleteTrip = async (id: string) => {
    await db.travelRecords.delete(id);
    onNotify('Trip removed');
    await loadData();
  };

  const completedCount = trips.filter((t) => t.status === 'completed').length;

  return (
    <div className="animate-fade-in space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="rounded-xl border border-[#EAEAE4] bg-white p-2 text-[#252824] hover:bg-[#F8F7F3]"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div>
            <h1 className="font-display text-2xl font-semibold text-[#252824] sm:text-3xl">
              Travel Tracker
            </h1>
            <p className="text-xs text-[#858980]">
              2027 Goal: {completedCount}/3 trips outside Chennai completed.
            </p>
          </div>
        </div>
        <button
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#244C3B] px-3.5 py-2 text-sm font-medium text-white"
        >
          <Plus className="h-4 w-4" /> Add Trip
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {trips.map((trip) => {
          const pct = trip.budget > 0 ? Math.min(100, Math.round((trip.savedAmount / trip.budget) * 100)) : 0;
          return (
            <div key={trip.id} className="card-surface flex flex-col justify-between p-5">
              <div>
                <div className="flex items-center justify-between">
                  <button
                    onClick={() => cycleStatus(trip)}
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize ${
                      trip.status === 'completed'
                        ? 'bg-[#244C3B] text-white'
                        : trip.status === 'booked'
                        ? 'bg-[#E6ECE3] text-[#244C3B]'
                        : 'bg-[#F8F7F3] text-[#858980]'
                    }`}
                  >
                    {trip.status}
                  </button>
                  <button
                    onClick={() => deleteTrip(trip.id)}
                    className="rounded-lg p-1 text-[#858980] hover:bg-red-50 hover:text-red-700"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
                <h3 className="mt-3 text-base font-semibold text-[#252824]">
                  {trip.destination}
                </h3>
                <p className="mt-1 flex items-center gap-1 text-xs text-[#858980]">
                  <MapPin className="h-3.5 w-3.5" /> {trip.location}
                </p>
                <p className="mt-1 text-xs text-[#858980]">
                  Planned: {formatShortDate(trip.plannedDate)}
                </p>
              </div>
              <div className="mt-4">
                <div className="mb-1 flex justify-between text-xs">
                  <span className="text-[#858980]">Savings</span>
                  <span className="font-semibold text-[#244C3B]">
                    ₹{trip.savedAmount.toLocaleString()} / ₹{trip.budget.toLocaleString()}
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-[#EAEAE4]">
                  <div
                    className="h-full rounded-full bg-[#244C3B]"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Plan a Trip">
        <form onSubmit={addTrip} className="space-y-4">
          <input
            required
            value={destination}
            onChange={(e) => setDestination(e.target.value)}
            placeholder="Destination name"
            className="w-full rounded-xl border border-[#EAEAE4] bg-[#F8F7F3] px-3.5 py-2.5 text-sm"
          />
          <input
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="Location (e.g., Munnar, Kerala)"
            className="w-full rounded-xl border border-[#EAEAE4] bg-[#F8F7F3] px-3.5 py-2.5 text-sm"
          />
          <div className="grid grid-cols-2 gap-3">
            <input
              type="date"
              value={plannedDate}
              onChange={(e) => setPlannedDate(e.target.value)}
              className="rounded-xl border border-[#EAEAE4] bg-[#F8F7F3] px-3 py-2 text-sm"
            />
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as TravelRecord['status'])}
              className="rounded-xl border border-[#EAEAE4] bg-[#F8F7F3] px-3 py-2 text-sm"
            >
              <option value="planned">Planned</option>
              <option value="booked">Booked</option>
              <option value="completed">Completed</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <input
              type="number"
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              placeholder="Budget (₹)"
              className="rounded-xl border border-[#EAEAE4] bg-[#F8F7F3] px-3 py-2 text-sm"
            />
            <input
              type="number"
              value={savedAmount}
              onChange={(e) => setSavedAmount(e.target.value)}
              placeholder="Saved (₹)"
              className="rounded-xl border border-[#EAEAE4] bg-[#F8F7F3] px-3 py-2 text-sm"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-xl border border-[#EAEAE4] px-4 py-2 text-sm"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-[#244C3B] px-4 py-2 text-sm font-medium text-white"
            >
              Save Trip
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
