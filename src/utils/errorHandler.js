import toast from 'react-hot-toast';

// Gestionnaire d'erreurs centralisé
export class ErrorHandler {
  static handle(error, context = '') {
    console.error(`[ErrorHandler] ${context}:`, error);

    // Si c'est une erreur API
    if (error.name === 'APIError') {
      return this.handleAPIError(error, context);
    }

    // Erreur réseau
    if (error.message?.includes('fetch') || error.message?.includes('network')) {
      toast.error('Erreur de connexion. Vérifiez que le serveur JSON est démarré.');
      return;
    }

    // Erreur générique
    toast.error(error.message || 'Une erreur est survenue');
  }

  static handleAPIError(error, context) {
    const { status, message, data } = error;

    // Si le serveur n'est pas disponible, ne pas afficher de toast à chaque requête
    // On affichera un message une seule fois
    if (data?.serverUnavailable && status === 0) {
      // Ne pas spammer les toasts, on affichera un message dans le DataLoader
      return;
    }

    switch (status) {
      case 400:
        toast.error(data?.message || message || 'Requête invalide');
        break;
      case 401:
        toast.error('Non autorisé');
        break;
      case 403:
        toast.error('Accès interdit');
        break;
      case 404:
        // Ne pas afficher d'erreur pour 404 si c'est une ressource optionnelle
        if (!context.includes('Chargement')) {
          toast.error('Ressource non trouvée');
        }
        break;
      case 422:
        toast.error(data?.message || 'Données invalides');
        break;
      case 500:
        toast.error('Erreur serveur. Veuillez réessayer plus tard.');
        break;
      default:
        if (status !== 0) {
          toast.error(message || 'Une erreur est survenue');
        }
    }
  }

  static async withErrorHandling(asyncFn, context = '') {
    try {
      return await asyncFn();
    } catch (error) {
      this.handle(error, context);
      throw error;
    }
  }
}

// Validation des données
export class Validator {
  static validateTask(task) {
    const errors = [];

    if (!task.title || task.title.trim().length === 0) {
      errors.push('Le titre est requis');
    }

    if (task.title && task.title.length > 200) {
      errors.push('Le titre ne peut pas dépasser 200 caractères');
    }

    if (task.description && task.description.length > 2000) {
      errors.push('La description ne peut pas dépasser 2000 caractères');
    }

    if (task.priority && !['low', 'medium', 'high'].includes(task.priority)) {
      errors.push('Priorité invalide');
    }

    if (task.tags && !Array.isArray(task.tags)) {
      errors.push('Les tags doivent être un tableau');
    }

    if (task.tags && task.tags.length > 10) {
      errors.push('Maximum 10 tags autorisés');
    }

    if (errors.length > 0) {
      throw new Error(errors.join(', '));
    }

    return true;
  }

  static validateNote(note) {
    const errors = [];

    if (!note.title || note.title.trim().length === 0) {
      errors.push('Le titre est requis');
    }

    if (note.title && note.title.length > 200) {
      errors.push('Le titre ne peut pas dépasser 200 caractères');
    }

    if (note.content && note.content.length > 100000) {
      errors.push('Le contenu est trop long');
    }

    if (errors.length > 0) {
      throw new Error(errors.join(', '));
    }

    return true;
  }

  static validateHabit(habit) {
    const errors = [];

    if (!habit.name || habit.name.trim().length === 0) {
      errors.push('Le nom est requis');
    }

    if (habit.name && habit.name.length > 100) {
      errors.push('Le nom ne peut pas dépasser 100 caractères');
    }

    if (habit.frequency && !['daily', 'weekly'].includes(habit.frequency)) {
      errors.push('Fréquence invalide');
    }

    if (habit.goal && (habit.goal < 1 || habit.goal > 10)) {
      errors.push('L\'objectif doit être entre 1 et 10');
    }

    if (errors.length > 0) {
      throw new Error(errors.join(', '));
    }

    return true;
  }

  static validatePomodoroSettings(settings) {
    const errors = [];

    if (settings.focusTime && (settings.focusTime < 1 || settings.focusTime > 60)) {
      errors.push('Le temps de focus doit être entre 1 et 60 minutes');
    }

    if (settings.shortBreak && (settings.shortBreak < 1 || settings.shortBreak > 30)) {
      errors.push('La pause courte doit être entre 1 et 30 minutes');
    }

    if (settings.longBreak && (settings.longBreak < 1 || settings.longBreak > 60)) {
      errors.push('La pause longue doit être entre 1 et 60 minutes');
    }

    if (settings.longBreakInterval && (settings.longBreakInterval < 2 || settings.longBreakInterval > 10)) {
      errors.push('L\'intervalle de pause longue doit être entre 2 et 10');
    }

    if (errors.length > 0) {
      throw new Error(errors.join(', '));
    }

    return true;
  }
}

