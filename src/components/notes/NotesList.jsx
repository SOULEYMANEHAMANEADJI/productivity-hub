import { useState, useMemo, useEffect } from 'react';
import { useNotesStore } from '../../store/useNotesStore';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Search, Pin, Trash2, Copy, ArrowUpDown } from 'lucide-react';
import { useDebounce } from '../../hooks/useDebounce';
import Pagination from '../common/Pagination';

export default function NotesList({ onSelectNote }) {
  const {
    notes,
    folders,
    activeNoteId,
    setActiveNote,
    deleteNote,
    duplicateNote,
    togglePin,
    searchNotes,
  } = useNotesStore();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFolder, setSelectedFolder] = useState('all');
  const [sortBy, setSortBy] = useState('date'); // 'date', 'title', 'created'
  const [sortOrder, setSortOrder] = useState('desc'); // 'asc', 'desc'
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 20;
  const debouncedSearch = useDebounce(searchQuery, 300);
  
  // Filtrer et trier les notes
  const filteredNotes = useMemo(() => {
    let filtered = notes;
    
    // Filtrer par dossier
    if (selectedFolder !== 'all') {
      filtered = filtered.filter(note => note.folderId === selectedFolder);
    }
    
    // Recherche
    if (debouncedSearch) {
      filtered = searchNotes(debouncedSearch);
      if (selectedFolder !== 'all') {
        filtered = filtered.filter(note => note.folderId === selectedFolder);
      }
    }
    
    // Trier
    const sorted = [...filtered].sort((a, b) => {
      // Épinglées en premier
      if (a.pinned && !b.pinned) return -1;
      if (!a.pinned && b.pinned) return 1;
      
      // Tri selon le critère sélectionné
      let comparison = 0;
      switch (sortBy) {
        case 'title':
          comparison = a.title.localeCompare(b.title);
          break;
        case 'created':
          comparison = new Date(a.createdAt) - new Date(b.createdAt);
          break;
        case 'date':
        default:
          comparison = new Date(a.updatedAt) - new Date(b.updatedAt);
          break;
      }
      
      return sortOrder === 'asc' ? comparison : -comparison;
    });
    
    return sorted;
  }, [notes, selectedFolder, debouncedSearch, sortBy, sortOrder, searchNotes]);
  
  // Pagination
  const totalPages = Math.ceil(filteredNotes.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedNotes = filteredNotes.slice(startIndex, endIndex);
  
  // Réinitialiser la page si les filtres changent
  useEffect(() => {
    setCurrentPage(1);
  }, [selectedFolder, debouncedSearch]);
  
  const getFolderName = (folderId) => {
    const folder = folders.find(f => f.id === folderId);
    return folder ? folder.name : 'Sans dossier';
  };
  
  const getFolderColor = (folderId) => {
    const folder = folders.find(f => f.id === folderId);
    return folder ? folder.color : '#6b7280';
  };
  
  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="p-4 border-b border-gray-200 dark:border-gray-700 space-y-3">
        {/* Search */}
        <div className="relative">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="input w-full pl-10"
            placeholder="Rechercher des notes..."
          />
        </div>
        
        {/* Folder Filter */}
        <select
          value={selectedFolder}
          onChange={(e) => {
            setSelectedFolder(e.target.value);
            setCurrentPage(1);
          }}
          className="input w-full"
        >
          <option value="all">Tous les dossiers</option>
          {folders.map(folder => (
            <option key={folder.id} value={folder.id}>{folder.name}</option>
          ))}
        </select>
        
        {/* Tri */}
        <div className="flex items-center gap-2">
          <select
            value={sortBy}
            onChange={(e) => {
              setSortBy(e.target.value);
              setCurrentPage(1);
            }}
            className="input flex-1 text-sm"
          >
            <option value="date">Date de modification</option>
            <option value="created">Date de création</option>
            <option value="title">Titre</option>
          </select>
          <button
            onClick={() => {
              setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
              setCurrentPage(1);
            }}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors"
            title={`Trier ${sortOrder === 'asc' ? 'décroissant' : 'croissant'}`}
          >
            <ArrowUpDown size={16} />
          </button>
        </div>
      </div>
      
      {/* Notes List */}
      <div className="flex-1 overflow-y-auto p-2">
        {filteredNotes.length === 0 ? (
          <div className="text-center py-12 text-gray-400">
            <p className="mb-2">Aucune note</p>
            <p className="text-sm">Créez votre première note !</p>
          </div>
        ) : (
          <>
            <div className="space-y-2">
              {paginatedNotes.map(note => (
              <div
                key={note.id}
                onClick={() => {
                  setActiveNote(note.id);
                  onSelectNote(note);
                }}
                className={`p-3 rounded-lg cursor-pointer transition-all border-2 group ${
                  activeNoteId === note.id
                    ? 'bg-primary-50 dark:bg-primary-900/20 border-primary-500'
                    : 'bg-white dark:bg-gray-800 border-transparent hover:border-gray-300 dark:hover:border-gray-700'
                }`}
              >
                {/* Header */}
                <div className="flex items-start justify-between mb-2">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      {note.pinned && (
                        <Pin size={14} className="text-yellow-600 flex-shrink-0" fill="currentColor" />
                      )}
                      <h4 className="font-semibold text-sm truncate">{note.title}</h4>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-gray-500">
                      <span
                        className="w-2 h-2 rounded-full"
                        style={{ backgroundColor: getFolderColor(note.folderId) }}
                      />
                      <span>{getFolderName(note.folderId)}</span>
                    </div>
                  </div>
                  
                  {/* Actions */}
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100">
                    <button
                      onClick={async (e) => {
                        e.stopPropagation();
                        try {
                          await togglePin(note.id);
                        } catch (error) {
                          console.error('Erreur lors de l\'épinglage:', error);
                        }
                      }}
                      className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"
                      title={note.pinned ? 'Désépingler' : 'Épingler'}
                    >
                      <Pin size={14} className={note.pinned ? 'text-yellow-600' : ''} />
                    </button>
                    <button
                      onClick={async (e) => {
                        e.stopPropagation();
                        try {
                          await duplicateNote(note.id);
                        } catch (error) {
                          console.error('Erreur lors de la duplication:', error);
                        }
                      }}
                      className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"
                      title="Dupliquer"
                    >
                      <Copy size={14} />
                    </button>
                    <button
                      onClick={async (e) => {
                        e.stopPropagation();
                        if (confirm('Supprimer cette note ?')) {
                          try {
                            await deleteNote(note.id);
                          } catch (error) {
                            console.error('Erreur lors de la suppression:', error);
                          }
                        }
                      }}
                      className="p-1 hover:bg-red-100 dark:hover:bg-red-900/30 text-red-600 rounded"
                      title="Supprimer"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
                
                {/* Preview */}
                <p className="text-xs text-gray-600 dark:text-gray-400 line-clamp-2 mb-2">
                  {note.content.substring(0, 100)}
                </p>
                
                {/* Tags */}
                {note.tags && note.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {note.tags.map((tag, index) => (
                      <span key={index} className="badge badge-primary text-xs">
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
                
                {/* Date */}
                <p className="text-xs text-gray-500 mt-2">
                  {format(new Date(note.updatedAt), 'd MMM yyyy, HH:mm', { locale: fr })}
                </p>
              </div>
              ))}
            </div>
            
            {/* Pagination */}
            {filteredNotes.length > itemsPerPage && (
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={setCurrentPage}
                itemsPerPage={itemsPerPage}
                totalItems={filteredNotes.length}
              />
            )}
          </>
        )}
      </div>
    </div>
  );
}

