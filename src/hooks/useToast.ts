import { useCallback, useEffect, useRef, useState } from 'react';

export function useToast(durationMs = 3500) {
  const [toast, setToast] = useState('');
  const timerRef = useRef<number | null>(null);

  const dismiss = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setToast('');
  }, []);

  const notify = useCallback(
    (message: string) => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
      setToast(message);
      timerRef.current = window.setTimeout(() => {
        setToast('');
        timerRef.current = null;
      }, durationMs);
    },
    [durationMs],
  );

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  return { toast, notify, dismiss };
}
