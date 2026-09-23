export class HttpError extends Error {
  constructor(message, { status, url, cause } = {}) {
    super(message, { cause });
    this.name = "HttpError";
    this.status = status;
    this.url = url;
  }
}

// Wraps fetch so that non-2xx responses and malformed JSON bodies become
// errors carrying the status and URL, instead of a generic failure or a
// silently-undefined payload.
export async function fetchJson(url, { signal, label = "request", statusMessages } = {}) {
  let res;
  try {
    res = await fetch(url, { signal });
  } catch (err) {
    if (err?.name === "AbortError") throw err;
    throw new HttpError(`Network error during ${label}`, { url, cause: err });
  }

  if (!res.ok) {
    const message = statusMessages?.[res.status] || `${label} failed (HTTP ${res.status})`;
    throw new HttpError(message, { status: res.status, url });
  }

  try {
    return await res.json();
  } catch (err) {
    if (err?.name === "AbortError") throw err;
    throw new HttpError(`${label} returned a malformed response`, { status: res.status, url, cause: err });
  }
}
