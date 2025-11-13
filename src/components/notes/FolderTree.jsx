import { useState } from 'react';
import { useNotesStore } from '../../store/useNotesStore';
import { Folder, FolderOpen, Plus, Edit2, Trash2, ChevronRight, ChevronDown } from 'lucide-react';

export default function FolderTree({ onSelectFolder }) {
  const { folders, notes, addFolder, deleteFolder } = useNotesStore();
  const [expandedFolders, setExpandedFolders] = useState(['default']);
  const [newFolderName, setNewFolderName] = useState('');
  
  const rootFolders = folders.filter(f => !f.parentId);
  
  const toggleFolder = (folderId) => {
    setExpandedFolders(prev =>
      prev.includes(folderId)
        ? prev.filter(id => id !== folderId)
        : [...prev, folderId]
    );
  };
  
  const handleAddFolder = () => {
    if (newFolderName.trim()) {
      addFolder(newFolderName.trim());
      setNewFolderName('');
    }
  };
  
  const handleDeleteFolder = (folderId) => {
    if (confirm('Supprimer ce dossier ? Les notes seront déplacées vers le dossier par défaut.')) {
      deleteFolder(folderId);
    }
  };
  
  const getNotesCount = (folderId) => {
    return notes.filter(note => note.folderId === folderId).length;
  };
  
  const renderFolder = (folder) => {
    const isExpanded = expandedFolders.includes(folder.id);
    const childFolders = folders.filter(f => f.parentId === folder.id);
    const notesCount = getNotesCount(folder.id);
    
    return (
      <div key={folder.id} className="select-none">
        <div
          className="flex items-center gap-2 p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg cursor-pointer group"
          onClick={() => onSelectFolder(folder.id)}
        >
          {childFolders.length > 0 ? (
            <button
              onClick={(e) => {
                e.stopPropagation();
                toggleFolder(folder.id);
              }}
              className="p-0.5"
            >
              {isExpanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
            </button>
          ) : (
            <div className="w-5" />
          )}
          
          {isExpanded ? (
            <FolderOpen size={18} style={{ color: folder.color }} />
          ) : (
            <Folder size={18} style={{ color: folder.color }} />
          )}
          
          <span className="flex-1 text-sm font-medium">{folder.name}</span>
          <span className="text-xs text-gray-500">{notesCount}</span>
          
          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100">
            {folder.id !== 'default' && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleDeleteFolder(folder.id);
                }}
                className="p-1 hover:bg-red-100 dark:hover:bg-red-900/30 text-red-600 rounded"
              >
                <Trash2 size={14} />
              </button>
            )}
          </div>
        </div>
        
        {isExpanded && childFolders.length > 0 && (
          <div className="ml-6 mt-1">
            {childFolders.map(child => renderFolder(child))}
          </div>
        )}
      </div>
    );
  };
  
  return (
    <div className="p-4 space-y-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold">📁 Dossiers</h3>
        <button
          onClick={handleAddFolder}
          className="p-1 hover:bg-gray-100 dark:hover:bg-gray-800 rounded"
          title="Nouveau dossier"
        >
          <Plus size={18} />
        </button>
      </div>
      
      {/* New Folder Input */}
      <div className="flex gap-2 mb-4">
        <input
          type="text"
          value={newFolderName}
          onChange={(e) => setNewFolderName(e.target.value)}
          onKeyPress={(e) => {
            if (e.key === 'Enter') {
              handleAddFolder();
            }
          }}
          className="input flex-1 text-sm"
          placeholder="Nouveau dossier..."
        />
        <button onClick={handleAddFolder} className="btn-secondary text-sm">
          <Plus size={16} />
        </button>
      </div>
      
      {/* Folders */}
      <div className="space-y-1">
        {rootFolders.map(folder => renderFolder(folder))}
      </div>
    </div>
  );
}

