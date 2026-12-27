export type Priority = 'low' | 'medium' | 'high';
export type GoalStatus = 'active' | 'paused' | 'completed' | 'archived';
export type HabitFrequency = 'daily' | 'weekly' | 'custom';
export type RoutineType = 'morning' | 'evening' | 'custom';
export type JournalType =
  | 'morning_pages'
  | 'evening_reflection'
  | 'daily_note'
  | 'gratitude'
  | 'weekly_review'
  | 'monthly_reflection';

export interface Timestamped {
  createdAt: string;
  updatedAt: string;
}

export interface UserProfile extends Timestamped {
  id: string;
  name: string;
  tagline: string;
  startDate: string; // YYYY-MM-DD (e.g. 2027-01-01)
  timezone: string; // Asia/Kolkata
  avatarAttachmentId?: string;
  heightCm?: number;
  targetWeightKg?: number;
  personalVision?: string;
}

export interface LifeArea extends Timestamped {
  id: string;
  name: string;
  description: string;
  color: string;
  icon: string;
  order: number;
  isDefault: boolean;
}

export interface Goal extends Timestamped {
  id: string;
  title: string;
  description: string;
  areaId: string;
  startDate: string;
  targetDate: string;
  priority: Priority;
  status: GoalStatus;
  progress: number; // 0 - 100
  targetValue?: number;
  currentValue?: number;
  unit?: string;
  notes: string;
  isArchived: boolean;
}

export interface Milestone extends Timestamped {
  id: string;
  goalId: string;
  title: string;
  dueDate?: string;
  completed: boolean;
  completedAt?: string;
  order: number;
}

export interface Habit extends Timestamped {
  id: string;
  name: string;
  description: string;
  areaId: string;
  goalId?: string;
  frequency: HabitFrequency;
  daysOfWeek: number[]; // 0=Sun..6=Sat
  startDate: string;
  targetPerWeek?: number;
  targetLabel?: string;
  reminderTime?: string; // HH:mm
  status: 'active' | 'archived';
}

export interface HabitSchedule extends Timestamped {
  id: string;
  habitId: string;
  date: string; // YYYY-MM-DD
  status: 'completed' | 'missed' | 'rest' | 'skipped';
  note?: string;
}

export interface Task extends Timestamped {
  id: string;
  title: string;
  description?: string;
  dueDate: string; // YYYY-MM-DD
  priority: Priority;
  status: 'todo' | 'done';
  completedAt?: string;
  goalId?: string;
  areaId?: string;
  notes?: string;
}

export interface RoutineItem extends Timestamped {
  id: string;
  routineName: string;
  routineType: RoutineType;
  time: string; // e.g. "05:00"
  title: string;
  notes?: string;
  order: number;
  isActive: boolean;
}

export interface DailyLog extends Timestamped {
  id: string;
  date: string; // YYYY-MM-DD
  mood?: number; // 1-5
  energy?: number; // 1-5
  reflection?: string;
  completedRoutineIds: string[];
  dentalBrushedMorning: boolean;
  dentalBrushedNight: boolean;
  dentalFlossed: boolean;
  waterLitres: number;
  proteinGrams: number;
  hairCareDone: boolean;
  skinCareDone: boolean;
}

export interface NutritionLog extends Timestamped {
  id: string;
  date: string; // YYYY-MM-DD
  mealType: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  description: string;
  calories?: number;
  proteinGrams?: number;
  notes?: string;
}

export interface HealthMetric extends Timestamped {
  id: string;
  date: string; // YYYY-MM-DD
  type: 'weight' | 'waist' | 'height' | 'hair_note' | 'skin_note' | 'dental_appointment';
  value?: number;
  unit?: string;
  notes?: string;
  attachmentId?: string;
}

export interface SleepLog extends Timestamped {
  id: string;
  date: string; // YYYY-MM-DD (wake date)
  bedtime: string; // HH:mm
  wakeTime: string; // HH:mm
  durationHours: number;
  quality: number; // 1-5
  notes?: string;
}

export interface JournalEntry extends Timestamped {
  id: string;
  date: string; // YYYY-MM-DD
  type: JournalType;
  title: string;
  content: string;
  tags: string[];
}

export interface TravelRecord extends Timestamped {
  id: string;
  destination: string;
  location: string;
  plannedDate: string;
  budget: number;
  savedAmount: number;
  status: 'planned' | 'booked' | 'completed';
  notes: string;
  journal?: string;
  photoIds: string[];
}

export interface Review extends Timestamped {
  id: string;
  period: 'weekly' | 'monthly' | 'annual';
  periodKey: string; // e.g. "2027-W01" or "2027-01"
  highlights: string;
  challenges: string;
  lessons: string;
  focusNext: string;
}

export interface Reminder extends Timestamped {
  id: string;
  title: string;
  time: string;
  daysOfWeek: number[];
  enabled: boolean;
  relatedType?: 'habit' | 'routine' | 'goal' | 'dental';
  relatedId?: string;
}

export interface Attachment extends Timestamped {
  id: string;
  entityType: 'profile' | 'goal' | 'health' | 'travel';
  entityId: string;
  name: string;
  mimeType: string;
  blob: Blob;
  caption?: string;
}

export interface AppSetting extends Timestamped {
  key: string;
  value: string;
}
