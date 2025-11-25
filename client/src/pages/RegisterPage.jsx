import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axiosInstance from '../api/axiosInstance';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import { FaGraduationCap } from 'react-icons/fa';

const RegisterPage = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    year: '',
    branch: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await axiosInstance.post('/auth/register', {
        name: formData.name,
        email: formData.email,
        password: formData.password,
        year: formData.year || null,
        branch: formData.branch || null,
      });

      // If response is 201, registration was successful
      if (response.status === 201) {
        const { token, user } = response.data;
        login(token, user);
        navigate('/mood');
      }
    } catch (error) {
      console.error('Registration error:', error);
      
      // Handle different error statuses
      if (error.response?.status === 409) {
        setError(error.response?.data?.message || 'Email already registered');
      } else if (error.response?.status === 400) {
        setError(error.response?.data?.message || 'Invalid input. Please check your details.');
      } else if (error.response?.status === 500) {
        setError(error.response?.data?.message || 'Server error. Please try again later.');
      } else if (error.response?.data?.message) {
        setError(error.response.data.message);
      } else {
        setError('Registration failed. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full mb-4">
            <FaGraduationCap className="text-white text-3xl" />
          </div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-2">
            Campus Companion
          </h1>
          <h2 className="text-xl text-gray-600">Create your account</h2>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            type="text"
            name="name"
            label="Name *"
            value={formData.name}
            onChange={handleChange}
            required
            placeholder="Enter your name"
          />
          <Input
            type="email"
            name="email"
            label="Email *"
            value={formData.email}
            onChange={handleChange}
            required
            placeholder="Enter your email"
          />
          <Input
            type="password"
            name="password"
            label="Password *"
            value={formData.password}
            onChange={handleChange}
            required
            placeholder="Enter your password (min 6 characters)"
            minLength="6"
          />
          <div className="grid grid-cols-2 gap-4">
            <Input
              type="number"
              name="year"
              label="Year"
              value={formData.year}
              onChange={handleChange}
              placeholder="e.g., 2024"
              min="1"
              max="5"
            />
            <Input
              type="text"
              name="branch"
              label="Branch"
              value={formData.branch}
              onChange={handleChange}
              placeholder="e.g., CSE, ECE"
            />
          </div>
          <Button type="submit" disabled={loading} className="w-full" size="lg">
            {loading ? 'Registering...' : 'Register'}
          </Button>
        </form>

        <p className="text-center mt-6 text-gray-600">
          Already have an account?{' '}
          <Link to="/login" className="text-blue-600 hover:text-blue-800 font-medium">
            Login here
          </Link>
        </p>
      </Card>
    </div>
  );
};

export default RegisterPage;
