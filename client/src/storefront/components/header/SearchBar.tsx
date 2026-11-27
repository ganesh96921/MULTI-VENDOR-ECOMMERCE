import { useEffect, useMemo, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { searchSuggestions } from '@/storefront/data';
import type { SearchSuggestion } from '@/storefront/types';
import { useDebounce } from '@/lib/useDebounce';
import { cn } from '@/lib/cn';
import { SearchIcon } from '@/storefront/components/icons';

const trending = ['Wireless earbuds', 'Running shoes', 'Cookware', 'Hardcover', 'Smartwatch'];

export function SearchBar() {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [focused, setFocused] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const debouncedQuery = useDebounce(query, 200);
  const containerRef = useRef<HTMLDivElement>(null);

  const suggestions = useMemo<SearchSuggestion[]>(
    () => (debouncedQuery.trim() ? searchSuggestions(debouncedQuery) : []),
    [debouncedQuery],
  );

  const productSuggestions = suggestions.filter((item) => item.kind === 'product');
  const categorySuggestions = suggestions.filter((item) => item.kind === 'category');
  const ordered = [...productSuggestions, ...categorySuggestions];

  const trimmedQuery = query.trim();
  const showSuggestions = trimmedQuery.length > 0;

  useEffect(() => {
    setActiveIndex(-1);
  }, [debouncedQuery]);

  useEffect(() => {
    const handlePointerDown = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setFocused(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    return () => document.removeEventListener('mousedown', handlePointerDown);
  }, []);

  const closeSuggestions = () => {
    setFocused(false);
    setActiveIndex(-1);
  };

  const selectSuggestion = (suggestion: SearchSuggestion) => {
    setQuery(suggestion.label);
    closeSuggestions();
    navigate(suggestion.href);
  };

  const submitSearch = () => {
    const term = query.trim();
    closeSuggestions();
    navigate(term ? `/shop?q=${encodeURIComponent(term)}` : '/shop');
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown') {
      if (ordered.length === 0) return;
      event.preventDefault();
      setActiveIndex((index) => Math.min(index + 1, ordered.length - 1));
    } else if (event.key === 'ArrowUp') {
      if (ordered.length === 0) return;
      event.preventDefault();
      setActiveIndex((index) => Math.max(index - 1, -1));
    } else if (event.key === 'Enter') {
      if (activeIndex >= 0 && ordered[activeIndex]) {
        event.preventDefault();
        selectSuggestion(ordered[activeIndex]);
      } else {
        event.preventDefault();
        submitSearch();
      }
    } else if (event.key === 'Escape') {
      closeSuggestions();
    }
  };

  const renderOption = (suggestion: SearchSuggestion, flatIndex: number) => (
    <li key={`${suggestion.kind}-${suggestion.id}`} role="option" aria-selected={flatIndex === activeIndex}>
      <button
        type="button"
        onMouseDown={(event) => event.preventDefault()}
        onClick={() => selectSuggestion(suggestion)}
        onMouseEnter={() => setActiveIndex(flatIndex)}
        className={cn(
          'flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left text-sm transition',
          flatIndex === activeIndex ? 'bg-brand-50 text-brand-700' : 'text-slate-700 hover:bg-slate-100',
        )}
      >
        <span className="flex items-center gap-2 truncate">
          <SearchIcon className="h-4 w-4 shrink-0 text-slate-400" />
          <span className="truncate font-medium">{suggestion.label}</span>
        </span>
        {suggestion.sublabel ? (
          <span className="shrink-0 text-xs font-medium text-slate-400">{suggestion.sublabel}</span>
        ) : null}
      </button>
    </li>
  );

  return (
    <div ref={containerRef} className="relative w-full">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          submitSearch();
        }}
        className="flex w-full items-center overflow-hidden rounded-lg border border-surface-border bg-white shadow-sm transition focus-within:border-brand-500 focus-within:ring-2 focus-within:ring-brand-100"
      >
        <span className="pl-3 text-slate-400">
          <SearchIcon className="h-5 w-5" />
        </span>
        <input
          type="text"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setFocused(true);
          }}
          onFocus={() => setFocused(true)}
          onKeyDown={handleKeyDown}
          placeholder="Search for products, brands and stores"
          aria-label="Search products"
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={focused}
          aria-controls="search-suggestions"
          className="h-10 w-full bg-transparent px-3 text-sm text-slate-900 outline-none placeholder:text-slate-400"
        />
        <button
          type="submit"
          className="m-1 inline-flex h-8 shrink-0 items-center rounded-md bg-brand-600 px-3.5 text-sm font-semibold text-white transition hover:bg-brand-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-200"
        >
          Search
        </button>
      </form>

      {focused ? (
        <div
          id="search-suggestions"
          role="listbox"
          className="absolute left-0 right-0 top-full z-50 mt-2 animate-fade-in overflow-hidden rounded-xl border border-surface-border bg-white p-2 shadow-lift"
        >
          {showSuggestions ? (
            ordered.length > 0 ? (
              <>
                {productSuggestions.length > 0 ? (
                  <div>
                    <p className="px-3 pb-1 pt-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                      Products
                    </p>
                    <ul>
                      {productSuggestions.map((suggestion, index) => renderOption(suggestion, index))}
                    </ul>
                  </div>
                ) : null}
                {categorySuggestions.length > 0 ? (
                  <div>
                    <p className="px-3 pb-1 pt-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                      Categories
                    </p>
                    <ul>
                      {categorySuggestions.map((suggestion, index) =>
                        renderOption(suggestion, productSuggestions.length + index),
                      )}
                    </ul>
                  </div>
                ) : null}
              </>
            ) : (
              <p className="px-3 py-4 text-center text-sm text-slate-500">
                No matches for “{trimmedQuery}”. Try a different term.
              </p>
            )
          ) : (
            <div className="p-1">
              <p className="px-2 pb-2 pt-1 text-xs font-semibold uppercase tracking-wider text-slate-400">
                Trending searches
              </p>
              <div className="flex flex-wrap gap-2 px-1 pb-1">
                {trending.map((term) => (
                  <button
                    key={term}
                    type="button"
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => navigate(`/shop?q=${encodeURIComponent(term)}`)}
                    className="rounded-full border border-surface-border bg-surface-muted px-3 py-1 text-xs font-medium text-slate-600 transition hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700"
                  >
                    {term}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}
