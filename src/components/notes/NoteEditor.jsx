import { useState, useEffect } from 'react';
import { useNotesStore } from '../../store/useNotesStore';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Save, Eye, Edit2, Tag } from 'lucide-react';
import { useDebounce } from '../../hooks/useDebounce';

export default function NoteEditor({ note }) {
  const { updateNote } = useNotesStore();
  const [content, setContent] = useState(note?.content || '');
  const [title, setTitle] = useState(note?.title || '');
  const [isPreview, setIsPreview] = useState(false);
  const [showTags, setShowTags] = useState(false);
  const [tagInput, setTagInput] = useState('');
  
  const debouncedContent = useDebounce(content, 1000);
  const debouncedTitle = useDebounce(title, 500);
  
  useEffect(() => {
    if (note) {
      setContent(note.content || '');
      setTitle(note.title || '');
    }
  }, [note]);
  
  // Auto-save
  useEffect(() => {
    if (note && (debouncedContent !== note.content || debouncedTitle !== note.title)) {
      updateNote(note.id, {
        content: debouncedContent,
        title: debouncedTitle || 'Sans titre',
      });
    }
  }, [debouncedContent, debouncedTitle, note, updateNote]);
  
  const handleAddTag = () => {
    if (tagInput.trim() && note) {
      const currentTags = note.tags || [];
      if (!currentTags.includes(tagInput.trim())) {
        updateNote(note.id, {
          tags: [...currentTags, tagInput.trim()],
        });
        setTagInput('');
      }
    }
  };
  
  const handleRemoveTag = (tagToRemove) => {
    if (note) {
      updateNote(note.id, {
        tags: (note.tags || []).filter(tag => tag !== tagToRemove),
      });
    }
  };
  
  if (!note) {
    return (
      <div className="flex items-center justify-center h-full text-gray-400">
        <div className="text-center">
          <p className="text-lg mb-2">Sélectionnez une note</p>
          <p className="text-sm">ou créez-en une nouvelle</p>
        </div>
      </div>
    );
  }
  
  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="p-4 border-b border-gray-200 dark:border-gray-700">
        {/* Title */}
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="text-2xl font-bold bg-transparent border-none outline-none w-full mb-3"
          placeholder="Sans titre"
        />
        
        {/* Toolbar */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsPreview(!isPreview)}
              className={`btn-ghost flex items-center gap-2 ${
                isPreview ? 'bg-gray-100 dark:bg-gray-700' : ''
              }`}
            >
              {isPreview ? <Edit2 size={18} /> : <Eye size={18} />}
              {isPreview ? 'Éditer' : 'Aperçu'}
            </button>
            
            <button
              onClick={() => setShowTags(!showTags)}
              className={`btn-ghost flex items-center gap-2 ${
                showTags ? 'bg-gray-100 dark:bg-gray-700' : ''
              }`}
            >
              <Tag size={18} />
              Tags
            </button>
          </div>
          
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <Save size={16} />
            <span>Enregistré automatiquement</span>
          </div>
        </div>
        
        {/* Tags Input */}
        {showTags && (
          <div className="mt-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
            <div className="flex gap-2 mb-2">
              <input
                type="text"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddTag();
                  }
                }}
                className="input flex-1 text-sm"
                placeholder="Ajouter un tag (Entrée)"
              />
              <button onClick={handleAddTag} className="btn-secondary text-sm">
                Ajouter
              </button>
            </div>
            {note.tags && note.tags.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {note.tags.map((tag, index) => (
                  <span
                    key={index}
                    className="badge badge-primary flex items-center gap-1"
                  >
                    {tag}
                    <button
                      onClick={() => handleRemoveTag(tag)}
                      className="ml-1 hover:text-red-600"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
      
      {/* Editor/Preview */}
      <div className="flex-1 overflow-y-auto p-6">
        {isPreview ? (
          <div className="prose dark:prose-invert max-w-none">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {content || '*Commencez à écrire...*'}
            </ReactMarkdown>
          </div>
        ) : (
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="w-full h-full bg-transparent border-none outline-none resize-none font-mono text-sm"
            placeholder="Commencez à écrire en Markdown..."
          />
        )}
      </div>
    </div>
  );
}

