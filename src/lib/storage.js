// Browser storage can throw: Safari private mode denies access, and any
// profile can be over quota. Every access goes through these helpers so a
// storage failure degrades to in-memory state instead of a blank page.

export function readStorage(key) {
  try {
    return localStorage.getItem(key);
  } catch (e) {
    console.warn(`Unable to read "${key}" from localStorage`, e);
    return null;
  }
}

export function writeStorage(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch (e) {
    console.warn(`Unable to write "${key}" to localStorage`, e);
  }
}

export function removeStorage(key) {
  try {
    localStorage.removeItem(key);
  } catch (e) {
    console.warn(`Unable to remove "${key}" from localStorage`, e);
  }
}

export function readJson(key, fallback) {
  const raw = readStorage(key);
  if (raw === null) return fallback;
  try {
    return JSON.parse(raw);
  } catch (e) {
    console.warn(`Discarding corrupted "${key}" in localStorage`, e);
    return fallback;
  }
}

export function writeJson(key, value) {
  writeStorage(key, JSON.stringify(value));
}
