import { useTimeTrackerStore } from '../../store/useTimeTrackerStore';
import { Clock, TrendingUp, Calendar, Target } from 'lucide-react';
import { startOfWeek, endOfWeek, startOfMonth, endOfMonth } from 'date-fns';

export default function TimeStats() {
  const { getStats, getTodayStats } = useTimeTrackerStore();
  
  const today = new Date();
  const weekStart = startOfWeek(today);
  const weekEnd = endOfWeek(today);
  const monthStart = startOfMonth(today);
  const monthEnd = endOfMonth(today);
  
  const todayStats = getTodayStats();
  const weekStats = getStats(weekStart, weekEnd);
  const monthStats = getStats(monthStart, monthEnd);
  
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
      <div className="card p-6">
        <div className="flex items-center justify-between mb-4">
          <span className="text-sm text-gray-600 dark:text-gray-400">Aujourd'hui</span>
          <Calendar size={20} className="text-blue-600" />
        </div>
        <p className="text-3xl font-bold mb-1">{todayStats.totalHours}h</p>
        <p className="text-sm text-gray-500">{todayStats.entriesCount} sessions</p>
      </div>
      
      <div className="card p-6">
        <div className="flex items-center justify-between mb-4">
          <span className="text-sm text-gray-600 dark:text-gray-400">Cette semaine</span>
          <TrendingUp size={20} className="text-green-600" />
        </div>
        <p className="text-3xl font-bold mb-1">{weekStats.totalHours}h</p>
        <p className="text-sm text-gray-500">{weekStats.entriesCount} sessions</p>
      </div>
      
      <div className="card p-6">
        <div className="flex items-center justify-between mb-4">
          <span className="text-sm text-gray-600 dark:text-gray-400">Ce mois</span>
          <Target size={20} className="text-purple-600" />
        </div>
        <p className="text-3xl font-bold mb-1">{monthStats.totalHours}h</p>
        <p className="text-sm text-gray-500">{monthStats.entriesCount} sessions</p>
      </div>
    </div>
  );
}

