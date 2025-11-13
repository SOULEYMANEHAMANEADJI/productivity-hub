import { useState } from 'react';
import { usePomodoroStore } from '../../store/usePomodoroStore';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Trash2, Clock, Calendar as CalendarIcon } from 'lucide-react';
import Pagination from '../common/Pagination';

export default function SessionsList() {
  const { sessions, deleteSession } = usePomodoroStore();
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 7; // 7 jours par page
  
  // Grouper par jour
  const sessionsByDay = sessions.reduce((acc, session) => {
    const day = format(new Date(session.startTime), 'yyyy-MM-dd');
    if (!acc[day]) acc[day] = [];
    acc[day].push(session);
    return acc;
  }, {});
  
  const sortedDays = Object.keys(sessionsByDay).sort().reverse();
  const totalPages = Math.ceil(sortedDays.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedDays = sortedDays.slice(startIndex, endIndex);
  
  const getSessionIcon = (type) => {
    switch(type) {
      case 'focus': return '🍅';
      case 'short-break': return '☕';
      case 'long-break': return '🌴';
      default: return '⏱️';
    }
  };
  
  const getSessionLabel = (type) => {
    switch(type) {
      case 'focus': return 'Session Focus';
      case 'short-break': return 'Pause courte';
      case 'long-break': return 'Pause longue';
      default: return 'Session';
    }
  };
  
  const getSessionColor = (type) => {
    switch(type) {
      case 'focus': return 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800';
      case 'short-break': return 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800';
      case 'long-break': return 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800';
      default: return 'bg-gray-50 dark:bg-gray-800';
    }
  };
  
  if (sessions.length === 0) {
    return (
      <div className="card p-12 text-center">
        <Clock size={64} className="mx-auto mb-4 text-gray-400" />
        <h3 className="text-xl font-semibold mb-2">Aucune session</h3>
        <p className="text-gray-600 dark:text-gray-400">
          Lancez votre premier Pomodoro pour commencer !
        </p>
      </div>
    );
  }
  
  return (
    <div className="card">
      <div className="p-6 border-b border-gray-200 dark:border-gray-700">
        <h2 className="text-xl font-semibold flex items-center gap-2">
          <CalendarIcon size={24} />
          Historique des sessions
        </h2>
      </div>
      
      <div className="divide-y divide-gray-200 dark:divide-gray-700">
        {paginatedDays.map(day => (
          <div key={day} className="p-6">
            <h3 className="text-sm font-semibold text-gray-600 dark:text-gray-400 mb-4">
              {format(new Date(day), 'EEEE d MMMM yyyy', { locale: fr })}
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {sessionsByDay[day].map(session => (
                <div 
                  key={session.id}
                  className={`p-4 rounded-lg border-2 ${getSessionColor(session.type)} transition-all hover:shadow-md`}
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="text-2xl">{getSessionIcon(session.type)}</span>
                      <div>
                        <p className="font-semibold text-sm">{getSessionLabel(session.type)}</p>
                        <p className="text-xs text-gray-600 dark:text-gray-400">
                          {format(new Date(session.startTime), 'HH:mm')}
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        if (confirm('Supprimer cette session ?')) {
                          deleteSession(session.id);
                        }
                      }}
                      className="p-1 hover:bg-red-100 dark:hover:bg-red-900/30 text-red-600 rounded transition-colors"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-lg font-bold">{session.duration} min</span>
                    {session.completed && (
                      <span className="text-green-600 text-xl">✓</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
      
      {/* Pagination */}
      {sortedDays.length > itemsPerPage && (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
          itemsPerPage={itemsPerPage}
          totalItems={sortedDays.length}
        />
      )}
    </div>
  );
}

