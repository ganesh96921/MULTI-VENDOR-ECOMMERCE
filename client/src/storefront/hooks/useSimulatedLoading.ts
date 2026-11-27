import { useEffect, useState } from 'react';

/** Returns `true` for ~`duration` ms after mount, then `false`. Used for skeleton states. */
export function useSimulatedLoading(duration = 600): boolean {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = window.setTimeout(() => setLoading(false), duration);
    return () => window.clearTimeout(timer);
  }, [duration]);

  return loading;
}
