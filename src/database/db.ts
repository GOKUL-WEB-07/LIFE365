import Dexie, { type Table } from 'dexie';
import type {
  UserProfile,
  LifeArea,
  Goal,
  Milestone,
  Habit,
  HabitSchedule,
  Task,
  DailyLog,
  NutritionLog,
  HealthMetric,
  SleepLog,
  JournalEntry,
  TravelRecord,
  Review,
  Reminder,
  Attachment,
  AppSetting,
  RoutineItem,
} from '../types';

export class Life365Database extends Dexie {
  userProfile!: Table<UserProfile, string>;
  lifeAreas!: Table<LifeArea, string>;
  goals!: Table<Goal, string>;
  milestones!: Table<Milestone, string>;
  habits!: Table<Habit, string>;
  habitSchedules!: Table<HabitSchedule, string>;
  tasks!: Table<Task, string>;
  dailyLogs!: Table<DailyLog, string>;
  nutritionLogs!: Table<NutritionLog, string>;
  healthMetrics!: Table<HealthMetric, string>;
  sleepLogs!: Table<SleepLog, string>;
  journalEntries!: Table<JournalEntry, string>;
  travelRecords!: Table<TravelRecord, string>;
  reviews!: Table<Review, string>;
  reminders!: Table<Reminder, string>;
  attachments!: Table<Attachment, string>;
  appSettings!: Table<AppSetting, string>;
  routineItems!: Table<RoutineItem, string>;

  constructor() {
    super('life365_db');

    this.version(1).stores({
      userProfile: 'id',
      lifeAreas: 'id, name, order',
      goals: 'id, areaId, status, priority, isArchived, targetDate',
      milestones: 'id, goalId, completed, order',
      habits: 'id, areaId, goalId, status, frequency',
      habitSchedules: 'id, habitId, date, [habitId+date], status',
      tasks: 'id, dueDate, status, priority, goalId, areaId',
      dailyLogs: 'id, &date',
      nutritionLogs: 'id, date, mealType',
      healthMetrics: 'id, date, type, [type+date]',
      sleepLogs: 'id, &date',
      journalEntries: 'id, date, type',
      travelRecords: 'id, status, plannedDate',
      reviews: 'id, period, periodKey',
      reminders: 'id, enabled, relatedType',
      attachments: 'id, entityType, entityId',
      appSettings: 'key',
      routineItems: 'id, routineType, routineName, order, isActive',
    });
  }
}

export const db = new Life365Database();

export async function requestPersistentStorage(): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.storage && navigator.storage.persist) {
    try {
      return await navigator.storage.persist();
    } catch {
      return false;
    }
  }
  return false;
}
