import { create } from 'zustand';
import { timeTrackerAPI } from '../utils/api';
import { ErrorHandler } from '../utils/errorHandler';

export const useTimeTrackerStore = create((set, get) => {
  // Charger les données depuis l'API
  const loadData = async () => {
    try {
      const [entries, activeEntry, projects] = await Promise.allSettled([
        timeTrackerAPI.getEntries(),
        timeTrackerAPI.getActiveEntry(),
        timeTrackerAPI.getProjects(),
      ]);

      set({
        entries: entries.status === 'fulfilled' ? (entries.value || []) : [],
        activeEntry: activeEntry.status === 'fulfilled' ? (activeEntry.value || null) : null,
        projects: projects.status === 'fulfilled' ? (projects.value || get().projects) : get().projects,
      });
    } catch (error) {
      if (!error?.data?.serverUnavailable) {
        ErrorHandler.handle(error, 'Chargement Time Tracker');
      }
    }
  };

  return {
    // État
    entries: [],
    activeEntry: null,
    projects: ['Travail', 'Personnel', 'Apprentissage', 'Réunions', 'Autre'],
    loading: false,
    error: null,

    // Charger les données
    loadData,

    // Actions Timer
    startTimer: async (project, description = '') => {
      try {
        if (!project || project.trim().length === 0) {
          throw new Error('Le projet est requis');
        }

        const newEntry = {
          id: Date.now().toString(),
          project: project.trim(),
          description: description.trim(),
          startTime: new Date().toISOString(),
          endTime: null,
          tags: [],
        };

        await timeTrackerAPI.setActiveEntry(newEntry);
        set({ activeEntry: newEntry });

        return newEntry;
      } catch (error) {
        ErrorHandler.handle(error, 'Démarrage du timer');
        throw error;
      }
    },

    stopTimer: async () => {
      try {
        const active = get().activeEntry;
        if (!active) return null;

        const completedEntry = {
          ...active,
          endTime: new Date().toISOString(),
        };

        await Promise.all([
          timeTrackerAPI.createEntry(completedEntry),
          timeTrackerAPI.setActiveEntry(null),
        ]);

        set((state) => ({
          entries: [...state.entries, completedEntry],
          activeEntry: null,
        }));

        return completedEntry;
      } catch (error) {
        ErrorHandler.handle(error, 'Arrêt du timer');
        throw error;
      }
    },

    cancelTimer: async () => {
      try {
        await timeTrackerAPI.setActiveEntry(null);
        set({ activeEntry: null });
      } catch (error) {
        ErrorHandler.handle(error, 'Annulation du timer');
        throw error;
      }
    },

    // Actions Entries
    addManualEntry: async (entry) => {
      try {
        if (!entry.project || entry.project.trim().length === 0) {
          throw new Error('Le projet est requis');
        }

        if (!entry.startTime || !entry.endTime) {
          throw new Error('Les dates de début et fin sont requises');
        }

        const newEntry = {
          id: Date.now().toString(),
          project: entry.project.trim(),
          description: (entry.description || '').trim(),
          startTime: entry.startTime,
          endTime: entry.endTime,
          tags: entry.tags || [],
        };

        const created = await timeTrackerAPI.createEntry(newEntry);

        set((state) => ({
          entries: [...state.entries, created],
        }));

        return created;
      } catch (error) {
        ErrorHandler.handle(error, 'Ajout d\'entrée manuelle');
        throw error;
      }
    },

    updateEntry: async (id, updates) => {
      try {
        const result = await timeTrackerAPI.updateEntry(id, updates);

        set((state) => ({
          entries: state.entries.map(entry => (entry.id === id ? result : entry)),
        }));

        return result;
      } catch (error) {
        ErrorHandler.handle(error, 'Mise à jour d\'entrée');
        throw error;
      }
    },

    deleteEntry: async (id) => {
      try {
        await timeTrackerAPI.deleteEntry(id);

        set((state) => ({
          entries: state.entries.filter(entry => entry.id !== id),
        }));
      } catch (error) {
        ErrorHandler.handle(error, 'Suppression d\'entrée');
        throw error;
      }
    },

    // Actions Projects
    addProject: async (projectName) => {
      try {
        if (!projectName || projectName.trim().length === 0) {
          throw new Error('Le nom du projet est requis');
        }

        const projects = get().projects;
        if (projects.includes(projectName.trim())) {
          throw new Error('Ce projet existe déjà');
        }

        const updated = [...projects, projectName.trim()];
        await timeTrackerAPI.updateProjects(updated);

        set({ projects: updated });
      } catch (error) {
        ErrorHandler.handle(error, 'Ajout de projet');
        throw error;
      }
    },

    deleteProject: async (projectName) => {
      try {
        const projects = get().projects;
        if (projects.length <= 1) {
          throw new Error('Il doit rester au moins un projet');
        }

        const updated = projects.filter(p => p !== projectName);
        await timeTrackerAPI.updateProjects(updated);

        set({ projects: updated });
      } catch (error) {
        ErrorHandler.handle(error, 'Suppression de projet');
        throw error;
      }
    },

    // Getters
    getStats: (startDate, endDate) => {
      const entries = get().entries.filter(entry => {
        const entryDate = new Date(entry.startTime);
        return entryDate >= startDate && entryDate <= endDate;
      });

      const totalMinutes = entries.reduce((acc, entry) => {
        const duration = (new Date(entry.endTime) - new Date(entry.startTime)) / 1000 / 60;
        return acc + duration;
      }, 0);

      const byProject = entries.reduce((acc, entry) => {
        const duration = (new Date(entry.endTime) - new Date(entry.startTime)) / 1000 / 60;
        acc[entry.project] = (acc[entry.project] || 0) + duration;
        return acc;
      }, {});

      return {
        totalMinutes,
        totalHours: Math.round(totalMinutes / 60 * 10) / 10,
        byProject,
        entriesCount: entries.length,
        averagePerDay: Math.round((totalMinutes / 60) / Math.max(1, Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24))) * 10) / 10,
      };
    },

    getTodayStats: () => {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);

      return get().getStats(today, tomorrow);
    },
  };
});
