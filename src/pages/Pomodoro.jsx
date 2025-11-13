import { useState } from 'react';
import PomodoroTimer from '../components/pomodoro/PomodoroTimer';
import PomodoroStats from '../components/pomodoro/PomodoroStats';
import SessionsList from '../components/pomodoro/SessionsList';
import SettingsModal from '../components/pomodoro/SettingsModal';
import { Settings, BarChart3 } from 'lucide-react';

export default function Pomodoro() {
  const [showSettings, setShowSettings] = useState(false);
  const [showStats, setShowStats] = useState(true);
  
  return (
    <div className="max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-4xl font-bold text-gradient">
          🍅 Pomodoro Timer
        </h1>
        <div className="flex gap-3">
          <button
            onClick={() => setShowStats(!showStats)}
            className="btn-secondary flex items-center gap-2"
          >
            <BarChart3 size={20} />
            Stats
          </button>
          <button 
            onClick={() => setShowSettings(true)}
            className="btn-secondary flex items-center gap-2"
          >
            <Settings size={20} />
            Paramètres
          </button>
        </div>
      </div>
      
      {/* Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Timer - 2 columns */}
        <div className="lg:col-span-2">
          <PomodoroTimer />
        </div>
        
        {/* Stats - 1 column */}
        {showStats && (
          <div className="space-y-6">
            <PomodoroStats />
          </div>
        )}
      </div>
      
      {/* Sessions History */}
      <div className="mt-8">
        <SessionsList />
      </div>
      
      {/* Settings Modal */}
      {showSettings && (
        <SettingsModal onClose={() => setShowSettings(false)} />
      )}
    </div>
  );
}

