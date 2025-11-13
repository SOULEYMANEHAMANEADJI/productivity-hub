const API_BASE_URL = 'http://localhost:3001';

/**
 * NOTE: Les erreurs de connexion (ERR_CONNECTION_REFUSED) dans la console du navigateur
 * sont normales et ne peuvent pas être complètement supprimées. C'est le comportement
 * standard du navigateur qui affiche toutes les erreurs réseau.
 * 
 * Le code gère ces erreurs silencieusement en:
 * - Utilisant un cache pour éviter les vérifications répétées
 * - Retournant null pour les requêtes GET si le serveur est indisponible
 * - Affichant un bandeau d'avertissement dans l'UI au lieu de toasts répétés
 */

// Gestion des erreurs
class APIError extends Error {
  constructor(message, status, data) {
    super(message);
    this.name = 'APIError';
    this.status = status;
    this.data = data;
  }
}

// Vérifier si le serveur est disponible
let serverAvailable = null; // null = pas encore vérifié, true/false = état connu
let serverCheckPromise = null;
let lastCheckTime = 0;
const CHECK_CACHE_DURATION = 10000; // Cache la vérification pendant 10 secondes

async function checkServerAvailability() {
  // Utiliser le cache si la vérification a été faite récemment
  const now = Date.now();
  
  // Si une vérification est en cours, attendre son résultat
  if (serverCheckPromise) {
    return serverCheckPromise;
  }
  
  // Si on a un résultat récent dans le cache, l'utiliser
  if (serverAvailable !== null && (now - lastCheckTime < CHECK_CACHE_DURATION)) {
    return serverAvailable;
  }

  // Créer un timeout manuel pour compatibilité
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 1500); // Timeout réduit à 1.5s
  
  serverCheckPromise = fetch(`${API_BASE_URL}/pomodoroSessions`, {
    method: 'GET',
    signal: controller.signal,
    // Mode 'no-cors' ne fonctionne pas pour notre cas, on garde le mode par défaut
  })
    .then((response) => {
      clearTimeout(timeoutId);
      if (response.ok) {
        serverAvailable = true;
        lastCheckTime = Date.now();
        return true;
      }
      serverAvailable = false;
      lastCheckTime = Date.now();
      return false;
    })
    .catch((_error) => {
      clearTimeout(timeoutId);
      // Ignorer silencieusement les erreurs de connexion
      // Le navigateur affichera toujours l'erreur dans la console, c'est normal
      serverAvailable = false;
      lastCheckTime = Date.now();
      return false;
    })
    .finally(() => {
      // Réinitialiser la promesse après un court délai
      setTimeout(() => {
        serverCheckPromise = null;
      }, 100);
    });
  
  return serverCheckPromise;
}

// Fonction utilitaire pour les requêtes
async function request(endpoint, options = {}) {
  const isGetRequest = !options.method || options.method === 'GET';
  
  // Pour les requêtes GET, vérifier la disponibilité du serveur d'abord
  if (isGetRequest) {
    const isAvailable = await checkServerAvailability();
    
    if (!isAvailable) {
      // Mode dégradé : retourner null silencieusement pour GET
      return null;
    }
  }

  const url = `${API_BASE_URL}${endpoint}`;
  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  };

  if (config.body && typeof config.body === 'object') {
    config.body = JSON.stringify(config.body);
  }

  try {
    // Créer un timeout manuel
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);
    
    const response = await fetch(url, {
      ...config,
      signal: controller.signal,
    });
    
    clearTimeout(timeoutId);
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new APIError(
        errorData.message || `HTTP error! status: ${response.status}`,
        response.status,
        errorData
      );
    }

    // Si la réponse est vide (204 No Content)
    if (response.status === 204) {
      return null;
    }

    return await response.json();
  } catch (error) {
    if (error instanceof APIError) {
      throw error;
    }
    
    // Si c'est une erreur de timeout ou de connexion
    if (error.name === 'AbortError' || error.message.includes('fetch') || error.message.includes('Failed to fetch')) {
      serverAvailable = false;
      lastCheckTime = Date.now();
      
      // Pour les requêtes GET, retourner null silencieusement
      if (!options.method || options.method === 'GET') {
        return null;
      }
      
      // Pour les autres méthodes, throw une erreur avec le flag serverUnavailable
      throw new APIError(
        'Erreur de connexion au serveur. Vérifiez que JSON Server est démarré.',
        0,
        { originalError: error.message, serverUnavailable: true }
      );
    }
    
    // Erreur réseau ou autre
    throw new APIError(
      error.message || 'Erreur de connexion au serveur',
      0,
      { originalError: error.message }
    );
  }
}

// API Pomodoro
export const pomodoroAPI = {
  getSessions: () => request('/pomodoroSessions'),
  getSession: (id) => request(`/pomodoroSessions/${id}`),
  createSession: (session) => request('/pomodoroSessions', {
    method: 'POST',
    body: session,
  }),
  updateSession: (id, session) => request(`/pomodoroSessions/${id}`, {
    method: 'PATCH',
    body: session,
  }),
  deleteSession: (id) => request(`/pomodoroSessions/${id}`, {
    method: 'DELETE',
  }),
  getSettings: async () => {
    const data = await request('/pomodoroSettings');
    if (!data || data.length === 0) return null;
    // eslint-disable-next-line no-unused-vars
    const { id: _id, ...settings } = data[0];
    return settings;
  },
  updateSettings: async (settings) => {
    const existing = await request('/pomodoroSettings');
    if (existing && existing.length > 0) {
      return request(`/pomodoroSettings/${existing[0].id}`, {
        method: 'PATCH',
        body: { ...existing[0], ...settings },
      });
    } else {
      return request('/pomodoroSettings', {
        method: 'POST',
        body: { id: 1, ...settings },
      });
    }
  },
  getCurrentSession: async () => {
    const data = await request('/pomodoroCurrentSession');
    if (!data || data.length === 0) return null;
    // eslint-disable-next-line no-unused-vars
    const { id: _id, ...session } = data[0];
    return session;
  },
  setCurrentSession: async (session) => {
    const existing = await request('/pomodoroCurrentSession');
    if (session) {
      if (existing && existing.length > 0) {
        return request(`/pomodoroCurrentSession/${existing[0].id}`, {
          method: 'PATCH',
          body: { ...existing[0], ...session },
        });
      } else {
        return request('/pomodoroCurrentSession', {
          method: 'POST',
          body: { id: 1, ...session },
        });
      }
    } else {
      // Supprimer toutes les sessions
      if (existing && existing.length > 0) {
        await Promise.all(existing.map(s => request(`/pomodoroCurrentSession/${s.id}`, {
          method: 'DELETE',
        })));
      }
      return null;
    }
  },
};

// API Todo
export const todoAPI = {
  getTasks: () => request('/tasks'),
  getTask: (id) => request(`/tasks/${id}`),
  createTask: (task) => request('/tasks', {
    method: 'POST',
    body: task,
  }),
  updateTask: (id, task) => request(`/tasks/${id}`, {
    method: 'PATCH',
    body: task,
  }),
  deleteTask: (id) => request(`/tasks/${id}`, {
    method: 'DELETE',
  }),
  getColumns: async () => {
    const data = await request('/columns');
    if (!data || data.length === 0) return null;
    // eslint-disable-next-line no-unused-vars
    const { id: _id, ...columns } = data[0];
    return columns;
  },
  updateColumns: async (columns) => {
    const existing = await request('/columns');
    if (existing && existing.length > 0) {
      return request(`/columns/${existing[0].id}`, {
        method: 'PATCH',
        body: { ...existing[0], ...columns },
      });
    } else {
      return request('/columns', {
        method: 'POST',
        body: { id: 1, ...columns },
      });
    }
  },
  getFilter: async () => {
    const data = await request('/todoFilter');
    if (!data || data.length === 0) return null;
    // eslint-disable-next-line no-unused-vars
    const { id: _id, ...filter } = data[0];
    return filter;
  },
  updateFilter: async (filter) => {
    const existing = await request('/todoFilter');
    if (existing && existing.length > 0) {
      return request(`/todoFilter/${existing[0].id}`, {
        method: 'PATCH',
        body: { ...existing[0], ...filter },
      });
    } else {
      return request('/todoFilter', {
        method: 'POST',
        body: { id: 1, ...filter },
      });
    }
  },
};

// API Notes
export const notesAPI = {
  getNotes: () => request('/notes'),
  getNote: (id) => request(`/notes/${id}`),
  createNote: (note) => request('/notes', {
    method: 'POST',
    body: note,
  }),
  updateNote: (id, note) => request(`/notes/${id}`, {
    method: 'PATCH',
    body: note,
  }),
  deleteNote: (id) => request(`/notes/${id}`, {
    method: 'DELETE',
  }),
  getFolders: () => request('/folders'),
  createFolder: (folder) => request('/folders', {
    method: 'POST',
    body: folder,
  }),
  updateFolder: (id, folder) => request(`/folders/${id}`, {
    method: 'PATCH',
    body: folder,
  }),
  deleteFolder: (id) => request(`/folders/${id}`, {
    method: 'DELETE',
  }),
  getActiveNoteId: async () => {
    const data = await request('/notesActiveNoteId');
    if (!data || data.length === 0) return { value: null };
    return { value: data[0].value };
  },
  setActiveNoteId: async (id) => {
    const existing = await request('/notesActiveNoteId');
    if (id) {
      if (existing && existing.length > 0) {
        return request(`/notesActiveNoteId/${existing[0].id}`, {
          method: 'PATCH',
          body: { value: id },
        });
      } else {
        return request('/notesActiveNoteId', {
          method: 'POST',
          body: { id: 1, value: id },
        });
      }
    } else {
      // Supprimer toutes les entrées
      if (existing && existing.length > 0) {
        await Promise.all(existing.map(e => request(`/notesActiveNoteId/${e.id}`, {
          method: 'DELETE',
        })));
      }
      return null;
    }
  },
};

// API Habits
export const habitsAPI = {
  getHabits: () => request('/habits'),
  getHabit: (id) => request(`/habits/${id}`),
  createHabit: (habit) => request('/habits', {
    method: 'POST',
    body: habit,
  }),
  updateHabit: (id, habit) => request(`/habits/${id}`, {
    method: 'PATCH',
    body: habit,
  }),
  deleteHabit: (id) => request(`/habits/${id}`, {
    method: 'DELETE',
  }),
  getCompletions: async () => {
    const data = await request('/habitCompletions');
    if (!data || data.length === 0) return {};
    // eslint-disable-next-line no-unused-vars
    const { id: _id, ...completions } = data[0];
    return completions;
  },
  updateCompletions: async (completions) => {
    const existing = await request('/habitCompletions');
    if (existing && existing.length > 0) {
      return request(`/habitCompletions/${existing[0].id}`, {
        method: 'PATCH',
        body: { ...existing[0], ...completions },
      });
    } else {
      return request('/habitCompletions', {
        method: 'POST',
        body: { id: 1, ...completions },
      });
    }
  },
};

// API Time Tracker
export const timeTrackerAPI = {
  getEntries: () => request('/timeEntries'),
  getEntry: (id) => request(`/timeEntries/${id}`),
  createEntry: (entry) => request('/timeEntries', {
    method: 'POST',
    body: entry,
  }),
  updateEntry: (id, entry) => request(`/timeEntries/${id}`, {
    method: 'PATCH',
    body: entry,
  }),
  deleteEntry: (id) => request(`/timeEntries/${id}`, {
    method: 'DELETE',
  }),
  getActiveEntry: async () => {
    const data = await request('/timeActiveEntry');
    if (!data || data.length === 0) return null;
    // eslint-disable-next-line no-unused-vars
    const { id: _id, ...entry } = data[0];
    return entry;
  },
  setActiveEntry: async (entry) => {
    const existing = await request('/timeActiveEntry');
    if (entry) {
      if (existing && existing.length > 0) {
        return request(`/timeActiveEntry/${existing[0].id}`, {
          method: 'PATCH',
          body: { ...existing[0], ...entry },
        });
      } else {
        return request('/timeActiveEntry', {
          method: 'POST',
          body: { id: 1, ...entry },
        });
      }
    } else {
      // Supprimer toutes les entrées
      if (existing && existing.length > 0) {
        await Promise.all(existing.map(e => request(`/timeActiveEntry/${e.id}`, {
          method: 'DELETE',
        })));
      }
      return null;
    }
  },
  getProjects: async () => {
    const data = await request('/timeProjects');
    if (!data || !Array.isArray(data)) return [];
    return data.map(p => p.name || p);
  },
  updateProjects: async (projects) => {
    // Supprimer tous les projets existants
    const existing = await request('/timeProjects');
    if (existing && existing.length > 0) {
      await Promise.all(existing.map(p => request(`/timeProjects/${p.id}`, {
        method: 'DELETE',
      })));
    }
    // Créer les nouveaux projets
    const created = await Promise.all(projects.map((name, index) => 
      request('/timeProjects', {
        method: 'POST',
        body: { id: index + 1, name },
      })
    ));
    return created;
  },
};

// API App
export const appAPI = {
  getTheme: async () => {
    const data = await request('/appTheme');
    if (!data || data.length === 0) return { value: 'light' };
    return { value: data[0].value };
  },
  setTheme: async (theme) => {
    const existing = await request('/appTheme');
    if (existing && existing.length > 0) {
      return request(`/appTheme/${existing[0].id}`, {
        method: 'PATCH',
        body: { value: theme },
      });
    } else {
      return request('/appTheme', {
        method: 'POST',
        body: { id: 1, value: theme },
      });
    }
  },
  getSidebarCollapsed: async () => {
    const data = await request('/appSidebarCollapsed');
    if (!data || data.length === 0) return { value: false };
    return { value: data[0].value };
  },
  setSidebarCollapsed: async (collapsed) => {
    const existing = await request('/appSidebarCollapsed');
    if (existing && existing.length > 0) {
      return request(`/appSidebarCollapsed/${existing[0].id}`, {
        method: 'PATCH',
        body: { value: collapsed },
      });
    } else {
      return request('/appSidebarCollapsed', {
        method: 'POST',
        body: { id: 1, value: collapsed },
      });
    }
  },
  getNotifications: () => request('/appNotifications'),
  addNotification: (notification) => request('/appNotifications', {
    method: 'POST',
    body: notification,
  }),
  updateNotification: (id, notification) => request(`/appNotifications/${id}`, {
    method: 'PATCH',
    body: notification,
  }),
  deleteNotification: (id) => request(`/appNotifications/${id}`, {
    method: 'DELETE',
  }),
};

// Export de l'erreur personnalisée
export { APIError };

