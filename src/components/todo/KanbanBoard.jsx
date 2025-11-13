import { useState } from 'react';
import {
  DndContext,
  DragOverlay,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { useTodoStore } from '../../store/useTodoStore';
import KanbanColumn from './KanbanColumn';
import TaskCard from './TaskCard';
import TaskModal from './TaskModal';
import TodoFilters from './TodoFilters';
import TodoStats from './TodoStats';
import { Plus, Filter } from 'lucide-react';

export default function KanbanBoard() {
  const {
    tasks,
    columns,
    filter,
    moveTask,
    setFilter,
    getFilteredTasks,
  } = useTodoStore();
  
  const [activeId, setActiveId] = useState(null);
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [showFilters, setShowFilters] = useState(false);
  
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );
  
  const filteredTasks = getFilteredTasks();
  
  const handleDragStart = (event) => {
    setActiveId(event.active.id);
  };
  
  const handleDragEnd = async (event) => {
    const { active, over } = event;
    
    if (!over) {
      setActiveId(null);
      return;
    }
    
    const activeId = active.id;
    const overId = over.id;
    
    // Trouver la colonne source
    const sourceColumn = Object.keys(columns).find(colId =>
      columns[colId].taskIds.includes(activeId)
    );
    
    if (!sourceColumn) {
      setActiveId(null);
      return;
    }
    
    try {
      // Si on drop sur une colonne
      if (columns[overId]) {
        const destColumn = overId;
        const destIndex = 0;
        await moveTask(activeId, sourceColumn, destColumn, destIndex);
      } 
      // Si on drop sur une tâche
      else if (filteredTasks.find(t => t.id === overId)) {
        const destTask = filteredTasks.find(t => t.id === overId);
        const destColumn = Object.keys(columns).find(colId =>
          columns[colId].taskIds.includes(destTask.id)
        );
        if (destColumn) {
          const destIndex = columns[destColumn].taskIds.indexOf(destTask.id);
          await moveTask(activeId, sourceColumn, destColumn, destIndex);
        }
      }
    } catch (error) {
      console.error('Erreur lors du déplacement de la tâche:', error);
    }
    
    setActiveId(null);
  };
  
  const handleDragCancel = () => {
    setActiveId(null);
  };
  
  const handleAddTask = (columnId) => {
    setEditingTask(null);
    setShowTaskModal(true);
  };
  
  const handleEditTask = (task) => {
    setEditingTask(task);
    setShowTaskModal(true);
  };
  
  const activeTask = activeId ? filteredTasks.find(t => t.id === activeId) : null;
  
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-4xl font-bold text-gradient">
          📋 Todo Kanban
        </h1>
        <div className="flex gap-3">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`btn-secondary flex items-center gap-2 ${
              (filter.priority !== 'all' || filter.tags.length > 0 || filter.search) 
                ? 'ring-2 ring-primary-500' 
                : ''
            }`}
          >
            <Filter size={20} />
            Filtres
          </button>
          <button
            onClick={() => handleAddTask('todo')}
            className="btn-primary flex items-center gap-2"
          >
            <Plus size={20} />
            Nouvelle tâche
          </button>
        </div>
      </div>
      
      {/* Stats */}
      <TodoStats />
      
      {/* Filters */}
      {showFilters && (
        <TodoFilters onClose={() => setShowFilters(false)} />
      )}
      
      {/* Kanban Board */}
      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        onDragCancel={handleDragCancel}
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {Object.values(columns).map((column) => {
            const columnTasks = column.taskIds
              .map(id => filteredTasks.find(t => t.id === id))
              .filter(Boolean);
            
            return (
              <KanbanColumn
                key={column.id}
                column={column}
                tasks={columnTasks}
                onAddTask={() => handleAddTask(column.id)}
                onEditTask={handleEditTask}
              />
            );
          })}
        </div>
        
        <DragOverlay>
          {activeTask ? (
            <div className="opacity-90">
              <TaskCard task={activeTask} isDragging />
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>
      
      {/* Task Modal */}
      {showTaskModal && (
        <TaskModal
          task={editingTask}
          onClose={() => {
            setShowTaskModal(false);
            setEditingTask(null);
          }}
        />
      )}
    </div>
  );
}

