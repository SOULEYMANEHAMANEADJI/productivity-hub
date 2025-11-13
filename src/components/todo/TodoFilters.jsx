import { useState } from 'react';
import { useTodoStore } from '../../store/useTodoStore';
import { X, Search } from 'lucide-react';

export default function TodoFilters({ onClose }) {
  const { filter, setFilter, clearFilters, tasks } = useTodoStore();
  const [localFilter, setLocalFilter] = useState(filter);
  
  // Récupérer tous les tags uniques
  const allTags = [...new Set(tasks.flatMap(t => t.tags || []))];
  
  const handleApply = () => {
    setFilter(localFilter);
    onClose();
  };
  
  const handleClear = () => {
    clearFilters();
    setLocalFilter({ priority: 'all', tags: [], search: '' });
  };
  
  const toggleTag = (tag) => {
    setLocalFilter({
      ...localFilter,
      tags: localFilter.tags.includes(tag)
        ? localFilter.tags.filter(t => t !== tag)
        : [...localFilter.tags, tag],
    });
  };
  
  return (
    <div className="card p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold">🔍 Filtres</h3>
        <button
          onClick={onClose}
          className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"
        >
          <X size={20} />
        </button>
      </div>
      
      <div className="space-y-4">
        {/* Search */}
        <div>
          <label className="block text-sm font-medium mb-2 flex items-center gap-2">
            <Search size={16} />
            Recherche
          </label>
          <input
            type="text"
            value={localFilter.search}
            onChange={(e) => setLocalFilter({ ...localFilter, search: e.target.value })}
            className="input w-full"
            placeholder="Rechercher dans les tâches..."
          />
        </div>
        
        {/* Priority */}
        <div>
          <label className="block text-sm font-medium mb-2">Priorité</label>
          <select
            value={localFilter.priority}
            onChange={(e) => setLocalFilter({ ...localFilter, priority: e.target.value })}
            className="input w-full"
          >
            <option value="all">Toutes</option>
            <option value="high">🔴 Haute</option>
            <option value="medium">🟡 Moyenne</option>
            <option value="low">🟢 Basse</option>
          </select>
        </div>
        
        {/* Tags */}
        {allTags.length > 0 && (
          <div>
            <label className="block text-sm font-medium mb-2">Tags</label>
            <div className="flex flex-wrap gap-2">
              {allTags.map(tag => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => toggleTag(tag)}
                  className={`badge ${
                    localFilter.tags.includes(tag)
                      ? 'badge-primary'
                      : 'badge-secondary'
                  } cursor-pointer transition-all`}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>
        )}
        
        {/* Actions */}
        <div className="flex gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
          <button onClick={handleApply} className="btn-primary flex-1">
            Appliquer
          </button>
          <button onClick={handleClear} className="btn-secondary">
            Réinitialiser
          </button>
        </div>
      </div>
    </div>
  );
}

