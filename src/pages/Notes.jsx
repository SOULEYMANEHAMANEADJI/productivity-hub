import { useState } from 'react';
import { useNotesStore } from '../store/useNotesStore';
import NotesList from '../components/notes/NotesList';
import NoteEditor from '../components/notes/NoteEditor';
import FolderTree from '../components/notes/FolderTree';
import { Plus } from 'lucide-react';

export default function Notes() {
  const { notes, activeNoteId, addNote, setActiveNote } = useNotesStore();
  const [selectedNote, setSelectedNote] = useState(null);
  const [selectedFolder, setSelectedFolder] = useState('default');
  
  const activeNote = notes.find(n => n.id === activeNoteId) || selectedNote;
  
  const handleSelectNote = (note) => {
    setSelectedNote(note);
    setActiveNote(note.id);
  };
  
  const handleSelectFolder = (folderId) => {
    setSelectedFolder(folderId);
    const folderNotes = notes.filter(n => n.folderId === folderId);
    if (folderNotes.length > 0) {
      handleSelectNote(folderNotes[0]);
    }
  };
  
  const handleNewNote = async () => {
    try {
      const newNote = await addNote(selectedFolder);
      handleSelectNote(newNote);
    } catch (error) {
      console.error('Erreur lors de la création de la note:', error);
    }
  };
  
  return (
    <div className="max-w-7xl mx-auto min-h-[calc(100vh-8rem)]">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4 md:mb-6">
        <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold text-gradient">
          📝 Notes Markdown
        </h1>
        <button
          onClick={handleNewNote}
          className="btn-primary flex items-center justify-center gap-2 w-full sm:w-auto"
        >
          <Plus size={20} />
          Nouvelle note
        </button>
      </div>
      
      {/* Layout - Responsive */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 min-h-[calc(100vh-12rem)]">
        {/* Sidebar - Folders - Caché sur mobile si note sélectionnée */}
        <div className={`lg:col-span-2 card overflow-hidden ${
          activeNote ? 'hidden lg:block' : 'block'
        }`}>
          <FolderTree onSelectFolder={handleSelectFolder} />
        </div>
        
        {/* Notes List - Caché sur mobile si note sélectionnée */}
        <div className={`lg:col-span-3 card overflow-hidden ${
          activeNote ? 'hidden lg:block' : 'block'
        }`}>
          <NotesList onSelectNote={handleSelectNote} />
        </div>
        
        {/* Editor - Pleine largeur sur mobile si note sélectionnée */}
        <div className={`lg:col-span-7 card overflow-hidden ${
          activeNote ? 'col-span-1' : 'hidden lg:block'
        }`}>
          {activeNote ? (
            <>
              {/* Bouton retour sur mobile */}
              <div className="lg:hidden p-4 border-b border-gray-200 dark:border-gray-700">
                <button
                  onClick={async () => {
                    setSelectedNote(null);
                    try {
                      await setActiveNote(null);
                    } catch (error) {
                      console.error('Erreur:', error);
                    }
                  }}
                  className="btn-secondary text-sm"
                >
                  ← Retour à la liste
                </button>
              </div>
              <NoteEditor note={activeNote} />
            </>
          ) : (
            <div className="flex items-center justify-center h-full text-gray-400">
              <div className="text-center">
                <p className="text-lg mb-2">Sélectionnez une note</p>
                <p className="text-sm">ou créez-en une nouvelle</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

