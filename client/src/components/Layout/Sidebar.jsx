import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { 
  FaSmile, 
  FaBook, 
  FaUsers, 
  FaFolderOpen, 
  FaLifeRing,
  FaUser,
  FaCog,
  FaSignOutAlt
} from 'react-icons/fa';
import Avatar from '../ui/Avatar';
import Button from '../ui/Button';

const Sidebar = () => {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { path: '/mood', label: 'Mood', icon: FaSmile },
    { path: '/courses', label: 'Courses', icon: FaBook },
    { path: '/community', label: 'Community', icon: FaUsers },
    { path: '/resources', label: 'Resources', icon: FaFolderOpen },
    { path: '/support', label: 'Support', icon: FaLifeRing },
  ];

  return (
    <div className="fixed left-0 top-0 w-64 h-screen bg-gradient-to-b from-sidebar-darker to-sidebar-dark text-white flex flex-col shadow-2xl z-50">
      {/* Header */}
      <div className="p-6 border-b border-gray-700">
        <h2 className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
          Campus Companion
        </h2>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 py-6 overflow-y-auto custom-scrollbar">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 mb-2 rounded-lg transition-all duration-200 ${
                  isActive
                    ? 'bg-sidebar-hover text-white shadow-lg scale-105'
                    : 'text-gray-300 hover:bg-sidebar-hover hover:text-white hover:scale-105'
                }`
              }
            >
              <Icon className="text-xl" />
              <span className="font-medium">{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* User Profile Section */}
      <div className="p-4 border-t border-gray-700">
        <div className="mb-3 px-2">
          <Avatar name={currentUser?.name} size="md" showName />
          {currentUser?.email && (
            <p className="text-xs text-gray-400 mt-1 ml-12 truncate">
              {currentUser.email}
            </p>
          )}
        </div>
        <div className="flex flex-col gap-2">
          <NavLink
            to="/profile"
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-2 rounded-lg transition-all duration-200 ${
                isActive
                  ? 'bg-sidebar-hover text-white'
                  : 'text-gray-300 hover:bg-sidebar-hover hover:text-white'
              }`
            }
          >
            <FaUser className="text-sm" />
            <span className="text-sm font-medium">Profile</span>
          </NavLink>
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-4 py-2 rounded-lg text-gray-300 hover:bg-red-600 hover:text-white transition-all duration-200"
          >
            <FaSignOutAlt className="text-sm" />
            <span className="text-sm font-medium">Logout</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
