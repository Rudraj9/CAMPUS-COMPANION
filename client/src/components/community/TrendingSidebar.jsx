import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, Hash, Heart, MessageCircle } from 'lucide-react';
import axiosInstance from '../../api/axiosInstance';

const TrendingSidebar = ({ onTagClick }) => {
  const [trendingTags, setTrendingTags] = useState([]);
  const [trendingPosts, setTrendingPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTrending();
  }, []);

  const loadTrending = async () => {
    setLoading(true);
    try {
      const [tagsRes, postsRes] = await Promise.all([
        axiosInstance.get('/trending/tags'),
        axiosInstance.get('/trending/posts')
      ]);

      setTrendingTags(Array.isArray(tagsRes.data) ? tagsRes.data : []);
      setTrendingPosts(Array.isArray(postsRes.data) ? postsRes.data : []);
    } catch (error) {
      console.error('Error loading trending:', error);
      setTrendingTags([]);
      setTrendingPosts([]);
    } finally {
      setLoading(false);
    }
  };

  const handleTagClick = (tag) => {
    if (onTagClick) {
      onTagClick(tag);
    }
  };

  const truncateContent = (content, maxLength = 60) => {
    if (!content) return '';
    if (content.length <= maxLength) return content;
    return content.substring(0, maxLength) + '...';
  };

  return (
    <div className="space-y-4">
      {/* Trending Tags */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-xl shadow-sm border border-gray-200 p-5"
      >
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp className="text-orange-500" size={20} />
          <h3 className="font-semibold text-gray-900">Trending in Your Campus 🔥</h3>
        </div>
        {loading ? (
          <div className="text-sm text-gray-500">Loading...</div>
        ) : trendingTags.length === 0 ? (
          <div className="text-sm text-gray-500">No trending tags</div>
        ) : (
          <div className="space-y-2">
            {trendingTags.map((item, idx) => (
              <motion.button
                key={idx}
                whileHover={{ scale: 1.02, x: 4 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => handleTagClick(item.tag)}
                className="w-full text-left p-3 rounded-lg hover:bg-gray-50 transition-colors flex items-center justify-between group"
              >
                <div className="flex items-center gap-2">
                  <Hash className="text-purple-500" size={16} />
                  <span className="font-medium text-gray-700 group-hover:text-purple-600">
                    {item.tag}
                  </span>
                </div>
                <span className="text-xs text-gray-500">{item.count} posts</span>
              </motion.button>
            ))}
          </div>
        )}
      </motion.div>

      {/* Trending Posts */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-white rounded-xl shadow-sm border border-gray-200 p-5"
      >
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp className="text-orange-500" size={20} />
          <h3 className="font-semibold text-gray-900">Trending Posts</h3>
        </div>
        {loading ? (
          <div className="text-sm text-gray-500">Loading...</div>
        ) : trendingPosts.length === 0 ? (
          <div className="text-sm text-gray-500">No trending posts</div>
        ) : (
          <div className="space-y-3">
            {trendingPosts.map((item, idx) => {
              const post = item.post || item;
              const likesCount = item.likesCount || (post.likes ? post.likes.length : 0);
              const commentsCount = item.commentsCount || 0;
              
              return (
                <motion.div
                  key={post._id || idx}
                  whileHover={{ scale: 1.02 }}
                  onClick={() => {
                    const element = document.getElementById(`post-${post._id}`);
                    if (element) {
                      element.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    }
                  }}
                  className="p-3 rounded-lg border border-gray-200 hover:border-purple-300 hover:bg-purple-50 transition-colors cursor-pointer"
                >
                  <p className="text-sm text-gray-700 mb-2 line-clamp-2">
                    {truncateContent(post.content)}
                  </p>
                  <div className="flex items-center gap-4 text-xs text-gray-500">
                    <div className="flex items-center gap-1">
                      <Heart size={14} className="text-red-500" />
                      <span>{likesCount}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <MessageCircle size={14} className="text-blue-500" />
                      <span>{commentsCount}</span>
                    </div>
                    <div className="text-orange-500 font-medium ml-auto">
                      Score: {item.score || 0}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default TrendingSidebar;
