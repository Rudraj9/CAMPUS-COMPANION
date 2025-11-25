import { FaPlay, FaFilePdf, FaLink, FaTools, FaPhone, FaUsers, FaExternalLinkAlt } from 'react-icons/fa';

const ResourceCard = ({ resource }) => {
  const getTypeIcon = (type) => {
    const icons = {
      video: FaPlay,
      article: FaLink,
      pdf: FaFilePdf,
      tool: FaTools,
      contact: FaPhone,
      community: FaUsers,
    };
    return icons[type] || FaLink;
  };

  const getTypeLabel = (type) => {
    const labels = {
      video: 'Video',
      article: 'Article',
      pdf: 'PDF',
      tool: 'Tool',
      contact: 'Contact',
      community: 'Community',
    };
    return labels[type] || 'Resource';
  };

  const getTypeColor = (type) => {
    const colors = {
      video: 'bg-red-100 text-red-700 border-red-200',
      article: 'bg-blue-100 text-blue-700 border-blue-200',
      pdf: 'bg-orange-100 text-orange-700 border-orange-200',
      tool: 'bg-purple-100 text-purple-700 border-purple-200',
      contact: 'bg-green-100 text-green-700 border-green-200',
      community: 'bg-indigo-100 text-indigo-700 border-indigo-200',
    };
    return colors[type] || 'bg-gray-100 text-gray-700 border-gray-200';
  };

  const getCategoryLabel = (category) => {
    const labels = {
      mental_health: 'Mental Health',
      academics: 'Academics',
      career: 'Career',
      campus_life: 'Campus Life',
      emergency: 'Emergency',
    };
    return labels[category] || category;
  };

  const getCategoryColor = (category) => {
    const colors = {
      mental_health: 'bg-pink-50 text-pink-700 border-pink-200',
      academics: 'bg-blue-50 text-blue-700 border-blue-200',
      career: 'bg-green-50 text-green-700 border-green-200',
      campus_life: 'bg-purple-50 text-purple-700 border-purple-200',
      emergency: 'bg-red-50 text-red-700 border-red-200',
    };
    return colors[category] || 'bg-gray-50 text-gray-700 border-gray-200';
  };

  const isNew = () => {
    if (!resource.createdAt) return false;
    const created = new Date(resource.createdAt);
    const now = new Date();
    const daysDiff = (now - created) / (1000 * 60 * 60 * 24);
    return daysDiff <= 7;
  };

  const TypeIcon = getTypeIcon(resource.type);
  const typeColor = getTypeColor(resource.type);
  const categoryColor = getCategoryColor(resource.category);

  const handleOpen = () => {
    window.open(resource.url, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="bg-white rounded-xl shadow-md hover:shadow-xl transition-all duration-300 hover:scale-[1.02] border border-gray-100 overflow-hidden flex flex-col">
      {/* Header with badges */}
      <div className="p-4 pb-3">
        <div className="flex items-start justify-between mb-2">
          <h3 className="text-lg font-semibold text-gray-900 line-clamp-2 flex-1 pr-2">
            {resource.title}
          </h3>
          {isNew() && (
            <span className="bg-green-500 text-white text-xs font-bold px-2 py-1 rounded-full whitespace-nowrap">
              New
            </span>
          )}
        </div>

        {/* Type and Category badges */}
        <div className="flex flex-wrap gap-2 mb-3">
          <span className={`px-2.5 py-1 rounded-full text-xs font-medium border ${typeColor} flex items-center gap-1`}>
            <TypeIcon className="text-xs" />
            {getTypeLabel(resource.type)}
          </span>
          <span className={`px-2.5 py-1 rounded-full text-xs font-medium border ${categoryColor}`}>
            {getCategoryLabel(resource.category)}
          </span>
        </div>

        {/* Description */}
        {resource.description && (
          <p className="text-sm text-gray-600 line-clamp-2 mb-3">
            {resource.description}
          </p>
        )}

        {/* Course info */}
        {resource.course && (
          <div className="text-xs text-gray-500 mb-2">
            📚 {resource.course.name} ({resource.course.code})
          </div>
        )}

        {/* Tags */}
        {resource.tags && resource.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-3">
            {resource.tags.slice(0, 4).map((tag, idx) => (
              <span
                key={idx}
                className="px-2 py-0.5 bg-gray-100 text-gray-600 text-xs rounded-md"
              >
                #{tag}
              </span>
            ))}
            {resource.tags.length > 4 && (
              <span className="px-2 py-0.5 text-gray-500 text-xs">
                +{resource.tags.length - 4}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Footer with CTA */}
      <div className="mt-auto p-4 pt-0 border-t border-gray-100">
        <button
          onClick={handleOpen}
          className="w-full bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-medium py-2.5 px-4 rounded-lg transition-all duration-200 flex items-center justify-center gap-2 shadow-sm hover:shadow-md"
        >
          <span>Open</span>
          <FaExternalLinkAlt className="text-xs" />
        </button>
      </div>
    </div>
  );
};

export default ResourceCard;

