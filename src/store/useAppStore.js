import { create } from 'zustand';
import { appAPI } from '../utils/api';
import { ErrorHandler } from '../utils/errorHandler';

export const useAppStore = create((set, get) => {
  // Charger les données depuis l'API
  const loadData = async () => {
    try {
      const [theme, sidebarCollapsed, notifications] = await Promise.allSettled([
        appAPI.getTheme(),
        appAPI.getSidebarCollapsed(),
        appAPI.getNotifications(),
      ]);

      set({
        theme: theme.status === 'fulfilled' ? (theme.value?.value || 'light') : 'light',
        sidebarCollapsed: sidebarCollapsed.status === 'fulfilled' ? (sidebarCollapsed.value?.value || false) : false,
        notifications: notifications.status === 'fulfilled' ? (notifications.value || []) : [],
      });
    } catch (error) {
      if (!error?.data?.serverUnavailable) {
        ErrorHandler.handle(error, 'Chargement App');
      }
    }
  };

  return {
    // État
    theme: 'light',
    sidebarCollapsed: false,
    mobileMenuOpen: false,
    notifications: [],
    loading: false,
    error: null,

    // Charger les données
    loadData,

    // Actions thème
    toggleTheme: async () => {
      try {
        const newTheme = get().theme === 'light' ? 'dark' : 'light';
        
        // Mettre à jour l'état local immédiatement
        set({ theme: newTheme });
        
        // Essayer de sauvegarder sur le serveur
        try {
          await appAPI.setTheme(newTheme);
        } catch (apiError) {
          if (!apiError?.data?.serverUnavailable) {
            throw apiError;
          }
        }
      } catch (error) {
        if (!error?.data?.serverUnavailable) {
          ErrorHandler.handle(error, 'Changement de thème');
          throw error;
        }
      }
    },

    setTheme: async (theme) => {
      try {
        // Mettre à jour l'état local immédiatement
        set({ theme });
        
        // Essayer de sauvegarder sur le serveur
        try {
          await appAPI.setTheme(theme);
        } catch (apiError) {
          if (!apiError?.data?.serverUnavailable) {
            throw apiError;
          }
        }
      } catch (error) {
        if (!error?.data?.serverUnavailable) {
          ErrorHandler.handle(error, 'Définition du thème');
          throw error;
        }
      }
    },

    // Actions mobile menu
    toggleMobileMenu: () => {
      set({ mobileMenuOpen: !get().mobileMenuOpen });
    },

    closeMobileMenu: () => {
      set({ mobileMenuOpen: false });
    },

    // Actions sidebar
    toggleSidebar: async () => {
      try {
        const newState = !get().sidebarCollapsed;
        
        // Mettre à jour l'état local immédiatement
        set({ sidebarCollapsed: newState });
        
        // Essayer de sauvegarder sur le serveur
        try {
          await appAPI.setSidebarCollapsed(newState);
        } catch (apiError) {
          if (!apiError?.data?.serverUnavailable) {
            throw apiError;
          }
        }
      } catch (error) {
        if (!error?.data?.serverUnavailable) {
          ErrorHandler.handle(error, 'Toggle sidebar');
          throw error;
        }
      }
    },

    // Notifications
    addNotification: async (notification) => {
      try {
        const newNotification = {
          id: Date.now().toString(),
          timestamp: new Date().toISOString(),
          read: false,
          ...notification,
        };

        const created = await appAPI.addNotification(newNotification);

        set((state) => ({
          notifications: [...state.notifications, created],
        }));

        return created;
      } catch (error) {
        ErrorHandler.handle(error, 'Ajout de notification');
        throw error;
      }
    },

    markNotificationAsRead: async (id) => {
      try {
        const notification = get().notifications.find(n => n.id === id);
        if (!notification) return;

        await appAPI.updateNotification(id, { read: true });

        set((state) => ({
          notifications: state.notifications.map(notif =>
            notif.id === id ? { ...notif, read: true } : notif
          ),
        }));
      } catch (error) {
        ErrorHandler.handle(error, 'Marquer notification comme lue');
        throw error;
      }
    },

    clearNotifications: async () => {
      try {
        const notifications = get().notifications;
        await Promise.all(
          notifications.map(n => appAPI.deleteNotification(n.id))
        );

        set({ notifications: [] });
      } catch (error) {
        ErrorHandler.handle(error, 'Suppression des notifications');
        throw error;
      }
    },

    // Getters
    getUnreadCount: () => {
      return get().notifications.filter(n => !n.read).length;
    },
  };
});
