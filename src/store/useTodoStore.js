import { create } from 'zustand';
import { todoAPI } from '../utils/api';
import { ErrorHandler } from '../utils/errorHandler';
import { Validator } from '../utils/errorHandler';

export const useTodoStore = create((set, get) => {
  // Charger les données depuis l'API
  const loadData = async () => {
    try {
      const [tasks, columns, filter] = await Promise.allSettled([
        todoAPI.getTasks(),
        todoAPI.getColumns(),
        todoAPI.getFilter(),
      ]);

      set({
        tasks: tasks.status === 'fulfilled' ? (tasks.value || []) : [],
        columns: columns.status === 'fulfilled' ? (columns.value || get().columns) : get().columns,
        filter: filter.status === 'fulfilled' ? (filter.value || get().filter) : get().filter,
      });
    } catch (error) {
      if (!error?.data?.serverUnavailable) {
        ErrorHandler.handle(error, 'Chargement Todo');
      }
    }
  };

  return {
    // État
    tasks: [],
    columns: {
      todo: { id: 'todo', title: 'À faire', taskIds: [] },
      inProgress: { id: 'inProgress', title: 'En cours', taskIds: [] },
      done: { id: 'done', title: 'Terminé', taskIds: [] },
    },
    filter: {
      priority: 'all',
      tags: [],
      search: '',
    },
    loading: false,
    error: null,

    // Charger les données
    loadData,

    // Actions Tasks
    addTask: async (task) => {
      try {
        Validator.validateTask(task);

        // Vérifier les doublons de titre
        const existingTasks = get().tasks;
        let title = task.title.trim();
        let counter = 1;
        while (existingTasks.some(t => t.title === title)) {
          title = `${task.title.trim()} (${counter})`;
          counter++;
        }

        const newTask = {
          id: Date.now().toString(),
          title,
          description: (task.description || '').trim(),
          priority: task.priority || 'medium',
          tags: task.tags || [],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          dueDate: task.dueDate || null,
          completedAt: null,
        };

        // Mettre à jour l'état local immédiatement
        const columns = get().columns;
        const updatedColumns = {
          ...columns,
          todo: {
            ...columns.todo,
            taskIds: [...columns.todo.taskIds, newTask.id],
          },
        };

        set((state) => ({
          tasks: [...state.tasks, newTask],
          columns: updatedColumns,
        }));

        // Essayer de sauvegarder sur le serveur
        try {
          const created = await todoAPI.createTask(newTask);
          await todoAPI.updateColumns(updatedColumns);
          
          // Mettre à jour avec l'ID du serveur si différent
          if (created.id !== newTask.id) {
            set((state) => ({
              tasks: state.tasks.map(t => t.id === newTask.id ? created : t),
              columns: {
                ...state.columns,
                todo: {
                  ...state.columns.todo,
                  taskIds: state.columns.todo.taskIds.map(id => id === newTask.id ? created.id : id),
                },
              },
            }));
          }
          
          return created;
        } catch (apiError) {
          if (!apiError?.data?.serverUnavailable) {
            // En cas d'erreur autre que serveur indisponible, restaurer l'état
            set((state) => ({
              tasks: state.tasks.filter(t => t.id !== newTask.id),
              columns: columns,
            }));
            throw apiError;
          }
          return newTask;
        }
      } catch (error) {
        ErrorHandler.handle(error, 'Création de tâche');
        throw error;
      }
    },

    updateTask: async (id, updates) => {
      try {
        const task = get().tasks.find(t => t.id === id);
        if (!task) throw new Error('Tâche non trouvée');

        const updatedTask = {
          ...task,
          ...updates,
          updatedAt: new Date().toISOString(),
        };

        Validator.validateTask(updatedTask);

        // Mettre à jour l'état local immédiatement
        set((state) => ({
          tasks: state.tasks.map(t => (t.id === id ? updatedTask : t)),
        }));

        // Essayer de sauvegarder sur le serveur
        try {
          const result = await todoAPI.updateTask(id, updatedTask);
          set((state) => ({
            tasks: state.tasks.map(t => (t.id === id ? result : t)),
          }));
          return result;
        } catch (apiError) {
          if (!apiError?.data?.serverUnavailable) {
            // Restaurer l'état précédent en cas d'erreur
            set((state) => ({
              tasks: state.tasks.map(t => (t.id === id ? task : t)),
            }));
            throw apiError;
          }
          return updatedTask;
        }
      } catch (error) {
        if (!error?.data?.serverUnavailable) {
          ErrorHandler.handle(error, 'Mise à jour de tâche');
          throw error;
        }
      }
    },

    deleteTask: async (id) => {
      try {
        const task = get().tasks.find(t => t.id === id);
        const columns = get().columns;
        const columnId = Object.keys(columns).find(col =>
          columns[col].taskIds.includes(id)
        );

        // Mettre à jour l'état local immédiatement
        if (columnId) {
          const updatedColumns = {
            ...columns,
            [columnId]: {
              ...columns[columnId],
              taskIds: columns[columnId].taskIds.filter(taskId => taskId !== id),
            },
          };

          set({
            tasks: get().tasks.filter(task => task.id !== id),
            columns: updatedColumns,
          });

          // Essayer de sauvegarder sur le serveur
          try {
            await Promise.all([
              todoAPI.deleteTask(id),
              todoAPI.updateColumns(updatedColumns),
            ]);
          } catch (apiError) {
            if (!apiError?.data?.serverUnavailable) {
              // Restaurer l'état précédent
              set({
                tasks: [...get().tasks, task],
                columns: columns,
              });
              throw apiError;
            }
          }
        } else {
          set({
            tasks: get().tasks.filter(task => task.id !== id),
          });
          
          try {
            await todoAPI.deleteTask(id);
          } catch (apiError) {
            if (!apiError?.data?.serverUnavailable) {
              set({
                tasks: [...get().tasks, task],
              });
              throw apiError;
            }
          }
        }
      } catch (error) {
        if (!error?.data?.serverUnavailable) {
          ErrorHandler.handle(error, 'Suppression de tâche');
          throw error;
        }
      }
    },

    moveTask: async (taskId, sourceCol, destCol, destIndex) => {
      try {
        const columns = get().columns;
        const sourceTaskIds = Array.from(columns[sourceCol].taskIds);
        const destTaskIds = sourceCol === destCol
          ? sourceTaskIds
          : Array.from(columns[destCol].taskIds);

        // Retirer de la source
        const sourceIndex = sourceTaskIds.indexOf(taskId);
        if (sourceIndex === -1) throw new Error('Tâche non trouvée dans la colonne source');
        sourceTaskIds.splice(sourceIndex, 1);

        // Ajouter à la destination
        destTaskIds.splice(destIndex, 0, taskId);

        // Marquer comme complété si moved to done
        const task = get().tasks.find(t => t.id === taskId);
        if (task && destCol === 'done' && !task.completedAt) {
          await todoAPI.updateTask(taskId, {
            completedAt: new Date().toISOString(),
          });
        } else if (task && destCol !== 'done' && task.completedAt) {
          await todoAPI.updateTask(taskId, {
            completedAt: null,
          });
        }

        const updatedColumns = {
          ...columns,
          [sourceCol]: {
            ...columns[sourceCol],
            taskIds: sourceTaskIds,
          },
          [destCol]: {
            ...columns[destCol],
            taskIds: destTaskIds,
          },
        };

        await todoAPI.updateColumns(updatedColumns);

        set({
          columns: updatedColumns,
          tasks: get().tasks.map(t =>
            t.id === taskId
              ? {
                  ...t,
                  completedAt: destCol === 'done' ? new Date().toISOString() : null,
                }
              : t
          ),
        });
      } catch (error) {
        ErrorHandler.handle(error, 'Déplacement de tâche');
        throw error;
      }
    },

    // Actions Filters
    setFilter: async (filter) => {
      try {
        const newFilter = { ...get().filter, ...filter };
        await todoAPI.updateFilter(newFilter);
        set({ filter: newFilter });
      } catch (error) {
        ErrorHandler.handle(error, 'Mise à jour du filtre');
        throw error;
      }
    },

    clearFilters: async () => {
      try {
        const cleared = { priority: 'all', tags: [], search: '' };
        await todoAPI.updateFilter(cleared);
        set({ filter: cleared });
      } catch (error) {
        ErrorHandler.handle(error, 'Réinitialisation des filtres');
        throw error;
      }
    },

    // Getters
    getFilteredTasks: () => {
      const { tasks, filter } = get();

      return tasks.filter(task => {
        // Priority filter
        if (filter.priority !== 'all' && task.priority !== filter.priority) {
          return false;
        }

        // Tags filter
        if (filter.tags.length > 0) {
          const hasTag = filter.tags.some(tag => task.tags?.includes(tag));
          if (!hasTag) return false;
        }

        // Search filter
        if (filter.search) {
          const searchLower = filter.search.toLowerCase();
          const matchTitle = task.title.toLowerCase().includes(searchLower);
          const matchDesc = (task.description || '').toLowerCase().includes(searchLower);
          if (!matchTitle && !matchDesc) return false;
        }

        return true;
      });
    },

    getStats: () => {
      const { tasks, columns } = get();

      return {
        total: tasks.length,
        todo: columns.todo.taskIds.length,
        inProgress: columns.inProgress.taskIds.length,
        done: columns.done.taskIds.length,
        highPriority: tasks.filter(t => t.priority === 'high').length,
        overdue: tasks.filter(t => {
          if (!t.dueDate) return false;
          return new Date(t.dueDate) < new Date() && !t.completedAt;
        }).length,
      };
    },
  };
});
