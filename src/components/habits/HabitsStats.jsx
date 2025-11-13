import { useHabitsStore } from '../../store/useHabitsStore';
import { TrendingUp, Flame, Target, CheckCircle2 } from 'lucide-react';

export default function HabitsStats() {
  const { habits, getTodayCompletions, getHabitStats } = useHabitsStore();
  
  const todayCompletions = getTodayCompletions();
  const totalHabits = habits.length;
  
  // Calculer les stats globales
  const totalStreaks = habits.reduce((acc, habit) => {
    const stats = getHabitStats(habit.id);
    return acc + (stats?.currentStreak || 0);
  }, 0);
  
  const totalCompletions = habits.reduce((acc, habit) => {
    const stats = getHabitStats(habit.id);
    return acc + (stats?.total || 0);
  }, 0);
  
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
      <div className="card p-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-gray-600 dark:text-gray-400">Aujourd'hui</span>
          <CheckCircle2 size={20} className="text-green-600" />
        </div>
        <p className="text-2xl font-bold">
          {todayCompletions}/{totalHabits}
        </p>
      </div>
      
      <div className="card p-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-gray-600 dark:text-gray-400">Séries totales</span>
          <Flame size={20} className="text-orange-600" />
        </div>
        <p className="text-2xl font-bold text-orange-600">{totalStreaks}</p>
      </div>
      
      <div className="card p-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-gray-600 dark:text-gray-400">Total complétions</span>
          <Target size={20} className="text-blue-600" />
        </div>
        <p className="text-2xl font-bold text-blue-600">{totalCompletions}</p>
      </div>
      
      <div className="card p-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-gray-600 dark:text-gray-400">Habitudes</span>
          <TrendingUp size={20} className="text-purple-600" />
        </div>
        <p className="text-2xl font-bold text-purple-600">{totalHabits}</p>
      </div>
    </div>
  );
}

