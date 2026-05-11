import {useEffect, useRef} from 'react';
import {AppState, AppStateStatus} from 'react-native';

/**
 * Monitors the React Native AppState and calls the provided callbacks
 * when the app transitions between states.
 *
 * @param onForeground  Called when the app comes back to the foreground
 *                      (active after background/inactive).
 * @param onBackground  Called when the app moves to the background.
 */
export function useAppLifecycle(
  onForeground?: () => void,
  onBackground?: () => void,
): void {
  const currentState = useRef<AppStateStatus>(AppState.currentState);

  useEffect(() => {
    const subscription = AppState.addEventListener(
      'change',
      (nextState: AppStateStatus) => {
        const prev = currentState.current;
        currentState.current = nextState;

        if (
          (prev === 'background' || prev === 'inactive') &&
          nextState === 'active'
        ) {
          onForeground?.();
        } else if (
          prev === 'active' &&
          (nextState === 'background' || nextState === 'inactive')
        ) {
          onBackground?.();
        }
      },
    );

    return () => {
      subscription.remove();
    };
  }, [onForeground, onBackground]);
}
