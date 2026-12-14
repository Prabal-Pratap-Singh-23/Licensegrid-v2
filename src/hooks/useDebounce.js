import { useEffect, useState } from "react";

// Returns the value only after it stops changing for `delay` ms
export default function useDebounce(value, delay = 300) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t); // a new keystroke cancels the old timer
  }, [value, delay]);
  return debounced;
}
