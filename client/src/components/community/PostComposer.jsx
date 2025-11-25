import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Image, Hash, BookOpen, Smile, X } from 'lucide-react';
import Avatar from '../ui/Avatar';
import Button from '../ui/Button';
import axiosInstance from '../../api/axiosInstance';

const PostComposer = ({ user, courses = [], onPostCreated }) => {
  const [content, setContent] = useState('');
  const [selectedImages, setSelectedImages] = useState([]);
  const [tags, setTags] = useState([]);
  const [tagInput, setTagInput] = useState('');
  const [showTagInput, setShowTagInput] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState('');
  const [showCourseSelect, setShowCourseSelect] = useState(false);
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleImageSelect = (e) => {
    const files = Array.from(e.target.files);
    const imageFiles = files.filter(file => file.type.startsWith('image/'));
    setSelectedImages([...selectedImages, ...imageFiles].slice(0, 4));
  };

  const removeImage = (index) => {
    setSelectedImages(selectedImages.filter((_, i) => i !== index));
  };

  const addTag = () => {
    if (tagInput.trim() && !tags.includes(tagInput.trim())) {
      setTags([...tags, tagInput.trim()]);
      setTagInput('');
      setShowTagInput(false);
    }
  };

  const removeTag = (tagToRemove) => {
    setTags(tags.filter(tag => tag !== tagToRemove));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!content.trim()) return;

    setSubmitting(true);
    try {
      await axiosInstance.post('/posts', {
        content: content.trim(),
        tags: tags,
        courseId: selectedCourse || null,
        isAnonymous: isAnonymous,
      });

      // Reset form
      setContent('');
      setSelectedImages([]);
      setTags([]);
      setTagInput('');
      setSelectedCourse('');
      setIsAnonymous(false);
      
      if (onPostCreated) onPostCreated();
    } catch (error) {
      console.error('Error creating post:', error);
      alert(error.response?.data?.message || 'Failed to create post');
    } finally {
      setSubmitting(false);
    }
  };

  const getImageGridClass = (count) => {
    if (count === 1) return 'grid-cols-1';
    if (count === 2) return 'grid-cols-2';
    if (count === 3) return 'grid-cols-2';
    if (count === 4) return 'grid-cols-2';
    return 'grid-cols-1';
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 mb-6"
    >
      <form onSubmit={handleSubmit}>
        <div className="flex gap-3">
          <Avatar name={user?.name || 'User'} size="md" />
          <div className="flex-1">
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="What's happening?"
              className="w-full resize-none border-none outline-none text-gray-800 placeholder-gray-500 text-lg mb-3"
              rows={3}
            />

            {/* Image Preview Grid */}
            <AnimatePresence>
              {selectedImages.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className={`grid ${getImageGridClass(selectedImages.length)} gap-2 mb-3 rounded-xl overflow-hidden`}
                >
                  {selectedImages.map((image, idx) => (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="relative group"
                    >
                      <img
                        src={URL.createObjectURL(image)}
                        alt={`Preview ${idx + 1}`}
                        className="w-full h-48 object-cover rounded-lg"
                      />
                      <button
                        type="button"
                        onClick={() => removeImage(idx)}
                        className="absolute top-2 right-2 bg-black/50 hover:bg-black/70 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <X size={16} />
                      </button>
                    </motion.div>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Tags Display */}
            {tags.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-3">
                {tags.map((tag, idx) => (
                  <motion.span
                    key={idx}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="inline-flex items-center gap-1 px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm font-medium"
                  >
                    #{tag}
                    <button
                      type="button"
                      onClick={() => removeTag(tag)}
                      className="hover:text-purple-900"
                    >
                      <X size={14} />
                    </button>
                  </motion.span>
                ))}
              </div>
            )}

            {/* Course Badge */}
            {selectedCourse && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="inline-flex items-center gap-2 px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium mb-3"
              >
                <BookOpen size={14} />
                {courses.find(c => c._id === selectedCourse)?.name || 'Course'}
                <button
                  type="button"
                  onClick={() => setSelectedCourse('')}
                  className="hover:text-blue-900"
                >
                  <X size={14} />
                </button>
              </motion.div>
            )}

            {/* Action Icons Row */}
            <div className="flex items-center justify-between pt-3 border-t border-gray-200">
              <div className="flex items-center gap-4">
                {/* Image Upload */}
                <label className="cursor-pointer text-blue-500 hover:text-blue-600 transition-colors">
                  <Image size={20} />
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={handleImageSelect}
                    className="hidden"
                  />
                </label>

                {/* Tag Input */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setShowTagInput(!showTagInput)}
                    className="text-purple-500 hover:text-purple-600 transition-colors"
                  >
                    <Hash size={20} />
                  </button>
                  {showTagInput && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="absolute top-8 left-0 z-10 bg-white border border-gray-200 rounded-lg shadow-lg p-2"
                    >
                      <input
                        type="text"
                        value={tagInput}
                        onChange={(e) => setTagInput(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && addTag()}
                        placeholder="Add tag..."
                        className="px-2 py-1 border border-gray-300 rounded text-sm outline-none focus:ring-2 focus:ring-purple-500"
                        autoFocus
                      />
                    </motion.div>
                  )}
                </div>

                {/* Course Selector */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setShowCourseSelect(!showCourseSelect)}
                    className="text-green-500 hover:text-green-600 transition-colors"
                  >
                    <BookOpen size={20} />
                  </button>
                  {showCourseSelect && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="absolute top-8 left-0 z-10 bg-white border border-gray-200 rounded-lg shadow-lg p-2 min-w-[200px] max-h-60 overflow-y-auto"
                    >
                      {courses.map((course) => (
                        <button
                          key={course._id}
                          type="button"
                          onClick={() => {
                            setSelectedCourse(course._id);
                            setShowCourseSelect(false);
                          }}
                          className="w-full text-left px-3 py-2 hover:bg-gray-100 rounded text-sm"
                        >
                          {course.name} ({course.code})
                        </button>
                      ))}
                    </motion.div>
                  )}
                </div>

                {/* Anonymous Toggle */}
                <button
                  type="button"
                  onClick={() => setIsAnonymous(!isAnonymous)}
                  className={`text-gray-500 hover:text-gray-700 transition-colors ${isAnonymous ? 'text-orange-500' : ''}`}
                  title="Post anonymously"
                >
                  <Smile size={20} />
                </button>
              </div>

              {/* Post Button */}
              <Button
                type="submit"
                disabled={!content.trim() || submitting}
                className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-2 rounded-full font-semibold disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                {submitting ? 'Posting...' : 'Post'}
              </Button>
            </div>
          </div>
        </div>
      </form>
    </motion.div>
  );
};

export default PostComposer;

