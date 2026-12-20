"use client";

import { useCallback, useSyncExternalStore } from "react";

const LOCAL_SYNC_EVENT = "datavane:local-storage-sync";

/**
 * SSR-safe localStorage hook powered by React's useSyncExternalStore.
 * - Server render uses `defaultValue` (avoids Next.js SSR hydration mismatch).
 * - Browser reads & syncs `localStorage` across components and tabs.
 */
export function useLocalStorage<T extends string>(
  storageKey: string,
  defaultValue: T, // T according the param type
  isValid: (raw: string | null) => raw is T
): [T, (nextValue: T) => void] {
  const subscribe = useCallback( // Event_listener_func
    (onStoreChange: () => void) => {
      const handleStorage = (event: StorageEvent) => {
        if (event.key === null || event.key === storageKey) {
          onStoreChange();
        }
      };

      window.addEventListener("storage", handleStorage);
      window.addEventListener(LOCAL_SYNC_EVENT, onStoreChange);

      return () => {
        window.removeEventListener("storage", handleStorage);
        window.removeEventListener(LOCAL_SYNC_EVENT, onStoreChange);
      };
    },
    [storageKey]
  );

  const getSnapshot = useCallback((): T => { // Broswer_read_value
    try {
      const raw = window.localStorage.getItem(storageKey);
      return isValid(raw) ? raw : defaultValue;
    } catch {
      return defaultValue;
    }
  }, [storageKey, defaultValue, isValid]);

  const getServerSnapshot = useCallback((): T => defaultValue, [defaultValue]); // getServerSnapshot

  // Event_listener_func, Broswer_read_value, Server_default_value
  const value = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot); // current value | default value

  const setValue = useCallback( // set the value
    (nextValue: T) => {
      try {
        window.localStorage.setItem(storageKey, nextValue);
        window.dispatchEvent(new Event(LOCAL_SYNC_EVENT)); // inform broswer to redraw
      } catch {
        // Ignore private-browsing or quota write failures
      }
    },
    [storageKey]
  );

  return [value, setValue];
}
