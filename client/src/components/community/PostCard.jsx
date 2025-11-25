import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, MessageCircle, Share2, Bookmark, BookOpen } from 'lucide-react';
import axiosInstance from '../../api/axiosInstance';
import Avatar from '../ui/Avatar';

const PostCard = ({ post, onCommentAdded, currentUserId }) => {
  const navigate = useNavigate();
  const [showComments, setShowComments] = useState(false);
  const [comments, setComments] = useState([]);
  const [loadingComments, setLoadingComments] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);
  const [liked, setLiked] = useState(post.likes?.includes(currentUserId) || false);
  const [likesCount, setLikesCount] = useState(post.likes?.length || 0);

  const handleProfileClick = () => {
    if (!post.isAnonymous && post.user?._id) {
      navigate(`/dm/${post.user._id}`);
    }
  };

  const loadComments = async () => {
    if (showComments && comments.length > 0) {
      setShowComments(false);
      return;
    }

    setLoadingComments(true);
    try {
      const response = await axiosInstance.get(`/posts/${post._id}/comments`);
      const commentList = Array.isArray(response.data) ? response.data : [];
      setComments(commentList);
      setShowComments(true);
    } catch (error) {
      console.error('Error loading comments:', error);
    } finally {
      setLoadingComments(false);
    }
  };

  const handleLike = async () => {
    try {
      const response = await axiosInstance.post(`/posts/${post._id}/like`);
      setLiked(!liked);
      setLikesCount(response.data.likesCount || (liked ? likesCount - 1 : likesCount + 1));
    } catch (error) {
      console.error('Error liking post:', error);
    }
  };

  const handleSubmitComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;

    setSubmittingComment(true);
    try {
      const response = await axiosInstance.post(`/posts/${post._id}/comments`, {
        content: commentText,
      });
      // API returns comment directly or in a comment field
      const newComment = response.data.comment || response.data;
      // Populate user info if not present
      if (newComment && !newComment.user) {
        newComment.user = { name: 'You', email: '' };
      }
      setComments([...comments, newComment]);
      setCommentText('');
      if (onCommentAdded) onCommentAdded();
    } catch (error) {
      console.error('Error adding comment:', error);
      alert(error.response?.data?.message || 'Failed to add comment');
    } finally {
      setSubmittingComment(false);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now - date;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;
    return date.toLocaleDateString();
  };

  const detectLinks = (text) => {
    const urlRegex = /(https?:\/\/[^\s]+)/g;
    const parts = text.split(urlRegex);
    return parts.map((part, idx) => {
      if (urlRegex.test(part)) {
        return (
          <a
            key={idx}
            href={part}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-500 hover:underline"
          >
            {part}
          </a>
        );
      }
      return part;
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.01 }}
      transition={{ duration: 0.2 }}
      className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 mb-4 hover:shadow-md transition-shadow"
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          {post.isAnonymous ? (
            <div className="w-12 h-12 rounded-full bg-gray-400 text-white flex items-center justify-center font-semibold text-lg">
              A
            </div>
          ) : (
            <div
              onClick={handleProfileClick}
              className="cursor-pointer hover:opacity-80 transition-opacity"
            >
              <Avatar name={post.user?.name} size="md" />
            </div>
          )}
          <div>
            {post.isAnonymous ? (
              <div className="font-semibold text-gray-900">Anonymous</div>
            ) : (
              <div
                onClick={handleProfileClick}
                className="font-semibold text-gray-900 cursor-pointer hover:text-blue-600 transition-colors"
              >
                {post.user?.name || 'Unknown'}
              </div>
            )}
            <div className="text-xs text-gray-500">{formatDate(post.createdAt)}</div>
          </div>
        </div>
        {post.course && (
          <div className="flex items-center gap-2 px-3 py-1.5 bg-blue-50 text-blue-700 rounded-full text-sm font-medium">
            <BookOpen size={14} />
            {post.course.code}
          </div>
        )}
      </div>

      {/* Content */}
      <div className="text-gray-800 mb-4 whitespace-pre-wrap leading-relaxed">
        {detectLinks(post.content)}
      </div>

      {/* Tags */}
      {post.tags && post.tags.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-4">
          {post.tags.map((tag, idx) => (
            <span
              key={idx}
              className="px-3 py-1 bg-purple-50 text-purple-700 rounded-full text-sm font-medium hover:bg-purple-100 transition-colors cursor-pointer"
            >
              #{tag}
            </span>
          ))}
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex items-center justify-between pt-4 border-t border-gray-100">
        <button
          onClick={handleLike}
          className={`flex items-center gap-2 px-4 py-2 rounded-full transition-all ${
            liked
              ? 'text-red-500 bg-red-50 hover:bg-red-100'
              : 'text-gray-600 hover:bg-gray-100'
          }`}
        >
          <motion.div
            animate={{ scale: liked ? [1, 1.3, 1] : 1 }}
            transition={{ duration: 0.3 }}
          >
            <Heart size={20} fill={liked ? 'currentColor' : 'none'} />
          </motion.div>
          <span className="text-sm font-medium">{likesCount}</span>
        </button>

        <button
          onClick={loadComments}
          className="flex items-center gap-2 px-4 py-2 rounded-full text-gray-600 hover:bg-gray-100 transition-all"
        >
          <MessageCircle size={20} />
          <span className="text-sm font-medium">
            {loadingComments ? 'Loading...' : comments.length || 'Comment'}
          </span>
        </button>

        <button className="flex items-center gap-2 px-4 py-2 rounded-full text-gray-600 hover:bg-gray-100 transition-all">
          <Share2 size={20} />
          <span className="text-sm font-medium">Share</span>
        </button>

        <button className="flex items-center gap-2 px-4 py-2 rounded-full text-gray-600 hover:bg-gray-100 transition-all">
          <Bookmark size={20} />
          <span className="text-sm font-medium">Save</span>
        </button>
      </div>

      {/* Comments Section */}
      <AnimatePresence>
        {showComments && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-4 pt-4 border-t border-gray-100"
          >
            {comments.length === 0 ? (
              <div className="text-center py-4 text-gray-500 text-sm">
                No comments yet. Be the first to comment!
              </div>
            ) : (
              <div className="space-y-3 mb-4">
                {comments.map((comment) => (
                  <motion.div
                    key={comment._id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="flex gap-3 p-3 bg-gray-50 rounded-lg"
                  >
                    <div
                      onClick={() => {
                        if (comment.user?._id) {
                          navigate(`/dm/${comment.user._id}`);
                        }
                      }}
                      className="cursor-pointer hover:opacity-80 transition-opacity"
                    >
                      <Avatar name={comment.user?.name} size="sm" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span
                          onClick={() => {
                            if (comment.user?._id) {
                              navigate(`/dm/${comment.user._id}`);
                            }
                          }}
                          className="font-semibold text-sm text-gray-900 cursor-pointer hover:text-blue-600 transition-colors"
                        >
                          {comment.user?.name || 'Unknown'}
                        </span>
                        <span className="text-xs text-gray-500">
                          {formatDate(comment.createdAt)}
                        </span>
                      </div>
                      <p className="text-sm text-gray-700">{comment.content}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}

            {/* Comment Form */}
            <form onSubmit={handleSubmitComment} className="flex gap-2">
              <input
                type="text"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Write a comment..."
                className="flex-1 px-4 py-2 border border-gray-300 rounded-full text-sm outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <button
                type="submit"
                disabled={submittingComment || !commentText.trim()}
                className="px-6 py-2 bg-blue-500 text-white rounded-full text-sm font-medium hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                {submittingComment ? 'Posting...' : 'Post'}
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default PostCard;

