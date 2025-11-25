import { useState, useEffect, useRef, forwardRef, useImperativeHandle } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Hash, BookOpen, FileText } from 'lucide-react';
import axiosInstance from '../../api/axiosInstance';

const SearchBar = forwardRef(({ onSearchResults, onSearch }, ref) => {
  const [query, setQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [courses, setCourses] = useState([]);
  const searchRef = useRef(null);

  useEffect(() => {
    loadCourses();
  }, []);

  useEffect(() => {
    if (query.trim().length > 0) {
      generateSuggestions(query);
      setShowSuggestions(true);
    } else {
      setShowSuggestions(false);
      setSuggestions([]);
    }
  }, [query]);

  const loadCourses = async () => {
    try {
      const response = await axiosInstance.get('/courses');
      const courseList = Array.isArray(response.data)
        ? response.data
        : response.data?.courses || [];
      setCourses(courseList);
    } catch (error) {
      console.error('Error loading courses:', error);
    }
  };

  const generateSuggestions = (searchTerm) => {
    const term = searchTerm.toLowerCase();
    const sug = [];

    // Tag suggestions
    if (term.startsWith('#')) {
      const tag = term.substring(1);
      sug.push({
        type: 'tag',
        text: `#${tag}`,
        icon: Hash,
      });
    } else {
      sug.push({
        type: 'tag',
        text: `#${term}`,
        icon: Hash,
      });
    }

    // Course suggestions
    courses
      .filter(course => 
        course.name.toLowerCase().includes(term) || 
        course.code.toLowerCase().includes(term)
      )
      .slice(0, 3)
      .forEach(course => {
        sug.push({
          type: 'course',
          text: `${course.name} (${course.code})`,
          code: course.code,
          icon: BookOpen,
        });
      });

    setSuggestions(sug);
  };

  const performSearch = async (searchTerm) => {
    const term = searchTerm || query.trim();
    if (!term) {
      if (onSearch) onSearch(null);
      if (onSearchResults) onSearchResults(null);
      return;
    }

    setSearching(true);
    setShowSuggestions(false);
    try {
      const response = await axiosInstance.get(`/posts/search?query=${encodeURIComponent(term)}`);
      const results = Array.isArray(response.data) ? response.data : [];
      
      if (onSearchResults) {
        onSearchResults(results);
      }
      if (onSearch) {
        onSearch(term);
      }
    } catch (error) {
      console.error('Error searching posts:', error);
      if (onSearchResults) {
        onSearchResults([]);
      }
    } finally {
      setSearching(false);
    }
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    await performSearch();
  };

  const handleSuggestionClick = (suggestion) => {
    let searchTerm = '';
    if (suggestion.type === 'tag') {
      searchTerm = suggestion.text;
    } else if (suggestion.type === 'course') {
      searchTerm = suggestion.code;
    }
    setQuery(searchTerm);
    setShowSuggestions(false);
    performSearch(searchTerm);
  };

  const handleClear = () => {
    setQuery('');
    setShowSuggestions(false);
    if (onSearch) onSearch(null);
    if (onSearchResults) onSearchResults(null);
  };

  useImperativeHandle(ref, () => ({
    setQuery: (q) => setQuery(q),
    performSearch: (q) => performSearch(q)
  }));

  return (
    <div className="relative mb-6" ref={searchRef}>
      <form onSubmit={handleSearch}>
        <div className="relative">
          <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => query.trim() && setShowSuggestions(true)}
            placeholder="Search by topic, tag or course... (e.g., #dsa, CSE201, binary tree)"
            className="w-full pl-12 pr-24 py-3 border border-gray-300 rounded-full focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
          />
          <div className="absolute right-2 top-1/2 transform -translate-y-1/2 flex gap-2">
            {query && (
              <button
                type="button"
                onClick={handleClear}
                className="px-4 py-1.5 text-sm text-gray-600 hover:text-gray-800 transition-colors"
              >
                Clear
              </button>
            )}
            <button
              type="submit"
              disabled={searching}
              className="px-6 py-1.5 bg-blue-500 text-white rounded-full text-sm font-medium hover:bg-blue-600 disabled:opacity-50 transition-all"
            >
              {searching ? 'Searching...' : 'Search'}
            </button>
          </div>
        </div>
      </form>

      {/* Suggestions Dropdown */}
      <AnimatePresence>
        {showSuggestions && suggestions.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute top-full left-0 right-0 mt-2 bg-white border border-gray-200 rounded-xl shadow-lg z-50 max-h-64 overflow-y-auto"
          >
            {suggestions.map((suggestion, idx) => {
              const Icon = suggestion.icon;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSuggestionClick(suggestion)}
                  className="w-full text-left px-4 py-3 hover:bg-gray-50 flex items-center gap-3 transition-colors first:rounded-t-xl last:rounded-b-xl"
                >
                  <Icon size={18} className="text-gray-400" />
                  <span className="text-sm text-gray-700">{suggestion.text}</span>
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
});

SearchBar.displayName = 'SearchBar';

export default SearchBar;
