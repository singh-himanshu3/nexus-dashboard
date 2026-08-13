/**
 * Fetch a URL and return its JSON body, turning non-OK responses into errors.
 *
 * @param {string} url
 * @param {object} [options]
 * @param {string} [options.errorMessage] Message thrown for any non-OK response.
 * @param {Record<number, string>} [options.statusErrors] Per-status messages,
 *   e.g. `{ 404: "User not found" }`.
 */
export async function fetchJson(url, { errorMessage = "Failed to fetch data", statusErrors } = {}) {
  const res = await fetch(url);

  const statusMessage = statusErrors?.[res.status];
  if (statusMessage) throw new Error(statusMessage);
  if (!res.ok) throw new Error(errorMessage);

  return res.json();
}
