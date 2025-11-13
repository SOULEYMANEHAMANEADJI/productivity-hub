import { usePomodoroStore } from '../../store/usePomodoroStore';
import { useTodoStore } from '../../store/useTodoStore';
import { useHabitsStore } from '../../store/useHabitsStore';
import { useTimeTrackerStore } from '../../store/useTimeTrackerStore';
import { Clock, CheckCircle2, Flame, TrendingUp } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function StatsCards() {
  const pomodoroStats = usePomodoroStore(state => state.getStats());
  const todoStats = useTodoStore(state => state.getStats());
  const { habits, getTodayCompletions } = useHabitsStore();
  const timeStats = useTimeTrackerStore(state => state.getTodayStats());
  
  const todayHabits = getTodayCompletions();
  
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
      {/* Pomodoro */}
      <Link to="/pomodoro" className="card p-6 hover:shadow-xl transition-all card-hover">
        <div className="flex items-center justify-between mb-4">
          <div className="w-12 h-12 bg-red-100 dark:bg-red-900/20 rounded-xl flex items-center justify-center">
            <span className="text-2xl">🍅</span>
          </div>
          <Clock className="text-red-600" size={24} />
        </div>
        <h3 className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">
          Pomodoro
        </h3>
        <p className="text-3xl font-bold mb-1">{pomodoroStats.todaySessions}</p>
        <p className="text-sm text-gray-500">sessions aujourd'hui</p>
      </Link>
      
      {/* Todo */}
      <Link to="/todo" className="card p-6 hover:shadow-xl transition-all card-hover">
        <div className="flex items-center justify-between mb-4">
          <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/20 rounded-xl flex items-center justify-center">
            <span className="text-2xl">📋</span>
          </div>
          <CheckCircle2 className="text-blue-600" size={24} />
        </div>
        <h3 className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">
          Tâches
        </h3>
        <p className="text-3xl font-bold mb-1">{todoStats.done}</p>
        <p className="text-sm text-gray-500">terminées</p>
      </Link>
      
      {/* Habits */}
      <Link to="/habits" className="card p-6 hover:shadow-xl transition-all card-hover">
        <div className="flex items-center justify-between mb-4">
          <div className="w-12 h-12 bg-green-100 dark:bg-green-900/20 rounded-xl flex items-center justify-center">
            <span className="text-2xl">🎯</span>
          </div>
          <Flame className="text-green-600" size={24} />
        </div>
        <h3 className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">
          Habitudes
        </h3>
        <p className="text-3xl font-bold mb-1">{todayHabits}/{habits.length}</p>
        <p className="text-sm text-gray-500">complétées aujourd'hui</p>
      </Link>
      
      {/* Time Tracker */}
      <Link to="/timetracker" className="card p-6 hover:shadow-xl transition-all card-hover">
        <div className="flex items-center justify-between mb-4">
          <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/20 rounded-xl flex items-center justify-center">
            <span className="text-2xl">⏱️</span>
          </div>
          <TrendingUp className="text-purple-600" size={24} />
        </div>
        <h3 className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">
          Temps
        </h3>
        <p className="text-3xl font-bold mb-1">{timeStats.totalHours}h</p>
        <p className="text-sm text-gray-500">aujourd'hui</p>
      </Link>
    </div>
  );
}

