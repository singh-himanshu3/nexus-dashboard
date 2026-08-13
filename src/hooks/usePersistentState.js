import { useEffect, useState } from "react";
import { readJson, writeJson } from "../utils/storage";

/**
 * `useState` that mirrors its value into localStorage as JSON.
 * A nullish `key` keeps the state in memory only.
 */
export function usePersistentState(key, initialValue) {
  const [value, setValue] = useState(() => (key ? readJson(key, initialValue) : initialValue));

  useEffect(() => {
    if (key) writeJson(key, value);
  }, [key, value]);

  return [value, setValue];
}
