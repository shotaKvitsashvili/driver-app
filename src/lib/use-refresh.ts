import { useEffect, useRef, useState } from 'react';

/**
 * Pull-to-refresh state. There is no server in this mock, so the wait stands in
 * for the "anything new from dispatch?" request a real app would make here.
 */
export function useRefresh(durationMs = 700) {
  const [refreshing, setRefreshing] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const onRefresh = () => {
    setRefreshing(true);
    timer.current = setTimeout(() => setRefreshing(false), durationMs);
  };

  return { refreshing, onRefresh };
}
