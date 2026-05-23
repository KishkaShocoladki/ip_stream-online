import { useState, useCallback } from 'react';

export function useSearch(initialFilters = {}) {
  const [search,  setSearch]  = useState('');
  const [filters, setFilters] = useState(initialFilters);

  const setFilter = useCallback((key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  }, []);

  const reset = useCallback(() => {
    setSearch('');
    setFilters(initialFilters);
  }, [initialFilters]);

  // Build params for useCrud
  const params = {
    ...Object.fromEntries(
      Object.entries(filters).filter(([, v]) => v !== '' && v !== null && v !== undefined)
    ),
    ...(search ? { q: search } : {}),
  };

  return { search, setSearch, filters, setFilter, reset, params };
}
