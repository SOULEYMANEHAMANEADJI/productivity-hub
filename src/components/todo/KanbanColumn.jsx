import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import TaskCard from './TaskCard';
import { Plus } from 'lucide-react';

export default function KanbanColumn({ column, tasks, onAddTask, onEditTask }) {
  const { setNodeRef, isOver } = useDroppable({
    id: column.id,
  });
  
  const taskIds = tasks.map(t => t.id);
  
  const getColumnColor = (columnId) => {
    switch(columnId) {
      case 'todo': return 'border-blue-500 bg-blue-50 dark:bg-blue-900/20';
      case 'inProgress': return 'border-yellow-500 bg-yellow-50 dark:bg-yellow-900/20';
      case 'done': return 'border-green-500 bg-green-50 dark:bg-green-900/20';
      default: return 'border-gray-300 bg-gray-50 dark:bg-gray-800';
    }
  };
  
  return (
    <div className="flex flex-col h-full">
      <div
        ref={setNodeRef}
        className={`card p-4 flex-1 min-h-[500px] transition-all ${
          isOver ? getColumnColor(column.id) : ''
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-4 pb-3 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-2">
            <h3 className="font-semibold text-lg">{column.title}</h3>
            <span className="badge badge-primary">{tasks.length}</span>
          </div>
          <button
            onClick={onAddTask}
            className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors"
            title="Ajouter une tâche"
          >
            <Plus size={18} />
          </button>
        </div>
        
        {/* Tasks */}
        <SortableContext items={taskIds} strategy={verticalListSortingStrategy}>
          <div className="space-y-3">
            {tasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onEdit={() => onEditTask(task)}
              />
            ))}
          </div>
        </SortableContext>
        
        {tasks.length === 0 && (
          <div className="text-center py-8 text-gray-400 text-sm">
            Aucune tâche
          </div>
        )}
      </div>
    </div>
  );
}

