import { useTodoStore } from '../../store/useTodoStore';
import { CheckCircle2, Clock, AlertTriangle, TrendingUp } from 'lucide-react';

export default function TodoStats() {
  const { getStats } = useTodoStore();
  const stats = getStats();
  
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
      {/* Total */}
      <div className="card p-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-gray-600 dark:text-gray-400">Total</span>
          <TrendingUp size={20} className="text-primary-600" />
        </div>
        <p className="text-2xl font-bold">{stats.total}</p>
      </div>
      
      {/* À faire */}
      <div className="card p-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-gray-600 dark:text-gray-400">À faire</span>
          <Clock size={20} className="text-blue-600" />
        </div>
        <p className="text-2xl font-bold text-blue-600">{stats.todo}</p>
      </div>
      
      {/* En cours */}
      <div className="card p-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-gray-600 dark:text-gray-400">En cours</span>
          <Clock size={20} className="text-yellow-600" />
        </div>
        <p className="text-2xl font-bold text-yellow-600">{stats.inProgress}</p>
      </div>
      
      {/* Terminé */}
      <div className="card p-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-gray-600 dark:text-gray-400">Terminé</span>
          <CheckCircle2 size={20} className="text-green-600" />
        </div>
        <p className="text-2xl font-bold text-green-600">{stats.done}</p>
      </div>
      
      {/* Priorité haute */}
      <div className="card p-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-gray-600 dark:text-gray-400">Priorité haute</span>
          <AlertTriangle size={20} className="text-red-600" />
        </div>
        <p className="text-2xl font-bold text-red-600">{stats.highPriority}</p>
      </div>
      
      {/* En retard */}
      <div className="card p-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-gray-600 dark:text-gray-400">En retard</span>
          <AlertTriangle size={20} className="text-orange-600" />
        </div>
        <p className="text-2xl font-bold text-orange-600">{stats.overdue}</p>
      </div>
    </div>
  );
}

