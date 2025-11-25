import { useState, useEffect } from 'react';
import axiosInstance from '../api/axiosInstance';
import { FaPlay, FaExternalLinkAlt, FaFilePdf } from 'react-icons/fa';

const CourseResources = ({ courseId }) => {
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!courseId) {
      setLoading(false);
      return;
    }

    const fetchResources = async () => {
      try {
        setLoading(true);
        const response = await axiosInstance.get(`/resources?courseId=${courseId}`);
        const resourceList = Array.isArray(response.data)
          ? response.data
          : response.data?.resources || [];
        setResources(resourceList.slice(0, 3)); // Show up to 3 resources
        setError(null);
      } catch (err) {
        console.error('Error fetching resources:', err);
        setError('Failed to load resources');
        setResources([]);
      } finally {
        setLoading(false);
      }
    };

    fetchResources();
  }, [courseId]);

  const getIcon = (type) => {
    switch (type) {
      case 'youtube':
        return <FaPlay className="text-red-500" />;
      case 'link':
        return <FaExternalLinkAlt className="text-blue-500" />;
      case 'pdf':
        return <FaFilePdf className="text-red-600" />;
      default:
        return <FaExternalLinkAlt className="text-gray-500" />;
    }
  };

  if (loading) {
    return (
      <div className="mt-3 text-xs text-gray-400">Loading resources...</div>
    );
  }

  if (error || !resources || resources.length === 0) {
    return null; // Don't show anything if no resources
  }

  return (
    <div className="mt-4 pt-4 border-t border-gray-200">
      <h4 className="text-xs font-semibold text-gray-600 mb-2">Helpful Resources</h4>
      <div className="space-y-2">
        {resources.map((resource) => (
          <a
            key={resource._id}
            href={resource.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-start gap-2 p-2 rounded-lg hover:bg-gray-50 transition-colors group"
          >
            <div className="mt-0.5 flex-shrink-0">
              {getIcon(resource.type)}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-medium text-blue-600 group-hover:text-blue-800 truncate">
                {resource.title}
              </div>
              {resource.description && (
                <div className="text-xs text-gray-500 mt-0.5 line-clamp-1">
                  {resource.description}
                </div>
              )}
            </div>
          </a>
        ))}
      </div>
    </div>
  );
};

export default CourseResources;

