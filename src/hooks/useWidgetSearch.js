import { useEffect, useState } from "react";
import { useDebounce } from "./useDebounce";
import { readString, writeString } from "../utils/storage";

const SEARCH_DEBOUNCE_MS = 600;

/**
 * Search box state for widgets that query a remote API for one term
 * (city, coin, username): the submitted term is persisted per widget instance
 * and debounced before it reaches the fetcher.
 *
 * @param {object} options
 * @param {string} options.storagePrefix localStorage namespace, e.g. `"weather"`.
 * @param {string} [options.instanceId] Widget instance; omit to skip persistence.
 * @param {string} options.defaultValue Term used when nothing is stored yet.
 * @param {(raw: string) => string} [options.transform] Normalizes typed input.
 */
export function useWidgetSearch({ storagePrefix, instanceId, defaultValue, transform }) {
  const storageKey = instanceId ? `${storagePrefix}-${instanceId}` : null;

  const [query, setQuery] = useState(() =>
    storageKey ? readString(storageKey, defaultValue) : defaultValue
  );
  const [inputValue, setInputValue] = useState(query);

  useEffect(() => {
    if (storageKey) writeString(storageKey, query);
  }, [storageKey, query]);

  const debouncedQuery = useDebounce(query, SEARCH_DEBOUNCE_MS);

  const onInputChange = (raw) => setInputValue(transform ? transform(raw) : raw);

  const submitSearch = (e) => {
    e.preventDefault();
    setQuery(inputValue);
  };

  return { query, debouncedQuery, inputValue, onInputChange, submitSearch };
}
