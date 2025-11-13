import { usePomodoroStore } from '../../store/usePomodoroStore';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { eachDayOfInterval, subDays, format } from 'date-fns';
import { fr } from 'date-fns/locale';

export default function ActivityChart() {
  const { sessions } = usePomodoroStore();
  
  // Générer les 7 derniers jours
  const today = new Date();
  const last7Days = eachDayOfInterval({
    start: subDays(today, 6),
    end: today,
  });
  
  // Compter les sessions par jour
  const data = last7Days.map(day => {
    const dayStr = format(day, 'yyyy-MM-dd');
    const daySessions = sessions.filter(session => {
      const sessionDate = format(new Date(session.startTime), 'yyyy-MM-dd');
      return sessionDate === dayStr && session.completed;
    });
    
    return {
      day: format(day, 'EEE', { locale: fr }),
      sessions: daySessions.length,
    };
  });
  
  return (
    <div className="card p-6">
      <h3 className="text-lg font-semibold mb-4">Activité (7 derniers jours)</h3>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="day" />
          <YAxis />
          <Tooltip />
          <Line type="monotone" dataKey="sessions" stroke="#0ea5e9" strokeWidth={2} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

