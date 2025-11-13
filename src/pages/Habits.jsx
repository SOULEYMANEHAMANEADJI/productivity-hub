import { useState } from 'react';
import { useHabitsStore } from '../store/useHabitsStore';
import HabitCard from '../components/habits/HabitCard';
import HabitModal from '../components/habits/HabitModal';
import HabitsStats from '../components/habits/HabitsStats';
import { Plus } from 'lucide-react';
import EmptyState from '../components/common/EmptyState';

export default function Habits() {
  const { habits } = useHabitsStore();
  const [showModal, setShowModal] = useState(false);
  const [editingHabit, setEditingHabit] = useState(null);
  
  const handleAddHabit = () => {
    setEditingHabit(null);
    setShowModal(true);
  };
  
  const handleEditHabit = (habit) => {
    setEditingHabit(habit);
    setShowModal(true);
  };
  
  return (
    <div className="max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-4xl font-bold text-gradient">
          🎯 Suivi des Habitudes
        </h1>
        <button
          onClick={handleAddHabit}
          className="btn-primary flex items-center gap-2"
        >
          <Plus size={20} />
          Nouvelle habitude
        </button>
      </div>
      
      {/* Stats */}
      <HabitsStats />
      
      {/* Habits Grid */}
      {habits.length === 0 ? (
        <EmptyState
          icon="🎯"
          title="Aucune habitude"
          description="Commencez à suivre vos habitudes quotidiennes !"
          actionLabel="Créer une habitude"
          onAction={handleAddHabit}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {habits.map(habit => (
            <HabitCard
              key={habit.id}
              habit={habit}
              onEdit={handleEditHabit}
            />
          ))}
        </div>
      )}
      
      {/* Modal */}
      {showModal && (
        <HabitModal
          habit={editingHabit}
          onClose={() => {
            setShowModal(false);
            setEditingHabit(null);
          }}
        />
      )}
    </div>
  );
}

