import { useState, useCallback, useMemo } from 'react';
import { debounce } from '../utils/helpers.js';

/**
 * Hook for managing search functionality with debouncing
 * @param {Function} searchFunction - Function to call when searching
 * @param {number} delay - Debounce delay in milliseconds
 * @returns {Object} Search state and handlers
 */
export const useSearch = (searchFunction, delay = 300) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [searchResults, setSearchResults] = useState([]);

  // Create debounced search function
  const debouncedSearch = useMemo(
    () => debounce(async (term) => {
      if (!term.trim()) {
        setSearchResults([]);
        setIsSearching(false);
        return;
      }

      setIsSearching(true);
      try {
        const results = await searchFunction(term);
        setSearchResults(results);
      } catch (error) {
        console.error('Search error:', error);
        setSearchResults([]);
      } finally {
        setIsSearching(false);
      }
    }, delay),
    [searchFunction, delay]
  );

  const handleSearch = useCallback((term) => {
    setSearchTerm(term);
    debouncedSearch(term);
  }, [debouncedSearch]);

  const clearSearch = useCallback(() => {
    setSearchTerm('');
    setSearchResults([]);
    setIsSearching(false);
  }, []);

  return {
    searchTerm,
    searchResults,
    isSearching,
    handleSearch,
    clearSearch,
  };
};