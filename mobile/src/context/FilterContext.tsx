import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { Church } from '../types/church';
import ChurchService, { FilterParams } from '../services/ChurchService';

interface FilterContextValue {
  // Filter state
  sizesFilter: string[];
  featuresFilter: string[];
  leaningFilter: string[];
  setSizesFilter: (v: string[]) => void;
  setFeaturesFilter: (v: string[]) => void;
  setLeaningFilter: (v: string[]) => void;
  activeFilterCount: number;
  clearFilters: () => void;

  // Derived data
  filtered: Church[];
  total: number;
  loading: boolean;
}

const FilterContext = createContext<FilterContextValue | null>(null);

export function FilterProvider({ children }: { children: React.ReactNode }) {
  const [sizesFilter, setSizesFilter] = useState<string[]>([]);
  const [featuresFilter, setFeaturesFilter] = useState<string[]>([]);
  const [leaningFilter, setLeaningFilter] = useState<string[]>([]);
  const [filtered, setFiltered] = useState<Church[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  // Fetch total (unfiltered) count once on mount
  useEffect(() => {
    ChurchService.getAll().then((data) => setTotal(data.length));
  }, []);

  const activeFilterCount = sizesFilter.length + featuresFilter.length + leaningFilter.length;

  // Re-fetch from ChurchService whenever filters change.
  // When ChurchService is backed by an API this becomes a real network call.
  useEffect(() => {
    let cancelled = false;

    const params: FilterParams = {
      sizes: sizesFilter,
      features: featuresFilter,
      leaning: leaningFilter,
    };

    ChurchService.getAll(params).then((data) => {
      if (!cancelled) {
        setFiltered(data);
        setLoading(false);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [sizesFilter, featuresFilter, leaningFilter]);

  const clearFilters = useCallback(() => {
    setSizesFilter([]);
    setFeaturesFilter([]);
    setLeaningFilter([]);
  }, []);

  return (
    <FilterContext.Provider
      value={{
        sizesFilter, setSizesFilter,
        featuresFilter, setFeaturesFilter,
        leaningFilter, setLeaningFilter,
        activeFilterCount,
        clearFilters,
        filtered,
        total,
        loading,
      }}
    >
      {children}
    </FilterContext.Provider>
  );
}

export function useFilters(): FilterContextValue {
  const ctx = useContext(FilterContext);
  if (!ctx) throw new Error('useFilters must be used inside FilterProvider');
  return ctx;
}
