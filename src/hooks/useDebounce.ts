import { useState, useEffect } from 'react';

/**
 * Returns a value that updates only after `delay` ms of the input not changing.
 * Use for search/filter inputs to avoid triggering API calls on every keystroke.
 */
export function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedValue(value);
    }, delay);
    return () => window.clearTimeout(timer);
  }, [value, delay]);

  return debouncedValue;
}
