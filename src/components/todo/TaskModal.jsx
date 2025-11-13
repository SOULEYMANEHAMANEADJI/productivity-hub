import { useState, useEffect } from 'react';
import { useTodoStore } from '../../store/useTodoStore';
import Modal from '../common/Modal';
import { Save, X } from 'lucide-react';

export default function TaskModal({ task, onClose }) {
  const { addTask, updateTask, columns } = useTodoStore();
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    priority: 'medium',
    tags: [],
    dueDate: '',
    columnId: 'todo',
  });
  
  const [tagInput, setTagInput] = useState('');
  
  useEffect(() => {
    if (task) {
      const columnId = Object.keys(columns).find(col =>
        columns[col].taskIds.includes(task.id)
      );
      setFormData({
        title: task.title,
        description: task.description || '',
        priority: task.priority || 'medium',
        tags: task.tags || [],
        dueDate: task.dueDate ? new Date(task.dueDate).toISOString().split('T')[0] : '',
        columnId: columnId || 'todo',
      });
    }
  }, [task, columns]);
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.title.trim()) {
      alert('Le titre est requis');
      return;
    }
    
    const taskData = {
      title: formData.title.trim(),
      description: formData.description.trim(),
      priority: formData.priority,
      tags: formData.tags,
      dueDate: formData.dueDate || null,
    };
    
    try {
      if (task) {
        // Update existing task
        await updateTask(task.id, taskData);
        
        // Move to different column if needed
        const currentColumn = Object.keys(columns).find(col =>
          columns[col].taskIds.includes(task.id)
        );
        if (currentColumn && currentColumn !== formData.columnId) {
          const { moveTask } = useTodoStore.getState();
          await moveTask(task.id, currentColumn, formData.columnId, 0);
        }
      } else {
        // Create new task
        const newTask = await addTask(taskData);
        if (formData.columnId !== 'todo') {
          const { moveTask } = useTodoStore.getState();
          await moveTask(newTask.id, 'todo', formData.columnId, 0);
        }
      }
      
      onClose();
    } catch (error) {
      console.error('Erreur lors de la sauvegarde de la tâche:', error);
      alert('Erreur lors de la sauvegarde. Veuillez réessayer.');
    }
  };
  
  const handleAddTag = () => {
    if (tagInput.trim() && !formData.tags.includes(tagInput.trim())) {
      setFormData({
        ...formData,
        tags: [...formData.tags, tagInput.trim()],
      });
      setTagInput('');
    }
  };
  
  const handleRemoveTag = (tagToRemove) => {
    setFormData({
      ...formData,
      tags: formData.tags.filter(tag => tag !== tagToRemove),
    });
  };
  
  return (
    <Modal onClose={onClose} title={task ? '✏️ Modifier la tâche' : '➕ Nouvelle tâche'}>
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Title */}
        <div>
          <label className="block text-sm font-medium mb-2">
            Titre *
          </label>
          <input
            type="text"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            className="input w-full"
            placeholder="Nom de la tâche"
            required
          />
        </div>
        
        {/* Description */}
        <div>
          <label className="block text-sm font-medium mb-2">
            Description
          </label>
          <textarea
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            className="input w-full min-h-[100px] resize-none"
            placeholder="Détails de la tâche..."
          />
        </div>
        
        {/* Priority & Column */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-2">
              Priorité
            </label>
            <select
              value={formData.priority}
              onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
              className="input w-full"
            >
              <option value="low">🟢 Basse</option>
              <option value="medium">🟡 Moyenne</option>
              <option value="high">🔴 Haute</option>
            </select>
          </div>
          
          {task && (
            <div>
              <label className="block text-sm font-medium mb-2">
                Colonne
              </label>
              <select
                value={formData.columnId}
                onChange={(e) => setFormData({ ...formData, columnId: e.target.value })}
                className="input w-full"
              >
                {Object.values(columns).map(col => (
                  <option key={col.id} value={col.id}>{col.title}</option>
                ))}
              </select>
            </div>
          )}
        </div>
        
        {/* Due Date */}
        <div>
          <label className="block text-sm font-medium mb-2">
            Date d'échéance
          </label>
          <input
            type="date"
            value={formData.dueDate}
            onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
            className="input w-full"
          />
        </div>
        
        {/* Tags */}
        <div>
          <label className="block text-sm font-medium mb-2">
            Tags
          </label>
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
              className="input flex-1"
              placeholder="Ajouter un tag (Entrée)"
            />
            <button
              type="button"
              onClick={handleAddTag}
              className="btn-secondary"
            >
              Ajouter
            </button>
          </div>
          {formData.tags.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {formData.tags.map((tag, index) => (
                <span
                  key={index}
                  className="badge badge-primary flex items-center gap-1"
                >
                  {tag}
                  <button
                    type="button"
                    onClick={() => handleRemoveTag(tag)}
                    className="ml-1 hover:text-red-600"
                  >
                    <X size={14} />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>
        
        {/* Actions */}
        <div className="flex gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
          <button type="submit" className="btn-primary flex-1 flex items-center justify-center gap-2">
            <Save size={20} />
            {task ? 'Enregistrer' : 'Créer'}
          </button>
          <button type="button" onClick={onClose} className="btn-secondary px-6">
            Annuler
          </button>
        </div>
      </form>
    </Modal>
  );
}

