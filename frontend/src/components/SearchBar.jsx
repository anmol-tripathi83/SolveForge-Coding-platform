import { useState, useEffect, useRef } from 'react';
import { Search, X } from 'lucide-react';

const SearchBar = ({ 
  problems, 
  onSearchResults, 
  placeholder = "Search problems...",
  className = "",
  debounceDelay = 300
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const debounceTimeout = useRef(null);

  // Debounced search function
  useEffect(() => {
    if (debounceTimeout.current) {
      clearTimeout(debounceTimeout.current);
    }

    debounceTimeout.current = setTimeout(() => {
      if (searchTerm.trim() === '') {
        onSearchResults(problems); // Return all problems when search is empty
        return;
      }

      const filtered = problems.filter(problem =>
        problem.title.toLowerCase().includes(searchTerm.toLowerCase())
      );
      
      onSearchResults(filtered);
    }, debounceDelay);

    return () => {
      if (debounceTimeout.current) {
        clearTimeout(debounceTimeout.current);
      }
    };
  }, [searchTerm, problems, onSearchResults, debounceDelay]);

  const handleClear = () => {
    setSearchTerm('');
    onSearchResults(problems);
  };

  return (
    <div className={`relative ${className}`}>
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <Search className="h-5 w-5 text-gray-400" />
        </div>
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder={placeholder}
          className="input input-bordered w-full pl-10 pr-10 focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
          aria-label="Search problems"
        />
        {searchTerm && (
          <button
            onClick={handleClear}
            className="absolute inset-y-0 right-0 pr-3 flex items-center hover:opacity-70 transition-opacity"
            aria-label="Clear search"
            type="button"
          >
            <X className="h-5 w-5 text-gray-400" />
          </button>
        )}
      </div>
    </div>
  );
};

export default SearchBar;