import { create } from 'zustand';
import { habitsAPI } from '../utils/api';
import { ErrorHandler } from '../utils/errorHandler';
import { Validator } from '../utils/errorHandler';

export const useHabitsStore = create((set, get) => {
  // Charger les données depuis l'API
  const loadData = async () => {
    try {
      const [habits, completions] = await Promise.allSettled([
        habitsAPI.getHabits(),
        habitsAPI.getCompletions(),
      ]);

      set({
        habits: habits.status === 'fulfilled' ? (habits.value || []) : [],
        completions: completions.status === 'fulfilled' ? (completions.value || {}) : {},
      });
    } catch (error) {
      if (!error?.data?.serverUnavailable) {
        ErrorHandler.handle(error, 'Chargement Habits');
      }
    }
  };

  return {
    // État
    habits: [],
    completions: {},
    loading: false,
    error: null,

    // Charger les données
    loadData,

    // Actions Habits
    addHabit: async (habit) => {
      try {
        Validator.validateHabit(habit);

        // Vérifier les doublons de nom
        const existingHabits = get().habits;
        let name = habit.name.trim();
        let counter = 1;
        while (existingHabits.some(h => h.name === name)) {
          name = `${habit.name.trim()} (${counter})`;
          counter++;
        }

        const newHabit = {
          id: Date.now().toString(),
          name,
          color: habit.color || '#0ea5e9',
          icon: habit.icon || '🎯',
          frequency: habit.frequency || 'daily',
          goal: habit.goal || 1,
          createdAt: new Date().toISOString(),
          reminder: habit.reminder || null,
        };

        const created = await habitsAPI.createHabit(newHabit);

        // Initialiser les complétions pour cette habitude
        const completions = get().completions;
        const updatedCompletions = {
          ...completions,
          [created.id]: {},
        };

        await habitsAPI.updateCompletions(updatedCompletions);

        set({
          habits: [...get().habits, created],
          completions: updatedCompletions,
        });

        return created;
      } catch (error) {
        ErrorHandler.handle(error, 'Création d\'habitude');
        throw error;
      }
    },

    updateHabit: async (id, updates) => {
      try {
        const habit = get().habits.find(h => h.id === id);
        if (!habit) throw new Error('Habitude non trouvée');

        const updatedHabit = { ...habit, ...updates };
        Validator.validateHabit(updatedHabit);

        const result = await habitsAPI.updateHabit(id, updatedHabit);

        set((state) => ({
          habits: state.habits.map(h => (h.id === id ? result : h)),
        }));

        return result;
      } catch (error) {
        ErrorHandler.handle(error, 'Mise à jour d\'habitude');
        throw error;
      }
    },

    deleteHabit: async (id) => {
      try {
        await habitsAPI.deleteHabit(id);

        const completions = get().completions;
        // eslint-disable-next-line no-unused-vars
        const { [id]: _removed, ...restCompletions } = completions;

        await habitsAPI.updateCompletions(restCompletions);

        set({
          habits: get().habits.filter(habit => habit.id !== id),
          completions: restCompletions,
        });
      } catch (error) {
        ErrorHandler.handle(error, 'Suppression d\'habitude');
        throw error;
      }
    },

    // Actions Completions
    toggleCompletion: async (habitId, date) => {
      try {
        const dateStr = date.toISOString().split('T')[0];
        const completions = get().completions;
        const habitCompletions = completions[habitId] || {};

        const updatedCompletions = {
          ...completions,
          [habitId]: {
            ...habitCompletions,
            [dateStr]: !habitCompletions[dateStr],
          },
        };

        await habitsAPI.updateCompletions(updatedCompletions);

        set({ completions: updatedCompletions });
      } catch (error) {
        ErrorHandler.handle(error, 'Toggle complétion');
        throw error;
      }
    },

    setCompletion: async (habitId, date, value) => {
      try {
        const dateStr = date.toISOString().split('T')[0];
        const completions = get().completions;
        const habitCompletions = completions[habitId] || {};

        const updatedCompletions = {
          ...completions,
          [habitId]: {
            ...habitCompletions,
            [dateStr]: value,
          },
        };

        await habitsAPI.updateCompletions(updatedCompletions);

        set({ completions: updatedCompletions });
      } catch (error) {
        ErrorHandler.handle(error, 'Définition complétion');
        throw error;
      }
    },

    // Getters
    getHabitStats: (habitId) => {
      const habit = get().habits.find(h => h.id === habitId);
      if (!habit) return null;

      const completions = get().completions[habitId] || {};
      const completedDates = Object.keys(completions).filter(
        date => completions[date]
      );

      const currentStreak = calculateHabitStreak(completions);
      const completionRate = calculateCompletionRate(completions, habit.createdAt);
      const bestStreak = calculateBestStreak(completions);

      return {
        total: completedDates.length,
        currentStreak,
        bestStreak,
        completionRate,
        lastCompleted: completedDates.length > 0
          ? completedDates.sort().reverse()[0]
          : null,
      };
    },

    getTodayCompletions: () => {
      const habits = get().habits;
      const completions = get().completions;
      const today = new Date().toISOString().split('T')[0];

      return habits.filter(habit => {
        const habitCompletions = completions[habit.id] || {};
        return habitCompletions[today] === true;
      }).length;
    },
  };
});

// Helper functions
function calculateHabitStreak(completions) {
  const dates = Object.keys(completions)
    .filter(date => completions[date])
    .sort()
    .reverse();

  if (dates.length === 0) return 0;

  let streak = 0;
  const today = new Date().toISOString().split('T')[0];
  let currentDate = new Date(today);

  for (const dateStr of dates) {
    const checkDate = currentDate.toISOString().split('T')[0];
    if (dateStr === checkDate) {
      streak++;
      currentDate.setDate(currentDate.getDate() - 1);
    } else {
      break;
    }
  }

  return streak;
}

function calculateBestStreak(completions) {
  const dates = Object.keys(completions)
    .filter(date => completions[date])
    .sort();

  if (dates.length === 0) return 0;

  let bestStreak = 1;
  let currentStreak = 1;

  for (let i = 1; i < dates.length; i++) {
    const prevDate = new Date(dates[i - 1]);
    const currDate = new Date(dates[i]);
    const diffDays = Math.floor((currDate - prevDate) / (1000 * 60 * 60 * 24));

    if (diffDays === 1) {
      currentStreak++;
      bestStreak = Math.max(bestStreak, currentStreak);
    } else {
      currentStreak = 1;
    }
  }

  return bestStreak;
}

function calculateCompletionRate(completions, createdAt) {
  const startDate = new Date(createdAt);
  const today = new Date();
  const daysDiff = Math.ceil((today - startDate) / (1000 * 60 * 60 * 24));
  const completedDays = Object.keys(completions).filter(
    date => completions[date]
  ).length;

  if (daysDiff === 0) return 100;
  return Math.round((completedDays / daysDiff) * 100);
}
