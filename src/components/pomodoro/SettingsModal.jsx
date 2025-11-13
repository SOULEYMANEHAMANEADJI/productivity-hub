import { useState } from 'react';
import { usePomodoroStore } from '../../store/usePomodoroStore';
import Modal from '../common/Modal';
import { Save, Bell, Volume2, Clock } from 'lucide-react';

export default function SettingsModal({ onClose }) {
  const { settings, updateSettings } = usePomodoroStore();
  const [formData, setFormData] = useState(settings);
  
  const handleSubmit = (e) => {
    e.preventDefault();
    updateSettings(formData);
    onClose();
  };
  
  return (
    <Modal onClose={onClose} title="⚙️ Paramètres Pomodoro">
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Durées */}
        <div className="space-y-4">
          <h3 className="font-semibold text-lg flex items-center gap-2">
            <Clock size={20} />
            Durées (en minutes)
          </h3>
          
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">
                🍅 Focus
              </label>
              <input
                type="number"
                min="1"
                max="60"
                value={formData.focusTime}
                onChange={(e) => setFormData({ ...formData, focusTime: parseInt(e.target.value) || 25 })}
                className="input w-full"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-2">
                ☕ Pause courte
              </label>
              <input
                type="number"
                min="1"
                max="30"
                value={formData.shortBreak}
                onChange={(e) => setFormData({ ...formData, shortBreak: parseInt(e.target.value) || 5 })}
                className="input w-full"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-2">
                🌴 Pause longue
              </label>
              <input
                type="number"
                min="1"
                max="60"
                value={formData.longBreak}
                onChange={(e) => setFormData({ ...formData, longBreak: parseInt(e.target.value) || 15 })}
                className="input w-full"
              />
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-2">
              Pause longue après (nombre de focus)
            </label>
            <input
              type="number"
              min="2"
              max="10"
              value={formData.longBreakInterval}
              onChange={(e) => setFormData({ ...formData, longBreakInterval: parseInt(e.target.value) || 4 })}
              className="input w-full"
            />
          </div>
        </div>
        
        {/* Auto-start */}
        <div className="space-y-3">
          <h3 className="font-semibold text-lg">🚀 Démarrage automatique</h3>
          
          <label className="flex items-center gap-3 cursor-pointer p-3 hover:bg-gray-50 dark:hover:bg-gray-800 rounded-lg transition-colors">
            <input
              type="checkbox"
              checked={formData.autoStartBreaks}
              onChange={(e) => setFormData({ ...formData, autoStartBreaks: e.target.checked })}
              className="w-5 h-5 text-primary-600 rounded focus:ring-2 focus:ring-primary-500"
            />
            <span>Démarrer automatiquement les pauses</span>
          </label>
          
          <label className="flex items-center gap-3 cursor-pointer p-3 hover:bg-gray-50 dark:hover:bg-gray-800 rounded-lg transition-colors">
            <input
              type="checkbox"
              checked={formData.autoStartPomodoros}
              onChange={(e) => setFormData({ ...formData, autoStartPomodoros: e.target.checked })}
              className="w-5 h-5 text-primary-600 rounded focus:ring-2 focus:ring-primary-500"
            />
            <span>Démarrer automatiquement les sessions focus</span>
          </label>
        </div>
        
        {/* Notifications */}
        <div className="space-y-3">
          <h3 className="font-semibold text-lg flex items-center gap-2">
            <Bell size={20} />
            Notifications
          </h3>
          
          <label className="flex items-center gap-3 cursor-pointer p-3 hover:bg-gray-50 dark:hover:bg-gray-800 rounded-lg transition-colors">
            <input
              type="checkbox"
              checked={formData.soundEnabled}
              onChange={(e) => setFormData({ ...formData, soundEnabled: e.target.checked })}
              className="w-5 h-5 text-primary-600 rounded focus:ring-2 focus:ring-primary-500"
            />
            <Volume2 size={18} />
            <span>Activer le son</span>
          </label>
          
          <label className="flex items-center gap-3 cursor-pointer p-3 hover:bg-gray-50 dark:hover:bg-gray-800 rounded-lg transition-colors">
            <input
              type="checkbox"
              checked={formData.notificationsEnabled}
              onChange={(e) => setFormData({ ...formData, notificationsEnabled: e.target.checked })}
              className="w-5 h-5 text-primary-600 rounded focus:ring-2 focus:ring-primary-500"
            />
            <Bell size={18} />
            <span>Notifications navigateur</span>
          </label>
        </div>
        
        {/* Boutons */}
        <div className="flex gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
          <button type="submit" className="btn-primary flex-1 flex items-center justify-center gap-2">
            <Save size={20} />
            Enregistrer
          </button>
          <button type="button" onClick={onClose} className="btn-secondary px-6">
            Annuler
          </button>
        </div>
      </form>
    </Modal>
  );
}

