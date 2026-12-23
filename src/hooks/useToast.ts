import { useState, useCallback } from 'react';
import { ToastMessage } from '../geometry/types';
import { generateId } from '../utils/format';

export function useToast() {
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const showToast = useCallback((message: string, type: 'error' | 'success' | 'info' = 'info') => {
    setToast({
      id: generateId(),
      message,
      type
    });
  }, []);

  const hideToast = useCallback(() => {
    setToast(null);
  }, []);

  return {
    toast,
    showToast,
    hideToast
  };
}
