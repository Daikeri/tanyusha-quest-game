export function loadActivity(storageKey) {
  if (!storageKey) return null;
  try { return JSON.parse(sessionStorage.getItem(storageKey)); } catch { return null; }
}

export function saveActivity(storageKey, state) {
  if (storageKey) {
    try { sessionStorage.setItem(storageKey, JSON.stringify(state)); } catch { /* Storage can be disabled. */ }
  }
}
