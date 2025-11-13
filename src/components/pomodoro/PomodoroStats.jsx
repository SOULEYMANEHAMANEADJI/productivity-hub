import { usePomodoroStore } from '../../store/usePomodoroStore';
import { TrendingUp, Calendar, Clock, Zap, Award } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

export default function PomodoroStats() {
  const { sessions, getStats } = usePomodoroStore();
  const stats = getStats();
  
  // Données pour le graphique
  const chartData = [
    { 
      name: 'Focus', 
      value: sessions.filter(s => s.type === 'focus' && s.completed).length, 
      color: '#ef4444' 
    },
    { 
      name: 'Pause courte', 
      value: sessions.filter(s => s.type === 'short-break' && s.completed).length, 
      color: '#10b981' 
    },
    { 
      name: 'Pause longue', 
      value: sessions.filter(s => s.type === 'long-break' && s.completed).length, 
      color: '#3b82f6' 
    },
  ].filter(item => item.value > 0);
  
  return (
    <div className="space-y-4">
      {/* Stats Cards */}
      <div className="card p-6">
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <TrendingUp size={20} className="text-primary-600" />
          Statistiques
        </h3>
        
        <div className="space-y-4">
          {/* Série */}
          <div className="flex items-center justify-between p-3 bg-orange-50 dark:bg-orange-900/20 rounded-lg">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 bg-orange-500 rounded-lg flex items-center justify-center">
                🔥
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Série</p>
                <p className="text-2xl font-bold">{stats.streak} jours</p>
              </div>
            </div>
          </div>
          
          {/* Aujourd'hui */}
          <div className="flex items-center justify-between p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 bg-blue-500 rounded-lg flex items-center justify-center text-white">
                <Calendar size={20} />
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Aujourd'hui</p>
                <p className="text-2xl font-bold">{stats.todaySessions} sessions</p>
              </div>
            </div>
          </div>
          
          {/* Total temps */}
          <div className="flex items-center justify-between p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 bg-green-500 rounded-lg flex items-center justify-center text-white">
                <Clock size={20} />
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Total</p>
                <p className="text-2xl font-bold">{Math.floor(stats.totalMinutes / 60)}h {stats.totalMinutes % 60}m</p>
              </div>
            </div>
          </div>
          
          {/* Sessions totales */}
          <div className="flex items-center justify-between p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 bg-purple-500 rounded-lg flex items-center justify-center text-white">
                <Zap size={20} />
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Sessions</p>
                <p className="text-2xl font-bold">{stats.totalSessions}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Chart */}
      {chartData.length > 0 && (
        <div className="card p-6">
          <h3 className="text-lg font-semibold mb-4">Répartition</h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={80}
                paddingAngle={5}
                dataKey="value"
              >
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
          
          {/* Légende */}
          <div className="mt-4 space-y-2">
            {chartData.map(item => (
              <div key={item.name} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div 
                    className="w-4 h-4 rounded-full" 
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="text-sm">{item.name}</span>
                </div>
                <span className="text-sm font-semibold">{item.value}</span>
              </div>
            ))}
          </div>
        </div>
      )}
      
      {/* Achievements */}
      <div className="card p-6">
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <Award size={20} className="text-yellow-600" />
          Succès
        </h3>
        <div className="space-y-2">
          {stats.totalSessions >= 1 && (
            <div className="flex items-center gap-2 p-2 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
              <span className="text-2xl">🎖️</span>
              <span className="text-sm">Premier pas</span>
            </div>
          )}
          {stats.totalSessions >= 10 && (
            <div className="flex items-center gap-2 p-2 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
              <span className="text-2xl">🏅</span>
              <span className="text-sm">10 sessions</span>
            </div>
          )}
          {stats.streak >= 3 && (
            <div className="flex items-center gap-2 p-2 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
              <span className="text-2xl">🔥</span>
              <span className="text-sm">Série de 3 jours</span>
            </div>
          )}
          {stats.streak >= 7 && (
            <div className="flex items-center gap-2 p-2 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
              <span className="text-2xl">🏆</span>
              <span className="text-sm">Semaine parfaite</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

