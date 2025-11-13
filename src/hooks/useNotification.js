import { useAppStore } from '../store/useAppStore';

export function useNotification() {
  const { addNotification } = useAppStore();
  
  const notify = (type, title, message) => {
    addNotification({
      type,
      title,
      message,
    });
  };
  
  return {
    success: (title, message) => notify('success', title, message),
    error: (title, message) => notify('error', title, message),
    warning: (title, message) => notify('warning', title, message),
    info: (title, message) => notify('info', title, message),
  };
}

