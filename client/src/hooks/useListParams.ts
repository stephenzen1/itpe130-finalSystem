import { useSearchParams } from "react-router";

// Keeps search, filters and page number in the URL, so refresh and Back keep them.
export function useListParams() {
  const [params, setParams] = useSearchParams();
  const page = Math.max(1, Math.floor(Number(params.get("page"))) || 1);

  const get = (name: string) => params.get(name) ?? "";

  function setFilter(name: string, value: string) {
    const next = new URLSearchParams(params);
    if (value) next.set(name, value);
    else next.delete(name);
    next.delete("page"); // a new search starts at page 1
    setParams(next);
  }

  function setPage(newPage: number) {
    const next = new URLSearchParams(params);
    next.set("page", String(newPage));
    setParams(next);
  }

  return { page, get, setFilter, setPage };
}
