const PageWrapper = ({ children, title, className = '' }) => {
  return (
    <div className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 ${className}`}>
      {title && (
        <h1 className="text-3xl font-bold text-gray-900 mb-6">{title}</h1>
      )}
      {children}
    </div>
  );
};

export default PageWrapper;

