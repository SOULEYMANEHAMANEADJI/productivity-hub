import { useState, useEffect } from 'react';
import { useHabitsStore } from '../../store/useHabitsStore';
import Modal from '../common/Modal';
import { Save } from 'lucide-react';

const COLORS = [
  '#0ea5e9', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6',
  '#ec4899', '#06b6d4', '#84cc16', '#f97316', '#6366f1',
];

const ICONS = ['🎯', '💪', '📚', '🏃', '🧘', '💧', '🥗', '😴', '✍️', '🎨'];

export default function HabitModal({ habit, onClose }) {
  const { addHabit, updateHabit } = useHabitsStore();
  
  const [formData, setFormData] = useState({
    name: '',
    color: COLORS[0],
    icon: ICONS[0],
    frequency: 'daily',
    goal: 1,
    reminder: null,
  });
  
  useEffect(() => {
    if (habit) {
      setFormData({
        name: habit.name,
        color: habit.color,
        icon: habit.icon,
        frequency: habit.frequency,
        goal: habit.goal,
        reminder: habit.reminder,
      });
    }
  }, [habit]);
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.name.trim()) {
      alert('Le nom est requis');
      return;
    }
    
    try {
      if (habit) {
        await updateHabit(habit.id, formData);
      } else {
        await addHabit(formData);
      }
      
      onClose();
    } catch (error) {
      console.error('Erreur lors de la sauvegarde de l\'habitude:', error);
      alert('Erreur lors de la sauvegarde. Veuillez réessayer.');
    }
  };
  
  return (
    <Modal onClose={onClose} title={habit ? '✏️ Modifier l\'habitude' : '➕ Nouvelle habitude'}>
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Name */}
        <div>
          <label className="block text-sm font-medium mb-2">
            Nom *
          </label>
          <input
            type="text"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            className="input w-full"
            placeholder="Ex: Boire 2L d'eau"
            required
          />
        </div>
        
        {/* Icon */}
        <div>
          <label className="block text-sm font-medium mb-2">
            Icône
          </label>
          <div className="grid grid-cols-10 gap-2">
            {ICONS.map(icon => (
              <button
                key={icon}
                type="button"
                onClick={() => setFormData({ ...formData, icon })}
                className={`p-3 text-2xl rounded-lg border-2 transition-all ${
                  formData.icon === icon
                    ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                    : 'border-gray-300 dark:border-gray-700 hover:border-gray-400'
                }`}
              >
                {icon}
              </button>
            ))}
          </div>
        </div>
        
        {/* Color */}
        <div>
          <label className="block text-sm font-medium mb-2">
            Couleur
          </label>
          <div className="flex flex-wrap gap-2">
            {COLORS.map(color => (
              <button
                key={color}
                type="button"
                onClick={() => setFormData({ ...formData, color })}
                className={`w-10 h-10 rounded-lg border-2 transition-all ${
                  formData.color === color
                    ? 'border-gray-900 dark:border-white scale-110'
                    : 'border-gray-300 dark:border-gray-700'
                }`}
                style={{ backgroundColor: color }}
              />
            ))}
          </div>
        </div>
        
        {/* Frequency */}
        <div>
          <label className="block text-sm font-medium mb-2">
            Fréquence
          </label>
          <select
            value={formData.frequency}
            onChange={(e) => setFormData({ ...formData, frequency: e.target.value })}
            className="input w-full"
          >
            <option value="daily">Quotidien</option>
            <option value="weekly">Hebdomadaire</option>
          </select>
        </div>
        
        {/* Goal */}
        <div>
          <label className="block text-sm font-medium mb-2">
            Objectif (par jour/semaine)
          </label>
          <input
            type="number"
            min="1"
            max="10"
            value={formData.goal}
            onChange={(e) => setFormData({ ...formData, goal: parseInt(e.target.value) || 1 })}
            className="input w-full"
          />
        </div>
        
        {/* Actions */}
        <div className="flex gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
          <button type="submit" className="btn-primary flex-1 flex items-center justify-center gap-2">
            <Save size={20} />
            {habit ? 'Enregistrer' : 'Créer'}
          </button>
          <button type="button" onClick={onClose} className="btn-secondary px-6">
            Annuler
          </button>
        </div>
      </form>
    </Modal>
  );
}

