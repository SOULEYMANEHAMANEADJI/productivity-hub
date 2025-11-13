import ActiveTimer from '../components/timetracker/ActiveTimer';
import TimeEntries from '../components/timetracker/TimeEntries';
import TimeStats from '../components/timetracker/TimeStats';

export default function TimeTracker() {
  return (
    <div className="max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-4xl font-bold text-gradient">
          ⏱️ Suivi du Temps
        </h1>
      </div>
      
      {/* Timer */}
      <div className="mb-6">
        <ActiveTimer />
      </div>
      
      {/* Stats */}
      <TimeStats />
      
      {/* Entries */}
      <TimeEntries />
    </div>
  );
}

