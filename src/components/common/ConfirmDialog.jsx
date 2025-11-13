import Modal from './Modal';
import { AlertTriangle } from 'lucide-react';

export default function ConfirmDialog({ isOpen, onClose, onConfirm, title, message }) {
  if (!isOpen) return null;
  
  return (
    <Modal onClose={onClose} title={title || 'Confirmation'} size="sm">
      <div className="space-y-4">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 bg-yellow-100 dark:bg-yellow-900/20 rounded-full flex items-center justify-center flex-shrink-0">
            <AlertTriangle className="text-yellow-600" size={24} />
          </div>
          <p className="text-gray-700 dark:text-gray-300 pt-2">{message}</p>
        </div>
        
        <div className="flex gap-3 justify-end pt-4 border-t border-gray-200 dark:border-gray-700">
          <button onClick={onClose} className="btn-secondary">
            Annuler
          </button>
          <button
            onClick={() => {
              onConfirm();
              onClose();
            }}
            className="btn-primary"
          >
            Confirmer
          </button>
        </div>
      </div>
    </Modal>
  );
}

