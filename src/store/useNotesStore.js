import { create } from 'zustand';
import { notesAPI } from '../utils/api';
import { ErrorHandler } from '../utils/errorHandler';
import { Validator } from '../utils/errorHandler';

export const useNotesStore = create((set, get) => {
  // Charger les données depuis l'API
  const loadData = async () => {
    try {
      const [notes, folders, activeNoteId] = await Promise.allSettled([
        notesAPI.getNotes(),
        notesAPI.getFolders(),
        notesAPI.getActiveNoteId(),
      ]);

      set({
        notes: notes.status === 'fulfilled' ? (notes.value || []) : [],
        folders: folders.status === 'fulfilled' ? (folders.value || get().folders) : get().folders,
        activeNoteId: activeNoteId.status === 'fulfilled' ? (activeNoteId.value?.value || null) : null,
      });
    } catch (error) {
      if (!error?.data?.serverUnavailable) {
        ErrorHandler.handle(error, 'Chargement Notes');
      }
    }
  };

  return {
    // État
    notes: [],
    folders: [
      { id: 'default', name: 'Par défaut', parentId: null, color: '#6b7280' }
    ],
    activeNoteId: null,
    loading: false,
    error: null,

    // Charger les données
    loadData,

    // Actions Notes
    addNote: async (folderId = 'default') => {
      try {
        // Vérifier les doublons de titre
        const existingNotes = get().notes;
        let title = 'Nouvelle note';
        let counter = 1;
        while (existingNotes.some(n => n.title === title)) {
          title = `Nouvelle note (${counter})`;
          counter++;
        }

        const newNote = {
          id: Date.now().toString(),
          title,
          content: '',
          folderId,
          tags: [],
          pinned: false,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };

        Validator.validateNote(newNote);

        const created = await notesAPI.createNote(newNote);
        await notesAPI.setActiveNoteId(created.id);

        set((state) => ({
          notes: [...state.notes, created],
          activeNoteId: created.id,
        }));

        return created;
      } catch (error) {
        ErrorHandler.handle(error, 'Création de note');
        throw error;
      }
    },

    updateNote: async (id, updates) => {
      try {
        const note = get().notes.find(n => n.id === id);
        if (!note) throw new Error('Note non trouvée');

        const updatedNote = {
          ...note,
          ...updates,
          updatedAt: new Date().toISOString(),
        };

        Validator.validateNote(updatedNote);

        const result = await notesAPI.updateNote(id, updatedNote);

        set((state) => ({
          notes: state.notes.map(n => (n.id === id ? result : n)),
        }));

        return result;
      } catch (error) {
        ErrorHandler.handle(error, 'Mise à jour de note');
        throw error;
      }
    },

    deleteNote: async (id) => {
      try {
        await notesAPI.deleteNote(id);

        const activeNoteId = get().activeNoteId;
        if (activeNoteId === id) {
          await notesAPI.setActiveNoteId(null);
        }

        set((state) => ({
          notes: state.notes.filter(note => note.id !== id),
          activeNoteId: state.activeNoteId === id ? null : state.activeNoteId,
        }));
      } catch (error) {
        ErrorHandler.handle(error, 'Suppression de note');
        throw error;
      }
    },

    duplicateNote: async (id) => {
      try {
        const note = get().notes.find(n => n.id === id);
        if (!note) throw new Error('Note non trouvée');

        const newNote = {
          ...note,
          id: Date.now().toString(),
          title: `${note.title} (copie)`,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };

        const created = await notesAPI.createNote(newNote);

        set((state) => ({
          notes: [...state.notes, created],
        }));

        return created;
      } catch (error) {
        ErrorHandler.handle(error, 'Duplication de note');
        throw error;
      }
    },

    togglePin: async (id) => {
      try {
        const note = get().notes.find(n => n.id === id);
        if (!note) throw new Error('Note non trouvée');

        const updated = await notesAPI.updateNote(id, {
          pinned: !note.pinned,
        });

        set((state) => ({
          notes: state.notes.map(n => (n.id === id ? updated : n)),
        }));
      } catch (error) {
        ErrorHandler.handle(error, 'Épinglage de note');
        throw error;
      }
    },

    setActiveNote: async (id) => {
      try {
        await notesAPI.setActiveNoteId(id);
        set({ activeNoteId: id });
      } catch (error) {
        ErrorHandler.handle(error, 'Sélection de note');
        throw error;
      }
    },

    // Actions Folders
    addFolder: async (name, parentId = null) => {
      try {
        if (!name || name.trim().length === 0) {
          throw new Error('Le nom du dossier est requis');
        }

        const newFolder = {
          id: Date.now().toString(),
          name: name.trim(),
          parentId,
          color: '#' + Math.floor(Math.random() * 16777215).toString(16),
        };

        const created = await notesAPI.createFolder(newFolder);

        set((state) => ({
          folders: [...state.folders, created],
        }));

        return created;
      } catch (error) {
        ErrorHandler.handle(error, 'Création de dossier');
        throw error;
      }
    },

    updateFolder: async (id, updates) => {
      try {
        const result = await notesAPI.updateFolder(id, updates);

        set((state) => ({
          folders: state.folders.map(f => (f.id === id ? result : f)),
        }));

        return result;
      } catch (error) {
        ErrorHandler.handle(error, 'Mise à jour de dossier');
        throw error;
      }
    },

    deleteFolder: async (id) => {
      try {
        if (id === 'default') {
          throw new Error('Le dossier par défaut ne peut pas être supprimé');
        }

        await notesAPI.deleteFolder(id);

        // Déplacer les notes vers le dossier par défaut
        const notes = get().notes;
        const notesToUpdate = notes.filter(n => n.folderId === id);

        await Promise.all(
          notesToUpdate.map(note =>
            notesAPI.updateNote(note.id, { folderId: 'default' })
          )
        );

        set((state) => ({
          folders: state.folders.filter(f => f.id !== id),
          notes: state.notes.map(n =>
            n.folderId === id ? { ...n, folderId: 'default' } : n
          ),
        }));
      } catch (error) {
        ErrorHandler.handle(error, 'Suppression de dossier');
        throw error;
      }
    },

    // Getters
    searchNotes: (query) => {
      const notes = get().notes;
      const searchLower = query.toLowerCase();

      return notes.filter(note =>
        note.title.toLowerCase().includes(searchLower) ||
        note.content.toLowerCase().includes(searchLower) ||
        note.tags.some(tag => tag.toLowerCase().includes(searchLower))
      );
    },
  };
});
