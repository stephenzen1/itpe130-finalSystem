import type { FormEvent } from "react";

interface SearchFormProps {
  value: string; // the search currently applied
  placeholder: string;
  onSearch: (value: string) => void;
}

export default function SearchForm({ value, placeholder, onSearch }: SearchFormProps) {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = new FormData(event.currentTarget).get("search");
    onSearch(String(text ?? "").trim());
  }

  return (
    // key resets the input when the URL changes (for example with the Back button)
    <form key={value} className="search" role="search" onSubmit={handleSubmit}>
      <input
        type="search"
        name="search"
        defaultValue={value}
        placeholder={placeholder}
        aria-label={placeholder}
      />
      <button type="submit" className="button">
        Search
      </button>
      {value && (
        <button type="button" className="button" onClick={() => onSearch("")}>
          Clear
        </button>
      )}
    </form>
  );
}
