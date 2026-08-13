// Defensive localStorage helpers — every access is wrapped so a disabled
// storage backend or corrupted value can never crash the dashboard.

export function readString(key, fallback = "") {
  try {
    return localStorage.getItem(key) || fallback;
  } catch (e) {
    console.error(`Failed to read "${key}" from localStorage`, e);
    return fallback;
  }
}

export function writeString(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch (e) {
    console.error(`Failed to write "${key}" to localStorage`, e);
  }
}

export function readJson(key, fallback = null) {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw);
  } catch (e) {
    console.error(`Failed to parse "${key}" from localStorage`, e);
    return fallback;
  }
}

export function writeJson(key, value) {
  writeString(key, JSON.stringify(value));
}

export function removeItem(key) {
  try {
    localStorage.removeItem(key);
  } catch (e) {
    console.error(`Failed to remove "${key}" from localStorage`, e);
  }
}

// Versioned payloads: values saved under an older schema version are ignored so
// that shape changes never surface stale or incompatible data.
export function readVersioned(key, version, fallback) {
  const parsed = readJson(key, null);
  if (parsed && parsed.version === version) return parsed.data;
  return fallback;
}

export function writeVersioned(key, version, data) {
  writeJson(key, { version, data });
}
