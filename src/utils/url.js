const SAFE_PROTOCOLS = ["http:", "https:"];

// Returns the url only when it is an absolute http(s) url, otherwise undefined.
export function safeExternalUrl(url) {
  if (typeof url !== "string") return undefined;
  try {
    const parsed = new URL(url, window.location.origin);
    return SAFE_PROTOCOLS.includes(parsed.protocol) ? parsed.href : undefined;
  } catch {
    return undefined;
  }
}

export function buildUrl(base, params = {}) {
  const url = new URL(base);
  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, String(value));
  }
  return url.toString();
}
