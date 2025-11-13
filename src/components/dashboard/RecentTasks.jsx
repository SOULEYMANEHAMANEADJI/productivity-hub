import { useTodoStore } from '../../store/useTodoStore';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Link } from 'react-router-dom';
import { CheckCircle2, Clock, AlertCircle } from 'lucide-react';

export default function RecentTasks() {
  const { tasks, columns } = useTodoStore();
  
  // Trier par date de création (plus récent en premier)
  const recentTasks = [...tasks]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5);
  
  const getColumnName = (taskId) => {
    for (const [colId, column] of Object.entries(columns)) {
      if (column.taskIds.includes(taskId)) {
        return column.title;
      }
    }
    return 'Inconnu';
  };
  
  const getPriorityIcon = (priority) => {
    switch(priority) {
      case 'high': return <AlertCircle size={16} className="text-red-600" />;
      case 'medium': return <Clock size={16} className="text-yellow-600" />;
      default: return <CheckCircle2 size={16} className="text-green-600" />;
    }
  };
  
  return (
    <div className="card p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold">Tâches récentes</h3>
        <Link to="/todo" className="text-sm text-primary-600 hover:underline">
          Voir tout
        </Link>
      </div>
      
      {recentTasks.length === 0 ? (
        <div className="text-center py-8 text-gray-400">
          <p>Aucune tâche</p>
        </div>
      ) : (
        <div className="space-y-3">
          {recentTasks.map(task => (
            <div
              key={task.id}
              className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            >
              <div className="flex items-center gap-3 flex-1 min-w-0">
                {getPriorityIcon(task.priority)}
                <div className="flex-1 min-w-0">
                  <p className="font-medium truncate">{task.title}</p>
                  <p className="text-xs text-gray-500">
                    {getColumnName(task.id)} • {format(new Date(task.createdAt), 'd MMM', { locale: fr })}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

