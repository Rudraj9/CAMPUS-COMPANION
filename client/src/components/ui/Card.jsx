const Card = ({ children, className = '', padding = 'p-6', ...props }) => {
  return (
    <div
      className={`bg-white rounded-xl shadow-md hover:shadow-lg transition-shadow duration-200 ${padding} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};

export default Card;

