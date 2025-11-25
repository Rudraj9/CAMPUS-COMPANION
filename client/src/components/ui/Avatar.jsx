const Avatar = ({ 
  name, 
  size = 'md', 
  className = '',
  showName = false 
}) => {
  const initial = name?.charAt(0).toUpperCase() || 'U';
  
  const sizes = {
    sm: 'w-8 h-8 text-sm',
    md: 'w-10 h-10 text-base',
    lg: 'w-16 h-16 text-2xl',
    xl: 'w-24 h-24 text-3xl',
  };
  
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <div
        className={`${sizes[size]} rounded-full bg-gradient-to-br from-blue-500 to-purple-600 text-white flex items-center justify-center font-semibold shadow-md`}
      >
        {initial}
      </div>
      {showName && name && (
        <span className="font-medium text-gray-700">{name}</span>
      )}
    </div>
  );
};

export default Avatar;

