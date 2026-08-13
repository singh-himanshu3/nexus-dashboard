// localStorage can throw at any call: it is unavailable in some privacy modes
// and setItem throws QuotaExceededError once the origin is full. These helpers
// keep such failures from tearing down a render or an effect, while still
// surfacing them in the console instead of swallowing them silently.

export function readStorage(key) {
  try {
    return localStorage.getItem(key);
  } catch (err) {
    console.error(`localStorage unavailable while reading "${key}"`, err);
    return null;
  }
}

export function writeStorage(key, value) {
  try {
    localStorage.setItem(key, value);
    return true;
  } catch (err) {
    console.error(`Failed to persist "${key}" to localStorage`, err);
    return false;
  }
}

export function removeStorage(key) {
  try {
    localStorage.removeItem(key);
    return true;
  } catch (err) {
    console.error(`Failed to remove "${key}" from localStorage`, err);
    return false;
  }
}

// Reads and parses a JSON value, returning `fallback` when the entry is
// missing, unparseable, or fails `validate`. Corrupt entries are removed so a
// bad write cannot keep breaking every subsequent load.
export function readJson(key, fallback, validate) {
  const raw = readStorage(key);
  if (raw === null) return fallback;

  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch (err) {
    console.error(`Discarding corrupt localStorage entry "${key}"`, err);
    removeStorage(key);
    return fallback;
  }

  if (validate && !validate(parsed)) {
    console.error(`Discarding localStorage entry "${key}": unexpected shape`, parsed);
    removeStorage(key);
    return fallback;
  }

  return parsed;
}

export function writeJson(key, value) {
  let serialized;
  try {
    serialized = JSON.stringify(value);
  } catch (err) {
    console.error(`Failed to serialize value for "${key}"`, err);
    return false;
  }
  return writeStorage(key, serialized);
}
