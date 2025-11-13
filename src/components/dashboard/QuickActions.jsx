import { Link } from 'react-router-dom';
import { Plus, Clock, Target } from 'lucide-react';

export default function QuickActions() {
  return (
    <div className="card p-6">
      <h3 className="text-lg font-semibold mb-4">Actions rapides</h3>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Link
          to="/pomodoro"
          className="flex flex-col items-center justify-center p-4 bg-red-50 dark:bg-red-900/20 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors"
        >
          <span className="text-3xl mb-2">🍅</span>
          <span className="text-sm font-medium">Pomodoro</span>
        </Link>
        
        <Link
          to="/todo"
          className="flex flex-col items-center justify-center p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-colors"
        >
          <Plus size={24} className="mb-2 text-blue-600" />
          <span className="text-sm font-medium">Nouvelle tâche</span>
        </Link>
        
        <Link
          to="/habits"
          className="flex flex-col items-center justify-center p-4 bg-green-50 dark:bg-green-900/20 rounded-lg hover:bg-green-100 dark:hover:bg-green-900/30 transition-colors"
        >
          <Target size={24} className="mb-2 text-green-600" />
          <span className="text-sm font-medium">Habitude</span>
        </Link>
        
        <Link
          to="/timetracker"
          className="flex flex-col items-center justify-center p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg hover:bg-purple-100 dark:hover:bg-purple-900/30 transition-colors"
        >
          <Clock size={24} className="mb-2 text-purple-600" />
          <span className="text-sm font-medium">Timer</span>
        </Link>
      </div>
    </div>
  );
}

