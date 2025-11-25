import { useState } from 'react';
import axiosInstance from '../api/axiosInstance';
import Card from './ui/Card';
import Button from './ui/Button';
import Textarea from './ui/Textarea';
import Avatar from './ui/Avatar';
import { FaComment, FaBook } from 'react-icons/fa';

const PostCard = ({ post, onCommentAdded }) => {
  const [showComments, setShowComments] = useState(false);
  const [comments, setComments] = useState([]);
  const [loadingComments, setLoadingComments] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);

  const loadComments = async () => {
    if (showComments && comments.length > 0) {
      setShowComments(false);
      return;
    }

    setLoadingComments(true);
    try {
      const response = await axiosInstance.get(`/posts/${post._id}/comments`);
      setComments(response.data.comments || []);
      setShowComments(true);
    } catch (error) {
      console.error('Error loading comments:', error);
    } finally {
      setLoadingComments(false);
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
      setComments([...comments, response.data.comment]);
      setCommentText('');
      if (onCommentAdded) onCommentAdded();
    } catch (error) {
      console.error('Error adding comment:', error);
      alert(error.response?.data?.error || 'Failed to add comment');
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

  return (
    <Card className="hover:shadow-xl transition-shadow">
      {/* Post Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          {post.isAnonymous ? (
            <div className="w-10 h-10 rounded-full bg-gray-400 text-white flex items-center justify-center font-semibold">
              A
            </div>
          ) : (
            <Avatar name={post.user?.name} size="md" />
          )}
          <div>
            <div className="font-semibold text-gray-800">
              {post.isAnonymous ? 'Anonymous' : post.user?.name || 'Unknown'}
            </div>
            <div className="text-xs text-gray-500">{formatDate(post.createdAt)}</div>
          </div>
        </div>
        {post.course && (
          <div className="flex items-center gap-2 px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
            <FaBook className="text-xs" />
            {post.course.name} ({post.course.code})
          </div>
        )}
      </div>

      {/* Post Content */}
      <div className="text-gray-700 mb-4 whitespace-pre-wrap">{post.content}</div>

      {/* Tags */}
      {post.tags && post.tags.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-4">
          {post.tags.map((tag, idx) => (
            <span
              key={idx}
              className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm font-medium"
            >
              #{tag}
            </span>
          ))}
        </div>
      )}

      {/* Comments Button */}
      <div className="border-t pt-4">
        <Button
          variant="ghost"
          size="sm"
          onClick={loadComments}
          className="flex items-center gap-2"
        >
          <FaComment />
          {loadingComments
            ? 'Loading...'
            : showComments
            ? 'Hide Comments'
            : `View Comments ${comments.length > 0 ? `(${comments.length})` : ''}`}
        </Button>

        {/* Comments Section */}
        {showComments && (
          <div className="mt-4 space-y-4">
            {comments.length === 0 ? (
              <div className="text-center py-4 text-gray-500 text-sm">
                No comments yet. Be the first to comment!
              </div>
            ) : (
              <div className="space-y-3">
                {comments.map((comment) => (
                  <div
                    key={comment._id}
                    className="flex gap-3 p-3 bg-gray-50 rounded-lg border border-gray-200"
                  >
                    <Avatar name={comment.user?.name} size="sm" />
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-semibold text-sm text-gray-800">
                          {comment.user?.name || 'Unknown'}
                        </span>
                        <span className="text-xs text-gray-500">
                          {formatDate(comment.createdAt)}
                        </span>
                      </div>
                      <p className="text-sm text-gray-700">{comment.content}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Comment Form */}
            <form onSubmit={handleSubmitComment} className="mt-4">
              <Textarea
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Write a comment..."
                rows="2"
                className="mb-2"
              />
              <Button
                type="submit"
                size="sm"
                disabled={submittingComment || !commentText.trim()}
              >
                {submittingComment ? 'Posting...' : 'Post Comment'}
              </Button>
            </form>
          </div>
        )}
      </div>
    </Card>
  );
};

export default PostCard;
