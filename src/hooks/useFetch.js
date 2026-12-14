import { useCallback, useEffect, useState } from "react";

export default function useFetch(url) {
  const [state, setState] = useState({ data: null, loading: true, error: null });
  const [attempt, setAttempt] = useState(0);
  const retry = useCallback(() => setAttempt((a) => a + 1), []);

  useEffect(() => {
    const controller = new AbortController();
    setState({ data: null, loading: true, error: null });
    (async () => {
      try {
        const res = await fetch(url, { signal: controller.signal });
        if (!res.ok) throw new Error(`Server replied ${res.status}`);
        setState({ data: await res.json(), loading: false, error: null });
      } catch (e) {
        if (e.name !== "AbortError") setState({ data: null, loading: false, error: e.message });
      }
    })();
    return () => controller.abort();
  }, [url, attempt]);

  return { ...state, retry };
}
