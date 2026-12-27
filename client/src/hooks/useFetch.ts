import { useCallback, useEffect, useState } from "react";
import { errorMessage } from "../utils/format";

interface FetchState<T> {
  data?: T;
  error?: string;
  loading: boolean;
}

// Runs `load` and tracks loading / error / data.
// `load` must be stable (wrap it in useCallback), otherwise it runs on every render.
export function useFetch<T>(load: () => Promise<T>) {
  const [state, setState] = useState<FetchState<T>>({ loading: true });
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let ignore = false; // true when a newer request has replaced this one
    setState({ loading: true });
    load()
      .then((data) => {
        if (!ignore) setState({ data, loading: false });
      })
      .catch((error: unknown) => {
        if (!ignore) setState({ error: errorMessage(error), loading: false });
      });
    return () => {
      ignore = true;
    };
  }, [load, version]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);

  return { ...state, reload };
}
