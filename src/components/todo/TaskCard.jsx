import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Calendar, Tag, AlertCircle, Edit2 } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

export default function TaskCard({ task, onEdit, isDragging = false }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging: isSortableDragging,
  } = useSortable({ id: task.id });
  
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isSortableDragging ? 0.5 : 1,
  };
  
  const getPriorityColor = (priority) => {
    switch(priority) {
      case 'high': return 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 border-red-300 dark:border-red-700';
      case 'medium': return 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400 border-yellow-300 dark:border-yellow-700';
      case 'low': return 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 border-green-300 dark:border-green-700';
      default: return 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-400';
    }
  };
  
  const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && !task.completedAt;
  
  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={`card p-4 cursor-grab active:cursor-grabbing hover:shadow-lg transition-all ${
        isDragging ? 'opacity-50' : ''
      }`}
    >
      {/* Priority Badge */}
      {task.priority && (
        <div className="flex items-center gap-2 mb-2">
          <span className={`badge ${getPriorityColor(task.priority)} text-xs border`}>
            {task.priority === 'high' ? '🔴 Haute' : task.priority === 'medium' ? '🟡 Moyenne' : '🟢 Basse'}
          </span>
          {isOverdue && (
            <span className="badge badge-error text-xs flex items-center gap-1">
              <AlertCircle size={12} />
              En retard
            </span>
          )}
        </div>
      )}
      
      {/* Title */}
      <h4 className="font-semibold mb-2 line-clamp-2">{task.title}</h4>
      
      {/* Description */}
      {task.description && (
        <p className="text-sm text-gray-600 dark:text-gray-400 mb-3 line-clamp-2">
          {task.description}
        </p>
      )}
      
      {/* Tags */}
      {task.tags && task.tags.length > 0 && (
        <div className="flex flex-wrap gap-1 mb-3">
          {task.tags.map((tag, index) => (
            <span
              key={index}
              className="badge badge-primary text-xs flex items-center gap-1"
            >
              <Tag size={10} />
              {tag}
            </span>
          ))}
        </div>
      )}
      
      {/* Due Date */}
      {task.dueDate && (
        <div className={`flex items-center gap-1 text-xs mb-3 ${
          isOverdue ? 'text-red-600 dark:text-red-400' : 'text-gray-600 dark:text-gray-400'
        }`}>
          <Calendar size={14} />
          {format(new Date(task.dueDate), 'd MMM yyyy', { locale: fr })}
        </div>
      )}
      
      {/* Actions */}
      <div className="flex items-center justify-between pt-2 border-t border-gray-200 dark:border-gray-700">
        <span className="text-xs text-gray-500">
          {format(new Date(task.createdAt), 'd MMM', { locale: fr })}
        </span>
        <button
          onClick={(e) => {
            e.stopPropagation();
            onEdit();
          }}
          className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors"
          title="Modifier"
        >
          <Edit2 size={14} />
        </button>
      </div>
    </div>
  );
}

