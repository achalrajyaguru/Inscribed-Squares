import { useEffect } from 'react';
import { ToastMessage } from '../geometry/types';

interface ToastProps {
  message: ToastMessage | null;
  onClose: () => void;
}

export function Toast({ message, onClose }: ToastProps) {
  // Hooks have to run on every render, so the effect checks for a message
  // itself instead of sitting after an early return.
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(onClose, 3000);
    return () => clearTimeout(timer);
  }, [message, onClose]);

  if (!message) return null;

  return (
    <div className={`toast toast-${message.type}`}>
      {message.message}
      <button className="toast-close" onClick={onClose}>×</button>
    </div>
  );
}
