const STORAGE_KEY = 'marketly.recentOrders';
const MAX_ENTRIES = 10;

/** Order numbers the shopper placed on this device, newest first. */
export function getRecentOrders(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

export function addRecentOrder(orderNumber: string): void {
  const next = [orderNumber, ...getRecentOrders().filter((id) => id !== orderNumber)].slice(
    0,
    MAX_ENTRIES,
  );
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    /* storage unavailable - recent orders simply won't persist */
  }
}
