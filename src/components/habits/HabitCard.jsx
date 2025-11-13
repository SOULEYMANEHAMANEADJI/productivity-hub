import { useHabitsStore } from '../../store/useHabitsStore';
import { format, isToday, subDays } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Edit2, Trash2 } from 'lucide-react';

export default function HabitCard({ habit, onEdit }) {
  const { completions, toggleCompletion, getHabitStats, deleteHabit } = useHabitsStore();
  const stats = getHabitStats(habit.id);
  
  const habitCompletions = completions[habit.id] || {};
  
  // Générer les 7 derniers jours
  const last7Days = Array.from({ length: 7 }, (_, i) => subDays(new Date(), i)).reverse();
  
  const handleToggle = (date) => {
    toggleCompletion(habit.id, date);
  };
  
  return (
    <div className="card p-6">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div
            className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl"
            style={{ backgroundColor: `${habit.color}20`, color: habit.color }}
          >
            {habit.icon}
          </div>
          <div>
            <h3 className="font-semibold text-lg">{habit.name}</h3>
            <p className="text-sm text-gray-500">
              {habit.frequency === 'daily' ? 'Quotidien' : 'Hebdomadaire'}
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <button
            onClick={() => onEdit(habit)}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
            title="Modifier"
          >
            <Edit2 size={18} />
          </button>
          <button
            onClick={() => {
              if (confirm('Supprimer cette habitude ?')) {
                deleteHabit(habit.id);
              }
            }}
            className="p-2 hover:bg-red-100 dark:hover:bg-red-900/30 text-red-600 rounded-lg transition-colors"
            title="Supprimer"
          >
            <Trash2 size={18} />
          </button>
        </div>
      </div>
      
      {/* Stats */}
      {stats && (
        <div className="grid grid-cols-3 gap-3 mb-4">
          <div className="text-center p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
            <p className="text-2xl font-bold text-blue-600">{stats.currentStreak}</p>
            <p className="text-xs text-gray-600 dark:text-gray-400">Série actuelle</p>
          </div>
          <div className="text-center p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
            <p className="text-2xl font-bold text-green-600">{stats.bestStreak}</p>
            <p className="text-xs text-gray-600 dark:text-gray-400">Meilleure série</p>
          </div>
          <div className="text-center p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
            <p className="text-2xl font-bold text-purple-600">{stats.completionRate}%</p>
            <p className="text-xs text-gray-600 dark:text-gray-400">Taux</p>
          </div>
        </div>
      )}
      
      {/* Last 7 Days */}
      <div className="mb-4">
        <p className="text-sm font-medium mb-2">7 derniers jours</p>
        <div className="flex gap-2">
          {last7Days.map((date, index) => {
            const dateStr = format(date, 'yyyy-MM-dd');
            const isCompleted = habitCompletions[dateStr];
            const isTodayDate = isToday(date);
            
            return (
              <button
                key={index}
                onClick={() => handleToggle(date)}
                className={`flex-1 aspect-square rounded-lg border-2 transition-all ${
                  isCompleted
                    ? 'bg-green-500 border-green-500 text-white'
                    : 'bg-gray-100 dark:bg-gray-800 border-gray-300 dark:border-gray-700 hover:border-gray-400'
                } ${isTodayDate ? 'ring-2 ring-primary-500' : ''}`}
                title={format(date, 'EEEE d MMM', { locale: fr })}
              >
                <div className="flex flex-col items-center justify-center h-full">
                  <span className="text-xs font-medium">
                    {format(date, 'd')}
                  </span>
                  {isCompleted && (
                    <span className="text-lg">✓</span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
        <div className="flex justify-between text-xs text-gray-500 mt-1">
          <span>{format(last7Days[0], 'd MMM', { locale: fr })}</span>
          <span>Aujourd'hui</span>
        </div>
      </div>
    </div>
  );
}

