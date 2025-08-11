import { useCallback, useRef, useEffect } from 'react';
import { toast } from 'react-hot-toast';

/**
 * Auto-save hook configuration
 */
interface UseAutoSaveConfig {
  onSave: () => Promise<void>;
  delay?: number;
  enabled?: boolean;
}

/**
 * Auto-save hook return type
 */
interface UseAutoSaveReturn {
  triggerAutoSave: () => void;
  cancelAutoSave: () => void;
  isAutoSaving: boolean;
}

/**
 * Custom hook for auto-saving functionality
 * Debounces save operations and provides visual feedback
 */
export function useAutoSave({
  onSave,
  delay = 5000,
  enabled = true
}: UseAutoSaveConfig): UseAutoSaveReturn {
  const timeoutRef = useRef<NodeJS.Timeout>();
  const isAutoSavingRef = useRef(false);
  const lastSaveRef = useRef<number>(0);

  /**
   * Trigger auto-save with debouncing
   */
  const triggerAutoSave = useCallback(() => {
    if (!enabled || isAutoSavingRef.current) {
      return;
    }

    // Clear existing timeout
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    // Set new timeout
    timeoutRef.current = setTimeout(async () => {
      try {
        isAutoSavingRef.current = true;
        await onSave();
        lastSaveRef.current = Date.now();
        
        // Show subtle success feedback
        toast.success('Draft saved automatically', {
          duration: 2000,
          icon: '💾',
        });
      } catch (error) {
        console.error('Auto-save failed:', error);
        toast.error('Auto-save failed. Please save manually.', {
          duration: 3000,
        });
      } finally {
        isAutoSavingRef.current = false;
      }
    }, delay);
  }, [onSave, delay, enabled]);

  /**
   * Cancel pending auto-save
   */
  const cancelAutoSave = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = undefined;
    }
  }, []);

  /**
   * Cleanup on unmount
   */
  useEffect(() => {
    return () => {
      cancelAutoSave();
    };
  }, [cancelAutoSave]);

  /**
   * Disable auto-save when component unmounts
   */
  useEffect(() => {
    if (!enabled) {
      cancelAutoSave();
    }
  }, [enabled, cancelAutoSave]);

  return {
    triggerAutoSave,
    cancelAutoSave,
    isAutoSaving: isAutoSavingRef.current,
  };
}