import { db } from './db';
import { getLocalDateString, nowIso } from '../utils/date';
import type {
  LifeArea,
  Goal,
  Habit,
  RoutineItem,
  TravelRecord,
  UserProfile,
} from '../types';

export async function seedDatabaseIfNeeded(): Promise<void> {
  const existingProfile = await db.userProfile.get('default');
  if (existingProfile) {
    return; // Never overwrite existing user data
  }

  const ts = nowIso();
  const today = getLocalDateString();

  await db.transaction(
    'rw',
    [db.userProfile, db.lifeAreas, db.goals, db.habits, db.routineItems, db.travelRecords, db.appSettings],
    async () => {
      const profile: UserProfile = {
        id: 'default',
        name: 'Friend',
        tagline: 'Your Life. Your Goals. Every Day Counts.',
        startDate: '2027-01-01',
        timezone: 'Asia/Kolkata',
        heightCm: 175,
        targetWeightKg: 70,
        personalVision: 'Consistency over perfection. Show up every single day.',
        createdAt: ts,
        updatedAt: ts,
      };
      await db.userProfile.put(profile);

      const lifeAreas: LifeArea[] = [
        { id: 'area_health', name: 'Health', description: 'Hair, skin, dental, digestion and general wellness.', color: '#244C3B', icon: 'HeartPulse', order: 1, isDefault: true, createdAt: ts, updatedAt: ts },
        { id: 'area_fitness', name: 'Fitness', description: 'Healthy weight gain, muscle, strength and activity.', color: '#3E6B53', icon: 'Dumbbell', order: 2, isDefault: true, createdAt: ts, updatedAt: ts },
        { id: 'area_nutrition', name: 'Nutrition', description: 'Healthy breakfast, balanced meals, protein and hydration.', color: '#6E8B63', icon: 'Apple', order: 3, isDefault: true, createdAt: ts, updatedAt: ts },
        { id: 'area_routine', name: 'Routine', description: 'Morning routine, sleep schedule, meditation and morning pages.', color: '#4B6B5D', icon: 'Sunrise', order: 4, isDefault: true, createdAt: ts, updatedAt: ts },
        { id: 'area_communication', name: 'Communication', description: 'English fluency, speaking confidence and active listening.', color: '#587467', icon: 'MessageSquare', order: 5, isDefault: true, createdAt: ts, updatedAt: ts },
        { id: 'area_appearance', name: 'Appearance', description: 'Grooming, dressing sense, personal style and self-care.', color: '#7D8E75', icon: 'Sparkles', order: 6, isDefault: true, createdAt: ts, updatedAt: ts },
        { id: 'area_experiences', name: 'Experiences', description: 'Travel, explore new places and meaningful memories.', color: '#5F7A70', icon: 'Compass', order: 7, isDefault: true, createdAt: ts, updatedAt: ts },
        { id: 'area_career', name: 'Career & Finance', description: 'Professional skills, income goals and financial planning.', color: '#355446', icon: 'Briefcase', order: 8, isDefault: true, createdAt: ts, updatedAt: ts },
      ];
      await db.lifeAreas.bulkPut(lifeAreas);

      const goals: Goal[] = [
        {
          id: 'goal_hair',
          title: 'Hair',
          description: 'Improve thickness, texture and health.',
          areaId: 'area_health',
          startDate: '2027-01-01',
          targetDate: '2027-12-31',
          priority: 'high',
          status: 'active',
          progress: 0,
          notes: 'Track monthly photos, oiling/washing routine and nutrition support.',
          isArchived: false,
          createdAt: ts,
          updatedAt: ts,
        },
        {
          id: 'goal_face',
          title: 'Face',
          description: 'Improve skin health and appearance.',
          areaId: 'area_health',
          startDate: '2027-01-01',
          targetDate: '2027-12-31',
          priority: 'high',
          status: 'active',
          progress: 0,
          notes: 'Consistent cleansing, sunscreen, hydration and monthly progress photos.',
          isArchived: false,
          createdAt: ts,
          updatedAt: ts,
        },
        {
          id: 'goal_teeth',
          title: 'Teeth',
          description: 'Improve whiteness, alignment and oral health.',
          areaId: 'area_health',
          startDate: '2027-01-01',
          targetDate: '2027-12-31',
          priority: 'high',
          status: 'active',
          progress: 0,
          notes: 'Brush twice daily, floss nightly and keep dental check-ups.',
          isArchived: false,
          createdAt: ts,
          updatedAt: ts,
        },
        {
          id: 'goal_communication',
          title: 'Communication',
          description: 'Develop clear, person-centred English communication and fluency.',
          areaId: 'area_communication',
          startDate: '2027-01-01',
          targetDate: '2027-12-31',
          priority: 'high',
          status: 'active',
          progress: 0,
          notes: 'Daily speaking practice, reading aloud and active listening.',
          isArchived: false,
          createdAt: ts,
          updatedAt: ts,
        },
        {
          id: 'goal_appearance',
          title: 'Appearance',
          description: 'Improve grooming and dressing sense.',
          areaId: 'area_appearance',
          startDate: '2027-01-01',
          targetDate: '2027-12-31',
          priority: 'medium',
          status: 'active',
          progress: 0,
          notes: 'Build a clean, intentional wardrobe and consistent grooming cadence.',
          isArchived: false,
          createdAt: ts,
          updatedAt: ts,
        },
        {
          id: 'goal_travel',
          title: 'Travel',
          description: 'Visit three places outside Chennai.',
          areaId: 'area_experiences',
          startDate: '2027-01-01',
          targetDate: '2027-12-31',
          priority: 'medium',
          status: 'active',
          progress: 0,
          targetValue: 3,
          currentValue: 0,
          unit: 'trips',
          notes: 'Plan, budget and complete three memorable trips in 2027.',
          isArchived: false,
          createdAt: ts,
          updatedAt: ts,
        },
        {
          id: 'goal_body',
          title: 'Body',
          description: 'Improve healthy body weight and physical structure.',
          areaId: 'area_fitness',
          startDate: '2027-01-01',
          targetDate: '2027-12-31',
          priority: 'high',
          status: 'active',
          progress: 0,
          notes: 'Strength training, protein intake, balanced meals and recovery.',
          isArchived: false,
          createdAt: ts,
          updatedAt: ts,
        },
        {
          id: 'goal_morning_routine',
          title: 'Morning Routine',
          description: 'Consistently wake at 5 AM, exercise, meditate and write morning pages.',
          areaId: 'area_routine',
          startDate: '2027-01-01',
          targetDate: '2027-12-31',
          priority: 'high',
          status: 'active',
          progress: 0,
          notes: 'Build an unshakable morning anchor that sets the tone for the day.',
          isArchived: false,
          createdAt: ts,
          updatedAt: ts,
        },
      ];
      await db.goals.bulkPut(goals);

      const habits: Habit[] = [
        { id: 'hab_wake5', name: 'Wake up at 5:00 AM', description: 'Start the day early and intentionally.', areaId: 'area_routine', goalId: 'goal_morning_routine', frequency: 'daily', daysOfWeek: [0, 1, 2, 3, 4, 5, 6], startDate: today, targetLabel: '5:00 AM', status: 'active', createdAt: ts, updatedAt: ts },
        { id: 'hab_gym', name: 'Gym / Strength Training', description: 'Build strength and healthy body composition.', areaId: 'area_fitness', goalId: 'goal_body', frequency: 'custom', daysOfWeek: [1, 2, 3, 4, 5, 6], startDate: today, targetLabel: '60 min', status: 'active', createdAt: ts, updatedAt: ts },
        { id: 'hab_meditate', name: 'Meditation', description: 'Quiet focus and breath awareness.', areaId: 'area_routine', goalId: 'goal_morning_routine', frequency: 'daily', daysOfWeek: [0, 1, 2, 3, 4, 5, 6], startDate: today, targetLabel: '10 min', status: 'active', createdAt: ts, updatedAt: ts },
        { id: 'hab_morning_pages', name: 'Morning Pages', description: 'Free-writing reflection to clear the mind.', areaId: 'area_routine', goalId: 'goal_morning_routine', frequency: 'daily', daysOfWeek: [0, 1, 2, 3, 4, 5, 6], startDate: today, targetLabel: '15 min', status: 'active', createdAt: ts, updatedAt: ts },
        { id: 'hab_skincare', name: 'Skincare Routine', description: 'Cleanser, moisturizer and sunscreen.', areaId: 'area_health', goalId: 'goal_face', frequency: 'daily', daysOfWeek: [0, 1, 2, 3, 4, 5, 6], startDate: today, targetLabel: 'AM & PM', status: 'active', createdAt: ts, updatedAt: ts },
        { id: 'hab_dental', name: 'Brush & Floss', description: 'Oral hygiene twice a day plus flossing.', areaId: 'area_health', goalId: 'goal_teeth', frequency: 'daily', daysOfWeek: [0, 1, 2, 3, 4, 5, 6], startDate: today, targetLabel: 'AM & PM', status: 'active', createdAt: ts, updatedAt: ts },
        { id: 'hab_english', name: 'English Speaking Practice', description: '15 minutes of clear, person-centred English speaking.', areaId: 'area_communication', goalId: 'goal_communication', frequency: 'daily', daysOfWeek: [0, 1, 2, 3, 4, 5, 6], startDate: today, targetLabel: '15 min', status: 'active', createdAt: ts, updatedAt: ts },
      ];
      await db.habits.bulkPut(habits);

      const routineItems: RoutineItem[] = [
        { id: 'rt_m1', routineName: 'Morning Routine', routineType: 'morning', time: '05:00', title: 'Wake up', order: 1, isActive: true, createdAt: ts, updatedAt: ts },
        { id: 'rt_m2', routineName: 'Morning Routine', routineType: 'morning', time: '05:15', title: 'Freshen up', order: 2, isActive: true, createdAt: ts, updatedAt: ts },
        { id: 'rt_m3', routineName: 'Morning Routine', routineType: 'morning', time: '05:30', title: 'Gym', order: 3, isActive: true, createdAt: ts, updatedAt: ts },
        { id: 'rt_m4', routineName: 'Morning Routine', routineType: 'morning', time: '06:30', title: 'Shower', order: 4, isActive: true, createdAt: ts, updatedAt: ts },
        { id: 'rt_m5', routineName: 'Morning Routine', routineType: 'morning', time: '06:50', title: 'Meditation', order: 5, isActive: true, createdAt: ts, updatedAt: ts },
        { id: 'rt_m6', routineName: 'Morning Routine', routineType: 'morning', time: '07:00', title: 'Morning pages', order: 6, isActive: true, createdAt: ts, updatedAt: ts },
        { id: 'rt_m7', routineName: 'Morning Routine', routineType: 'morning', time: '07:15', title: 'Breakfast', order: 7, isActive: true, createdAt: ts, updatedAt: ts },

        { id: 'rt_e1', routineName: 'Evening Routine', routineType: 'evening', time: '20:30', title: 'Personal care', order: 1, isActive: true, createdAt: ts, updatedAt: ts },
        { id: 'rt_e2', routineName: 'Evening Routine', routineType: 'evening', time: '21:00', title: 'Daily review', order: 2, isActive: true, createdAt: ts, updatedAt: ts },
        { id: 'rt_e3', routineName: 'Evening Routine', routineType: 'evening', time: '21:15', title: "Tomorrow's planning", order: 3, isActive: true, createdAt: ts, updatedAt: ts },
        { id: 'rt_e4', routineName: 'Evening Routine', routineType: 'evening', time: '21:30', title: 'Reading', order: 4, isActive: true, createdAt: ts, updatedAt: ts },
        { id: 'rt_e5', routineName: 'Evening Routine', routineType: 'evening', time: '22:00', title: 'Sleep preparation', order: 5, isActive: true, createdAt: ts, updatedAt: ts },
      ];
      await db.routineItems.bulkPut(routineItems);

      const travelRecords: TravelRecord[] = [
        {
          id: 'tr_1',
          destination: 'Trip 1 — Hills & Nature',
          location: 'Outside Chennai (e.g., Kodaikanal / Ooty)',
          plannedDate: '2027-04-15',
          budget: 15000,
          savedAmount: 0,
          status: 'planned',
          notes: 'Part of 2027 goal: three trips outside Chennai.',
          photoIds: [],
          createdAt: ts,
          updatedAt: ts,
        },
        {
          id: 'tr_2',
          destination: 'Trip 2 — Heritage & Coast',
          location: 'Outside Chennai (e.g., Pondicherry / Varkala)',
          plannedDate: '2027-08-15',
          budget: 15000,
          savedAmount: 0,
          status: 'planned',
          notes: 'Part of 2027 goal: three trips outside Chennai.',
          photoIds: [],
          createdAt: ts,
          updatedAt: ts,
        },
        {
          id: 'tr_3',
          destination: 'Trip 3 — Year-End Escape',
          location: 'Outside Chennai (e.g., Coorg / Munnar)',
          plannedDate: '2027-12-10',
          budget: 20000,
          savedAmount: 0,
          status: 'planned',
          notes: 'Part of 2027 goal: three trips outside Chennai.',
          photoIds: [],
          createdAt: ts,
          updatedAt: ts,
        },
      ];
      await db.travelRecords.bulkPut(travelRecords);

      await db.appSettings.bulkPut([
        { key: 'units_weight', value: 'kg', createdAt: ts, updatedAt: ts },
        { key: 'units_height', value: 'cm', createdAt: ts, updatedAt: ts },
        { key: 'week_start', value: 'monday', createdAt: ts, updatedAt: ts },
        { key: 'theme', value: 'light', createdAt: ts, updatedAt: ts },
        { key: 'notifications_enabled', value: 'false', createdAt: ts, updatedAt: ts },
      ]);
    }
  );
}
