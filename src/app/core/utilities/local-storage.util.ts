/**
 * Generic localStorage helpers with type parameter T.
 * Type guard callback validates data after JSON.parse (unknown → T).
 */
export function readFromStorage<T>(
  key: string,
  guard: (value: unknown) => value is T,
  fallback: T
): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed: unknown = JSON.parse(raw);
    return guard(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

export function writeToStorage<T>(key: string, value: T): void {
  localStorage.setItem(key, JSON.stringify(value));
}

export function removeFromStorage(key: string): void {
  localStorage.removeItem(key);
}
