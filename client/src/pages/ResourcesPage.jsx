import { useState, useEffect } from 'react';
import axiosInstance from '../api/axiosInstance';
import PageWrapper from '../components/ui/PageWrapper';
import ResourceCard from '../components/resources/ResourceCard';
import { FaSearch, FaSpinner, FaLightbulb } from 'react-icons/fa';

const ResourcesPage = () => {
  const [recommendedResources, setRecommendedResources] = useState([]);
  const [resources, setResources] = useState([]);
  const [loadingRecommended, setLoadingRecommended] = useState(true);
  const [loadingResources, setLoadingResources] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedTag, setSelectedTag] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  const categories = [
    { value: 'all', label: 'All' },
    { value: 'mental_health', label: 'Mental Health' },
    { value: 'academics', label: 'Academics' },
    { value: 'career', label: 'Career' },
    { value: 'campus_life', label: 'Campus Life' },
    { value: 'emergency', label: 'Emergency' },
  ];

  const popularTags = ['dsa', 'dbms', 'exam', 'placements', 'mentalhealth', 'firstyear', 'os', 'networks'];

  useEffect(() => {
    loadRecommendedResources();
    loadResources();
  }, []);

  useEffect(() => {
    loadResources();
  }, [selectedCategory, selectedTag, searchQuery]);

  const loadRecommendedResources = async () => {
    try {
      setLoadingRecommended(true);
      const response = await axiosInstance.get('/resources/recommended');
      setRecommendedResources(response.data.resources || []);
    } catch (error) {
      console.error('Error loading recommended resources:', error);
      // Don't show error to user - just leave empty
    } finally {
      setLoadingRecommended(false);
    }
  };

  const loadResources = async () => {
    try {
      setLoadingResources(true);
      const params = new URLSearchParams();

      if (selectedCategory !== 'all') {
        params.append('category', selectedCategory);
      }

      if (selectedTag) {
        params.append('tag', selectedTag);
      }

      if (searchQuery.trim()) {
        params.append('search', searchQuery.trim());
      }

      const response = await axiosInstance.get(`/resources?${params.toString()}`);
      setResources(response.data.resources || []);
    } catch (error) {
      console.error('Error loading resources:', error);
      alert('Failed to load resources');
    } finally {
      setLoadingResources(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    loadResources();
  };

  const handleCategoryClick = (category) => {
    setSelectedCategory(category);
    setSelectedTag(null); // Reset tag when category changes
  };

  const handleTagClick = (tag) => {
    setSelectedTag(selectedTag === tag ? null : tag);
  };

  return (
    <PageWrapper title="Resources">
      <div className="space-y-8">
        {/* Recommended for You Section */}
        {!loadingRecommended && recommendedResources.length > 0 && (
          <section>
            <div className="mb-4">
              <div className="flex items-center gap-2 mb-2">
                <FaLightbulb className="text-yellow-500 text-xl" />
                <h2 className="text-2xl font-bold text-gray-900">Recommended for You</h2>
              </div>
              <p className="text-gray-600 text-sm">Based on your courses and wellbeing</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {recommendedResources.map((resource) => (
                <ResourceCard key={resource._id} resource={resource} />
              ))}
            </div>
          </section>
        )}

        {/* All Resources Section */}
        <section>
          <h2 className="text-2xl font-bold text-gray-900 mb-6">All Resources</h2>

          {/* Filters */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6 space-y-4">
            {/* Category Chips */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Category
              </label>
              <div className="flex flex-wrap gap-2">
                {categories.map((cat) => (
                  <button
                    key={cat.value}
                    onClick={() => handleCategoryClick(cat.value)}
                    className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
                      selectedCategory === cat.value
                        ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-md'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Search Bar */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Search
              </label>
              <form onSubmit={handleSearch} className="flex gap-2">
                <div className="flex-1 relative">
                  <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search resources by topic, tag or course..."
                    className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-gradient-to-r from-blue-500 to-purple-600 text-white font-medium rounded-lg hover:from-blue-600 hover:to-purple-700 transition-all duration-200 shadow-sm hover:shadow-md"
                >
                  Search
                </button>
              </form>
            </div>

            {/* Popular Tags */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Popular Tags
              </label>
              <div className="flex flex-wrap gap-2">
                {popularTags.map((tag) => (
                  <button
                    key={tag}
                    onClick={() => handleTagClick(tag)}
                    className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all duration-200 ${
                      selectedTag === tag
                        ? 'bg-blue-500 text-white shadow-md'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    #{tag}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Resources Grid */}
          {loadingResources ? (
            <div className="flex items-center justify-center py-12">
              <FaSpinner className="animate-spin text-4xl text-blue-500" />
            </div>
          ) : resources.length === 0 ? (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
              <div className="text-gray-400 text-6xl mb-4">📚</div>
              <p className="text-gray-600 text-lg">No resources found</p>
              <p className="text-gray-500 text-sm mt-2">
                Try adjusting your filters or search query
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {resources.map((resource) => (
                <ResourceCard key={resource._id} resource={resource} />
              ))}
            </div>
          )}

          {/* Results count */}
          {!loadingResources && resources.length > 0 && (
            <div className="mt-4 text-sm text-gray-600 text-center">
              Showing {resources.length} resource{resources.length !== 1 ? 's' : ''}
            </div>
          )}
        </section>
      </div>
    </PageWrapper>
  );
};

export default ResourcesPage;
