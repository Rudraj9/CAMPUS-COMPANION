import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import axiosInstance from '../api/axiosInstance';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Select from '../components/ui/Select';
import PageWrapper from '../components/ui/PageWrapper';
import { 
  Mail, 
  GraduationCap, 
  Building2, 
  Calendar, 
  Hash, 
  LogOut,
  Save,
  Loader2
} from 'lucide-react';

const ProfilePage = () => {
  const { currentUser: authUser, logout } = useAuth();
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    registrationNumber: '',
    program: '',
    year: '',
    branch: '',
    department: '',
  });

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      const response = await axiosInstance.get('/profile/me');
      const userData = response.data;
      setUser(userData);
      setFormData({
        name: userData.name || '',
        registrationNumber: userData.registrationNumber || '',
        program: userData.program || '',
        year: userData.year || '',
        branch: userData.branch || '',
        department: userData.department || '',
      });
    } catch (error) {
      console.error('Error loading profile:', error);
      alert('Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      const response = await axiosInstance.put('/profile/me', {
        name: formData.name,
        registrationNumber: formData.registrationNumber,
        program: formData.program,
        year: formData.year ? parseInt(formData.year) : undefined,
        branch: formData.branch,
        department: formData.department,
      });

      setUser(response.data);
      alert('Profile updated successfully!');
    } catch (error) {
      console.error('Error updating profile:', error);
      alert(error.response?.data?.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };


  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (loading) {
    return (
      <PageWrapper title="Profile">
        <div className="flex justify-center items-center min-h-[400px]">
          <Loader2 className="animate-spin text-blue-500" size={32} />
        </div>
      </PageWrapper>
    );
  }

  return (
    <PageWrapper title="Profile">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Profile Header Card */}
        <Card className="p-6">
          <div className="text-center mb-6 pb-6 border-b border-gray-200">
            <div className="w-24 h-24 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 text-white flex items-center justify-center font-semibold text-3xl mx-auto mb-4 shadow-lg">
              {user?.name?.charAt(0).toUpperCase() || 'U'}
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mt-4">
              {user?.name || 'User'}
            </h2>
            <p className="text-gray-500">{user?.email}</p>
          </div>

          {/* Quick Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
              <Mail className="text-blue-500" size={20} />
              <div>
                <p className="text-xs text-gray-500 uppercase">Email</p>
                <p className="text-sm font-medium text-gray-900">{user?.email}</p>
              </div>
            </div>
            {user?.year && (
              <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                <Calendar className="text-purple-500" size={20} />
                <div>
                  <p className="text-xs text-gray-500 uppercase">Year</p>
                  <p className="text-sm font-medium text-gray-900">Year {user.year}</p>
                </div>
              </div>
            )}
            {user?.branch && (
              <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                <Building2 className="text-green-500" size={20} />
                <div>
                  <p className="text-xs text-gray-500 uppercase">Branch</p>
                  <p className="text-sm font-medium text-gray-900">{user.branch}</p>
                </div>
              </div>
            )}
            {user?.registrationNumber && (
              <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                <Hash className="text-orange-500" size={20} />
                <div>
                  <p className="text-xs text-gray-500 uppercase">Registration Number</p>
                  <p className="text-sm font-medium text-gray-900">{user.registrationNumber}</p>
                </div>
              </div>
            )}
          </div>
        </Card>

        {/* Profile Details Form */}
        <Card className="p-6">
          <div className="flex items-center gap-2 mb-6">
            <GraduationCap className="text-blue-500" size={24} />
            <h3 className="text-xl font-semibold text-gray-900">Profile Details</h3>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Name"
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Enter your name"
                required
              />

              <Input
                label="Registration Number"
                type="text"
                name="registrationNumber"
                value={formData.registrationNumber}
                onChange={handleChange}
                placeholder="Enter registration number"
              />

              <Input
                label="Program"
                type="text"
                name="program"
                value={formData.program}
                onChange={handleChange}
                placeholder="e.g., B.Tech, B.Sc"
              />

              <Select
                label="Year"
                name="year"
                value={formData.year}
                onChange={handleChange}
              >
                <option value="">Select year</option>
                <option value="1">Year 1</option>
                <option value="2">Year 2</option>
                <option value="3">Year 3</option>
                <option value="4">Year 4</option>
              </Select>

              <Input
                label="Branch"
                type="text"
                name="branch"
                value={formData.branch}
                onChange={handleChange}
                placeholder="e.g., Computer Science"
              />

              <Input
                label="Department"
                type="text"
                name="department"
                value={formData.department}
                onChange={handleChange}
                placeholder="e.g., Computer Science"
              />
            </div>

            <div className="flex justify-end pt-4">
              <Button
                type="submit"
                disabled={saving}
                className="flex items-center gap-2"
              >
                {saving ? (
                  <>
                    <Loader2 className="animate-spin" size={18} />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save size={18} />
                    Save Changes
                  </>
                )}
              </Button>
            </div>
          </form>
        </Card>


        {/* Logout Button */}
        <div className="flex justify-center">
          <Button
            variant="danger"
            onClick={handleLogout}
            className="flex items-center gap-2"
          >
            <LogOut size={18} />
            Logout
          </Button>
        </div>
      </div>
    </PageWrapper>
  );
};

export default ProfilePage;
