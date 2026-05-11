import {useCallback, useRef} from 'react';

/**
 * Returns a stable debounced version of `callback` that fires after
 * `delay` ms of silence.  Uses `useRef` so the component never re-renders
 * due to the debounced function itself changing.
 *
 * @param callback  The function to debounce.
 * @param delay     Delay in milliseconds (default 300).
 */
export function useDebounce<T extends (...args: any[]) => void>(
  callback: T,
  delay: number = 300,
): T {
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const callbackRef = useRef<T>(callback);

  // Always keep callbackRef in sync so stale closures don't accumulate
  callbackRef.current = callback;

  return useCallback(
    (...args: Parameters<T>) => {
      if (timerRef.current !== null) {
        clearTimeout(timerRef.current);
      }
      timerRef.current = setTimeout(() => {
        callbackRef.current(...args);
      }, delay);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [delay],
  ) as T;
}
