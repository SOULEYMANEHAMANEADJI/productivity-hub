import { useState, useEffect, useRef } from 'react';
import { useTimeTrackerStore } from '../../store/useTimeTrackerStore';
import { Play, Square } from 'lucide-react';
import toast from 'react-hot-toast';

export default function ActiveTimer() {
  const { activeEntry, startTimer, stopTimer, cancelTimer, projects } = useTimeTrackerStore();
  const [elapsed, setElapsed] = useState(0);
  const [project, setProject] = useState(projects[0] || '');
  const [description, setDescription] = useState('');
  const intervalRef = useRef(null);
  
  useEffect(() => {
    if (activeEntry) {
      const start = new Date(activeEntry.startTime);
      const updateElapsed = () => {
        const now = new Date();
        setElapsed(Math.floor((now - start) / 1000));
      };
      
      updateElapsed();
      intervalRef.current = setInterval(updateElapsed, 1000);
    } else {
      setElapsed(0);
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    }
    
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [activeEntry]);
  
  const handleStart = async () => {
    if (!project.trim()) {
      toast.error('Sélectionnez un projet');
      return;
    }
    try {
      await startTimer(project, description);
      toast.success('Timer démarré !');
    } catch (error) {
      console.error('Erreur lors du démarrage du timer:', error);
      toast.error('Erreur lors du démarrage du timer');
    }
  };
  
  const handleStop = async () => {
    try {
      const entry = await stopTimer();
      if (entry) {
        const duration = Math.floor((new Date(entry.endTime) - new Date(entry.startTime)) / 1000 / 60);
        toast.success(`Session enregistrée : ${duration} min`);
      }
      setDescription('');
    } catch (error) {
      console.error('Erreur lors de l\'arrêt du timer:', error);
      toast.error('Erreur lors de l\'arrêt du timer');
    }
  };
  
  const handleCancel = async () => {
    try {
      await cancelTimer();
      setDescription('');
      toast('Timer annulé');
    } catch (error) {
      console.error('Erreur lors de l\'annulation du timer:', error);
      toast.error('Erreur lors de l\'annulation du timer');
    }
  };
  
  const formatTime = (seconds) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hrs > 0) {
      return `${hrs}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };
  
  return (
    <div className="card p-8">
      {!activeEntry ? (
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Projet</label>
            <select
              value={project}
              onChange={(e) => setProject(e.target.value)}
              className="input w-full"
            >
              {projects.map(p => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-2">Description (optionnel)</label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="input w-full"
              placeholder="Que faites-vous ?"
            />
          </div>
          
          <button
            onClick={handleStart}
            className="btn-primary w-full flex items-center justify-center gap-2 py-4 text-lg"
          >
            <Play size={24} />
            Démarrer le timer
          </button>
        </div>
      ) : (
        <div className="text-center space-y-6">
          <div>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Projet</p>
            <p className="text-xl font-semibold">{activeEntry.project}</p>
            {activeEntry.description && (
              <p className="text-sm text-gray-500 mt-1">{activeEntry.description}</p>
            )}
          </div>
          
          <div>
            <p className="text-6xl font-bold font-mono mb-2">{formatTime(elapsed)}</p>
            <p className="text-sm text-gray-500">Temps écoulé</p>
          </div>
          
          <div className="flex gap-3 justify-center">
            <button
              onClick={handleStop}
              className="btn-primary flex items-center gap-2 px-6 py-3"
            >
              <Square size={20} />
              Arrêter
            </button>
            <button
              onClick={handleCancel}
              className="btn-secondary px-6 py-3"
            >
              Annuler
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

