import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import axiosInstance from '../api/axiosInstance';
import PostCard from '../components/community/PostCard';
import PageWrapper from '../components/ui/PageWrapper';
import SearchBar from '../components/community/SearchBar';
import PostComposer from '../components/community/PostComposer';
import TrendingSidebar from '../components/community/TrendingSidebar';
import { useAuth } from '../context/AuthContext';
import { Users } from 'lucide-react';

const CommunityPage = () => {
  const { currentUser } = useAuth();
  const [posts, setPosts] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState(null);
  const searchBarRef = useRef(null);

  useEffect(() => {
    loadPosts();
    loadCourses();
  }, []);

  const loadPosts = async () => {
    setLoading(true);
    try {
      const response = await axiosInstance.get('/posts');
      const postList = Array.isArray(response.data) ? response.data : response.data?.posts || [];
      setPosts(postList);
    } catch (error) {
      console.error('Error loading posts:', error);
    } finally {
      setLoading(false);
    }
  };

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

  const handleSearchResults = (results) => {
    if (results === null) {
      loadPosts();
      return;
    }
    setPosts(results);
  };

  const handleSearch = (query) => {
    setSearchQuery(query);
  };

  const handleTagClick = async (tag) => {
    if (searchBarRef.current) {
      searchBarRef.current.setQuery(tag);
      searchBarRef.current.performSearch(tag);
    } else {
      try {
        const response = await axiosInstance.get(`/posts/search?query=${encodeURIComponent(tag)}`);
        const results = Array.isArray(response.data) ? response.data : [];
        setPosts(results);
        setSearchQuery(tag);
      } catch (error) {
        console.error('Error searching posts:', error);
      }
    }
  };

  const handlePostCreated = () => {
    loadPosts();
    setSearchQuery(null);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <PageWrapper title="Community Feed">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_2fr_1fr] gap-6">
            {/* Left Sidebar - Empty for now, can add navigation later */}
            <div className="hidden lg:block"></div>

            {/* Main Feed */}
            <div className="space-y-6">
              {/* Search Bar */}
              <SearchBar 
                ref={searchBarRef}
                onSearchResults={handleSearchResults} 
                onSearch={handleSearch} 
              />

              {/* Post Composer */}
              <PostComposer 
                user={currentUser}
                courses={courses}
                onPostCreated={handlePostCreated}
              />

              {/* Feed Header */}
              <div className="flex items-center gap-2 mb-4">
                <Users className="text-purple-500" size={24} />
                <h2 className="text-xl font-semibold text-gray-900">
                  {searchQuery ? `Search Results: "${searchQuery}"` : 'Recent Posts'}
                </h2>
              </div>

              {/* Posts Feed */}
              {loading ? (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center"
                >
                  <div className="text-gray-500">Loading posts...</div>
                </motion.div>
              ) : posts.length === 0 ? (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center"
                >
                  <Users className="text-6xl mx-auto mb-4 text-gray-300" />
                  <p className="text-lg text-gray-700 mb-2">
                    {searchQuery ? 'No posts found' : 'No posts yet'}
                  </p>
                  <p className="text-sm text-gray-500">
                    {searchQuery ? 'Try a different search term' : 'Be the first to post!'}
                  </p>
                </motion.div>
              ) : (
                <div className="space-y-4">
                  {posts.map((post, idx) => (
                    <motion.div
                      key={post._id}
                      id={`post-${post._id}`}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.05 }}
                    >
                      <PostCard 
                        post={post} 
                        onCommentAdded={loadPosts}
                        currentUserId={currentUser?.id}
                      />
                    </motion.div>
                  ))}
                </div>
              )}
            </div>

            {/* Right Sidebar - Trending */}
            <div className="hidden lg:block">
              <TrendingSidebar onTagClick={handleTagClick} />
            </div>
          </div>
        </div>
      </PageWrapper>
    </div>
  );
};

export default CommunityPage;
