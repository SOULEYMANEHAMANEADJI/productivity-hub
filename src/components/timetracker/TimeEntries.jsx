import { useState } from 'react';
import { useTimeTrackerStore } from '../../store/useTimeTrackerStore';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Trash2, Clock } from 'lucide-react';
import Pagination from '../common/Pagination';

export default function TimeEntries() {
  const { entries, deleteEntry } = useTimeTrackerStore();
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  
  // Trier par date (plus récent en premier)
  const sortedEntries = [...entries].sort((a, b) => 
    new Date(b.startTime) - new Date(a.startTime)
  );
  
  // Pagination
  const totalPages = Math.ceil(sortedEntries.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedEntries = sortedEntries.slice(startIndex, endIndex);
  
  const calculateDuration = (entry) => {
    const start = new Date(entry.startTime);
    const end = new Date(entry.endTime);
    const minutes = Math.floor((end - start) / 1000 / 60);
    return minutes;
  };
  
  const formatDuration = (minutes) => {
    const hrs = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hrs > 0) {
      return `${hrs}h ${mins}m`;
    }
    return `${mins}m`;
  };
  
  if (entries.length === 0) {
    return (
      <div className="card p-12 text-center">
        <Clock size={64} className="mx-auto mb-4 text-gray-400" />
        <h3 className="text-xl font-semibold mb-2">Aucune entrée</h3>
        <p className="text-gray-600 dark:text-gray-400">
          Démarrez un timer pour commencer à suivre votre temps !
        </p>
      </div>
    );
  }
  
  return (
    <div className="card">
      <div className="p-6 border-b border-gray-200 dark:border-gray-700">
        <h2 className="text-xl font-semibold">Historique</h2>
      </div>
      
      <div className="divide-y divide-gray-200 dark:divide-gray-700">
        {paginatedEntries.map(entry => {
          const duration = calculateDuration(entry);
          
          return (
            <div key={entry.id} className="p-4 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-1">
                    <span className="font-semibold">{entry.project}</span>
                    <span className="text-lg font-bold text-primary-600">
                      {formatDuration(duration)}
                    </span>
                  </div>
                  {entry.description && (
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                      {entry.description}
                    </p>
                  )}
                  <p className="text-xs text-gray-500">
                    {format(new Date(entry.startTime), 'd MMM yyyy, HH:mm', { locale: fr })} - 
                    {format(new Date(entry.endTime), ' HH:mm', { locale: fr })}
                  </p>
                </div>
                
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      if (confirm('Supprimer cette entrée ?')) {
                        deleteEntry(entry.id);
                      }
                    }}
                    className="p-2 hover:bg-red-100 dark:hover:bg-red-900/30 text-red-600 rounded transition-colors"
                    title="Supprimer"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
      
      {/* Pagination */}
      {sortedEntries.length > itemsPerPage && (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
          itemsPerPage={itemsPerPage}
          totalItems={sortedEntries.length}
        />
      )}
    </div>
  );
}

