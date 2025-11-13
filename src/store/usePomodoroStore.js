import { create } from 'zustand';
import { pomodoroAPI } from '../utils/api';
import { ErrorHandler } from '../utils/errorHandler';
import { Validator } from '../utils/errorHandler';

export const usePomodoroStore = create((set, get) => {
  // Charger les données depuis l'API
  const loadData = async () => {
    try {
      const [sessions, settings, currentSession] = await Promise.allSettled([
        pomodoroAPI.getSessions(),
        pomodoroAPI.getSettings(),
        pomodoroAPI.getCurrentSession(),
      ]);

      set({
        sessions: sessions.status === 'fulfilled' ? (sessions.value || []) : [],
        settings: settings.status === 'fulfilled' ? (settings.value || get().settings) : get().settings,
        currentSession: currentSession.status === 'fulfilled' ? (currentSession.value || null) : null,
      });
    } catch (error) {
      // Si ce n'est pas une erreur de serveur indisponible, on gère l'erreur
      if (!error?.data?.serverUnavailable) {
        ErrorHandler.handle(error, 'Chargement Pomodoro');
      }
    }
  };

  return {
    // État
    settings: {
      focusTime: 25,
      shortBreak: 5,
      longBreak: 15,
      autoStartBreaks: false,
      autoStartPomodoros: false,
      longBreakInterval: 4,
      soundEnabled: true,
      notificationsEnabled: true,
    },
    currentSession: null,
    sessions: [],
    loading: false,
    error: null,

    // Charger les données
    loadData,

    // Actions Settings
    updateSettings: async (newSettings) => {
      try {
        Validator.validatePomodoroSettings({ ...get().settings, ...newSettings });
        
        const updated = { ...get().settings, ...newSettings };
        
        // Mettre à jour l'état local immédiatement
        set({ settings: updated });
        
        // Essayer de sauvegarder sur le serveur
        try {
          await pomodoroAPI.updateSettings(updated);
        } catch (apiError) {
          // Si le serveur n'est pas disponible, on garde les changements locaux
          if (!apiError?.data?.serverUnavailable) {
            throw apiError;
          }
        }
      } catch (error) {
        // En cas d'erreur de validation, restaurer l'état précédent
        if (error?.data?.serverUnavailable) {
          // Le serveur n'est pas disponible, mais les changements sont déjà appliqués localement
          return;
        }
        ErrorHandler.handle(error, 'Mise à jour des paramètres');
        throw error;
      }
    },

    // Actions Session
    startSession: async (type) => {
      try {
        const settings = get().settings;
        const duration = type === 'focus'
          ? settings.focusTime
          : type === 'short-break'
            ? settings.shortBreak
            : settings.longBreak;

        const newSession = {
          id: Date.now().toString(),
          type,
          startTime: new Date().toISOString(),
          duration,
          completed: false,
        };

        // Mettre à jour l'état local immédiatement
        set({ currentSession: newSession });
        
        // Essayer de sauvegarder sur le serveur
        try {
          await pomodoroAPI.setCurrentSession(newSession);
        } catch (apiError) {
          if (!apiError?.data?.serverUnavailable) {
            throw apiError;
          }
        }
      } catch (error) {
        if (!error?.data?.serverUnavailable) {
          ErrorHandler.handle(error, 'Démarrage de session');
          throw error;
        }
      }
    },

    completeSession: async () => {
      try {
        const current = get().currentSession;
        if (!current) return;

        const completedSession = {
          ...current,
          endTime: new Date().toISOString(),
          completed: true,
        };

        // Mettre à jour l'état local immédiatement
        set((state) => ({
          sessions: [...state.sessions, completedSession],
          currentSession: null,
        }));

        // Essayer de sauvegarder sur le serveur
        try {
          await Promise.all([
            pomodoroAPI.createSession(completedSession),
            pomodoroAPI.setCurrentSession(null),
          ]);
        } catch (apiError) {
          if (!apiError?.data?.serverUnavailable) {
            throw apiError;
          }
        }
      } catch (error) {
        if (!error?.data?.serverUnavailable) {
          ErrorHandler.handle(error, 'Complétion de session');
          throw error;
        }
      }
    },

    cancelSession: async () => {
      try {
        // Mettre à jour l'état local immédiatement
        set({ currentSession: null });
        
        // Essayer de sauvegarder sur le serveur
        try {
          await pomodoroAPI.setCurrentSession(null);
        } catch (apiError) {
          if (!apiError?.data?.serverUnavailable) {
            throw apiError;
          }
        }
      } catch (error) {
        if (!error?.data?.serverUnavailable) {
          ErrorHandler.handle(error, 'Annulation de session');
          throw error;
        }
      }
    },

    deleteSession: async (id) => {
      try {
        // Mettre à jour l'état local immédiatement
        set((state) => ({
          sessions: state.sessions.filter(s => s.id !== id),
        }));
        
        // Essayer de sauvegarder sur le serveur
        try {
          await pomodoroAPI.deleteSession(id);
        } catch (apiError) {
          if (!apiError?.data?.serverUnavailable) {
            throw apiError;
          }
        }
      } catch (error) {
        if (!error?.data?.serverUnavailable) {
          ErrorHandler.handle(error, 'Suppression de session');
          throw error;
        }
      }
    },

    // Getters
    getStats: () => {
      const sessions = get().sessions;
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const todaySessions = sessions.filter(s => {
        const sessionDate = new Date(s.startTime);
        sessionDate.setHours(0, 0, 0, 0);
        return sessionDate.getTime() === today.getTime() && s.completed;
      });

      const totalMinutes = sessions
        .filter(s => s.completed)
        .reduce((acc, s) => acc + s.duration, 0);

      return {
        totalSessions: sessions.filter(s => s.completed).length,
        todaySessions: todaySessions.length,
        totalMinutes,
        todayMinutes: todaySessions.reduce((acc, s) => acc + s.duration, 0),
        streak: calculateStreak(sessions),
      };
    },

    getNextMode: () => {
      const sessions = get().sessions;
      const settings = get().settings;
      const focusSessions = sessions.filter(s => s.type === 'focus' && s.completed);

      if (focusSessions.length > 0 && focusSessions.length % settings.longBreakInterval === 0) {
        return 'long-break';
      }
      return 'short-break';
    },
  };
});

// Helper function
function calculateStreak(sessions) {
  if (sessions.length === 0) return 0;

  const completedSessions = sessions.filter(s => s.completed);
  if (completedSessions.length === 0) return 0;

  // Grouper par jour
  const dayMap = {};
  completedSessions.forEach(session => {
    const date = new Date(session.startTime);
    const dateStr = date.toISOString().split('T')[0];
    dayMap[dateStr] = true;
  });

  const dates = Object.keys(dayMap).sort().reverse();

  let streak = 0;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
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
