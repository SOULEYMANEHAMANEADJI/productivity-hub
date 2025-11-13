import { useState, useEffect, useRef, useCallback } from 'react';
import { Play, Pause, RotateCcw, SkipForward } from 'lucide-react';
import { usePomodoroStore } from '../../store/usePomodoroStore';
import { useAppStore } from '../../store/useAppStore';
import toast from 'react-hot-toast';

export default function PomodoroTimer() {
  const {
    settings,
    currentSession,
    startSession,
    completeSession,
    cancelSession,
    getNextMode,
  } = usePomodoroStore();
  
  const { addNotification } = useAppStore();
  
  const [timeLeft, setTimeLeft] = useState(settings.focusTime * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [mode, setMode] = useState('focus');
  const intervalRef = useRef(null);
  const audioRef = useRef(null);
  
  // Mise à jour du temps quand le mode change
  useEffect(() => {
    const duration = mode === 'focus' 
      ? settings.focusTime 
      : mode === 'short-break' 
        ? settings.shortBreak 
        : settings.longBreak;
    
    if (!isRunning) {
      setTimeLeft(duration * 60);
    }
  }, [mode, settings, isRunning]);
  
  // Gestion de la complétion
  const handleTimerComplete = useCallback(async () => {
    setIsRunning(false);
    try {
      await completeSession();
    } catch (error) {
      console.error('Erreur lors de la complétion de session:', error);
    }
    
    // Son
    if (settings.soundEnabled && audioRef.current) {
      audioRef.current.play().catch(e => console.log('Audio error:', e));
    }
    
    // Notification navigateur
    if (settings.notificationsEnabled && 'Notification' in window) {
      if (Notification.permission === 'granted') {
        new Notification('Pomodoro terminé !', {
          body: mode === 'focus' ? 'Temps de pause !' : 'Retour au travail !',
          icon: '/favicon.ico',
        });
      } else if (Notification.permission !== 'denied') {
        Notification.requestPermission();
      }
    }
    
    // Toast
    toast.success(
      mode === 'focus' 
        ? '✅ Session terminée ! Prenez une pause.' 
        : '🎯 Pause terminée ! Retour au focus.'
    );
    
    // Notification interne
    addNotification({
      type: 'success',
      title: 'Session terminée',
      message: mode === 'focus' ? 'Prenez une pause bien méritée' : 'Prêt pour une nouvelle session ?',
    });
    
    // Auto-start suivant
    const nextMode = mode === 'focus' ? getNextMode() : 'focus';
    
    if (
      (mode === 'focus' && settings.autoStartBreaks) ||
      (mode !== 'focus' && settings.autoStartPomodoros)
    ) {
      setTimeout(async () => {
        await handleModeChange(nextMode);
        setIsRunning(true);
        try {
          await startSession(nextMode);
        } catch (error) {
          console.error('Erreur lors du démarrage automatique:', error);
        }
      }, 3000);
    } else {
      handleModeChange(nextMode);
    }
  }, [mode, settings, completeSession, getNextMode, addNotification, startSession, handleModeChange]);
  
  // Timer principal
  useEffect(() => {
    if (isRunning && timeLeft > 0) {
      intervalRef.current = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0 && isRunning) {
      handleTimerComplete();
    }
    
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isRunning, timeLeft, handleTimerComplete]);
  
  const handleStart = async () => {
    if (!currentSession) {
      try {
        await startSession(mode);
      } catch (error) {
        console.error('Erreur lors du démarrage de session:', error);
        return;
      }
    }
    setIsRunning(true);
  };
  
  const handlePause = () => {
    setIsRunning(false);
  };
  
  const handleReset = async () => {
    setIsRunning(false);
    try {
      await cancelSession();
    } catch (error) {
      console.error('Erreur lors de l\'annulation de session:', error);
    }
    const duration = mode === 'focus' 
      ? settings.focusTime 
      : mode === 'short-break' 
        ? settings.shortBreak 
        : settings.longBreak;
    setTimeLeft(duration * 60);
  };
  
  const handleSkip = () => {
    handleTimerComplete();
  };
  
  const handleModeChange = useCallback(async (newMode) => {
    setMode(newMode);
    setIsRunning(false);
    try {
      await cancelSession();
    } catch (error) {
      console.error('Erreur lors de l\'annulation de session:', error);
    }
    const duration = newMode === 'focus' 
      ? settings.focusTime 
      : newMode === 'short-break' 
        ? settings.shortBreak 
        : settings.longBreak;
    setTimeLeft(duration * 60);
  }, [settings, cancelSession]);
  
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };
  
  const totalSeconds = (mode === 'focus' 
    ? settings.focusTime 
    : mode === 'short-break' 
      ? settings.shortBreak 
      : settings.longBreak) * 60;
  
  const progress = ((totalSeconds - timeLeft) / totalSeconds) * 100;
  
  // Couleurs selon le mode
  const modeColors = {
    focus: {
      bg: 'from-red-500 to-orange-500',
      text: 'text-red-600',
      ring: 'ring-red-500',
      circle: 'stroke-red-500',
    },
    'short-break': {
      bg: 'from-green-500 to-emerald-500',
      text: 'text-green-600',
      ring: 'ring-green-500',
      circle: 'stroke-green-500',
    },
    'long-break': {
      bg: 'from-blue-500 to-cyan-500',
      text: 'text-blue-600',
      ring: 'ring-blue-500',
      circle: 'stroke-blue-500',
    },
  };
  
  const colors = modeColors[mode];
  
  return (
    <div className="card p-8">
      {/* Audio pour la notification */}
      <audio ref={audioRef} src="/notification.mp3" />
      
      {/* Mode Selector */}
      <div className="flex justify-center gap-2 mb-8">
        <button
          onClick={() => handleModeChange('focus')}
          disabled={isRunning}
          className={`px-6 py-3 rounded-xl font-semibold transition-all ${
            mode === 'focus'
              ? `bg-gradient-to-r ${colors.bg} text-white shadow-lg scale-105`
              : 'bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600'
          } disabled:opacity-50 disabled:cursor-not-allowed`}
        >
          🍅 Focus
        </button>
        <button
          onClick={() => handleModeChange('short-break')}
          disabled={isRunning}
          className={`px-6 py-3 rounded-xl font-semibold transition-all ${
            mode === 'short-break'
              ? `bg-gradient-to-r ${modeColors['short-break'].bg} text-white shadow-lg scale-105`
              : 'bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600'
          } disabled:opacity-50 disabled:cursor-not-allowed`}
        >
          ☕ Pause courte
        </button>
        <button
          onClick={() => handleModeChange('long-break')}
          disabled={isRunning}
          className={`px-6 py-3 rounded-xl font-semibold transition-all ${
            mode === 'long-break'
              ? `bg-gradient-to-r ${modeColors['long-break'].bg} text-white shadow-lg scale-105`
              : 'bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600'
          } disabled:opacity-50 disabled:cursor-not-allowed`}
        >
          🌴 Pause longue
        </button>
      </div>
      
      {/* Circular Timer */}
      <div className="relative w-96 h-96 mx-auto mb-8">
        {/* SVG Circle */}
        <svg className="w-full h-full -rotate-90">
          {/* Background circle */}
          <circle
            cx="192"
            cy="192"
            r="170"
            className="stroke-gray-200 dark:stroke-gray-700"
            strokeWidth="16"
            fill="none"
          />
          {/* Progress circle */}
          <circle
            cx="192"
            cy="192"
            r="170"
            className={`${colors.circle} transition-all duration-1000`}
            strokeWidth="16"
            fill="none"
            strokeDasharray={`${2 * Math.PI * 170}`}
            strokeDashoffset={`${2 * Math.PI * 170 * (1 - progress / 100)}`}
            strokeLinecap="round"
          />
        </svg>
        
        {/* Time Display */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center">
            <div className="text-7xl font-bold mb-4 font-mono">
              {formatTime(timeLeft)}
            </div>
            <div className={`text-xl font-semibold ${colors.text} capitalize`}>
              {mode === 'focus' ? '🎯 Focus' : mode === 'short-break' ? '☕ Pause' : '🌴 Longue pause'}
            </div>
          </div>
        </div>
      </div>
      
      {/* Controls */}
      <div className="flex justify-center gap-4">
        {!isRunning ? (
          <button 
            onClick={handleStart} 
            className={`btn-primary flex items-center gap-2 px-10 py-4 text-lg bg-gradient-to-r ${colors.bg} hover:scale-105 shadow-xl`}
          >
            <Play size={24} />
            Démarrer
          </button>
        ) : (
          <button 
            onClick={handlePause} 
            className={`btn-primary flex items-center gap-2 px-10 py-4 text-lg bg-gradient-to-r ${colors.bg} hover:scale-105 shadow-xl`}
          >
            <Pause size={24} />
            Pause
          </button>
        )}
        
        <button 
          onClick={handleReset} 
          className="btn-secondary flex items-center gap-2 px-6 py-4 text-lg hover:scale-105"
        >
          <RotateCcw size={24} />
          Reset
        </button>
        
        {isRunning && (
          <button 
            onClick={handleSkip} 
            className="btn-secondary flex items-center gap-2 px-6 py-4 text-lg hover:scale-105"
          >
            <SkipForward size={24} />
            Skip
          </button>
        )}
      </div>
    </div>
  );
}

