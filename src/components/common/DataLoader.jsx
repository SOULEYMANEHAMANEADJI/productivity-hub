import { useEffect, useState } from 'react';
import { usePomodoroStore } from '../../store/usePomodoroStore';
import { useTodoStore } from '../../store/useTodoStore';
import { useNotesStore } from '../../store/useNotesStore';
import { useHabitsStore } from '../../store/useHabitsStore';
import { useTimeTrackerStore } from '../../store/useTimeTrackerStore';
import { useAppStore } from '../../store/useAppStore';
import LoadingSpinner from './LoadingSpinner';
import { ErrorHandler } from '../../utils/errorHandler';
import toast from 'react-hot-toast';

export default function DataLoader({ children }) {
  const [loading, setLoading] = useState(true);
  const [serverUnavailable, setServerUnavailable] = useState(false);
  const [hasShownWarning, setHasShownWarning] = useState(false);

  const pomodoroLoad = usePomodoroStore(state => state.loadData);
  const todoLoad = useTodoStore(state => state.loadData);
  const notesLoad = useNotesStore(state => state.loadData);
  const habitsLoad = useHabitsStore(state => state.loadData);
  const timeTrackerLoad = useTimeTrackerStore(state => state.loadData);
  const appLoad = useAppStore(state => state.loadData);

  useEffect(() => {
    const loadAllData = async () => {
      try {
        setLoading(true);
        setServerUnavailable(false);

        // Charger toutes les données en parallèle
        // On utilise allSettled pour ne pas échouer si une requête échoue
        const results = await Promise.allSettled([
          appLoad(),
          pomodoroLoad(),
          todoLoad(),
          notesLoad(),
          habitsLoad(),
          timeTrackerLoad(),
        ]);

        // Vérifier si le serveur est indisponible
        const hasServerError = results.some(result => 
          result.status === 'rejected' && 
          result.reason?.data?.serverUnavailable
        );

        if (hasServerError && !hasShownWarning) {
          setServerUnavailable(true);
          setHasShownWarning(true);
          toast.error(
            'Serveur JSON non disponible. Les données ne seront pas sauvegardées. Démarrez-le avec: npm run dev:server',
            { duration: 6000 }
          );
        }
      } catch (err) {
        // Erreurs non liées au serveur
        if (!err?.data?.serverUnavailable) {
          ErrorHandler.handle(err, 'Chargement initial');
        }
      } finally {
        setLoading(false);
      }
    };

    loadAllData();
  }, [appLoad, pomodoroLoad, todoLoad, notesLoad, habitsLoad, timeTrackerLoad, hasShownWarning]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="text-center">
          <LoadingSpinner size="lg" />
          <p className="mt-4 text-gray-600 dark:text-gray-400">
            Chargement des données...
          </p>
        </div>
      </div>
    );
  }

  return (
    <>
      {serverUnavailable && (
        <div className="bg-yellow-50 dark:bg-yellow-900/20 border-b border-yellow-200 dark:border-yellow-800 px-8 py-3">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="text-2xl">⚠️</span>
              <div>
                <p className="font-semibold text-yellow-800 dark:text-yellow-200">
                  Mode hors ligne
                </p>
                <p className="text-sm text-yellow-700 dark:text-yellow-300">
                  Le serveur JSON n'est pas disponible. Les données ne seront pas sauvegardées.
                </p>
              </div>
            </div>
            <button
              onClick={() => window.location.reload()}
              className="btn-secondary text-sm"
            >
              Réessayer
            </button>
          </div>
        </div>
      )}
      {children}
    </>
  );
}

