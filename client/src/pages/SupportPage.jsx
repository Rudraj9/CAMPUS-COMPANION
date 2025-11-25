import { useState, useEffect, useRef } from 'react';
import axiosInstance from '../api/axiosInstance';
import PageWrapper from '../components/ui/PageWrapper';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Select from '../components/ui/Select';
import Textarea from '../components/ui/Textarea';
import ResourceCard from '../components/resources/ResourceCard';
import {
  FaHeart,
  FaBook,
  FaUsers,
  FaBriefcase,
  FaExclamationTriangle,
  FaSpinner,
  FaPhone,
  FaShieldAlt,
  FaHospital,
  FaUserShield,
} from 'react-icons/fa';

const SupportPage = () => {
  const [selectedHelpType, setSelectedHelpType] = useState(null);
  const [formData, setFormData] = useState({
    category: '',
    courseId: '',
    urgency: 'low',
    message: '',
    isAnonymous: false,
  });
  const [userCourses, setUserCourses] = useState([]);
  const [suggestions, setSuggestions] = useState(null);
  const [myRequests, setMyRequests] = useState([]);
  const [loadingSuggestions, setLoadingSuggestions] = useState(true);
  const [loadingRequests, setLoadingRequests] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const formRef = useRef(null);

  const quickHelpActions = [
    {
      id: 'stress',
      label: "I'm feeling stressed or low",
      icon: FaHeart,
      category: 'mental_health',
      urgency: 'medium',
      color: 'from-pink-500 to-rose-600',
    },
    {
      id: 'stuck',
      label: "I'm stuck in a course",
      icon: FaBook,
      category: 'academics',
      urgency: 'medium',
      color: 'from-blue-500 to-indigo-600',
    },
    {
      id: 'lonely',
      label: 'I feel alone / disconnected',
      icon: FaUsers,
      category: 'social',
      urgency: 'medium',
      color: 'from-purple-500 to-violet-600',
    },
    {
      id: 'career',
      label: 'I need career guidance',
      icon: FaBriefcase,
      category: 'career',
      urgency: 'low',
      color: 'from-green-500 to-emerald-600',
    },
    {
      id: 'urgent',
      label: "It's kind of urgent",
      icon: FaExclamationTriangle,
      category: 'other',
      urgency: 'high',
      color: 'from-red-500 to-orange-600',
    },
  ];

  useEffect(() => {
    loadSuggestions();
    loadMyRequests();
    loadUserCourses();
  }, []);

  const loadUserCourses = async () => {
    try {
      const response = await axiosInstance.get('/courses/user');
      const courses = Array.isArray(response.data)
        ? response.data
        : response.data?.userCourses || [];
      setUserCourses(courses);
    } catch (error) {
      console.error('Error loading user courses:', error);
    }
  };

  const loadSuggestions = async () => {
    try {
      setLoadingSuggestions(true);
      const response = await axiosInstance.get('/support/suggestions');
      setSuggestions(response.data);
    } catch (error) {
      console.error('Error loading suggestions:', error);
      setSuggestions(null);
    } finally {
      setLoadingSuggestions(false);
    }
  };

  const loadMyRequests = async () => {
    try {
      setLoadingRequests(true);
      const response = await axiosInstance.get('/support/my-requests');
      setMyRequests(response.data.requests || []);
    } catch (error) {
      console.error('Error loading my requests:', error);
    } finally {
      setLoadingRequests(false);
    }
  };

  const handleQuickAction = (action) => {
    setSelectedHelpType(action.id);
    setFormData({
      ...formData,
      category: action.category,
      urgency: action.urgency,
    });
    setError('');

    // Scroll to form
    setTimeout(() => {
      formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value,
    });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.category || !formData.message.trim()) {
      setError('Please fill in all required fields');
      return;
    }

    setSubmitting(true);
    try {
      await axiosInstance.post('/support/request', {
        category: formData.category,
        courseId: formData.courseId || null,
        urgency: formData.urgency,
        message: formData.message.trim(),
        isAnonymous: formData.isAnonymous,
      });

      alert('Your request has been submitted. Someone will get back to you soon.');
      
      // Reset form
      setFormData({
        category: '',
        courseId: '',
        urgency: 'low',
        message: '',
        isAnonymous: false,
      });
      setSelectedHelpType(null);
      
      // Reload requests
      loadMyRequests();
    } catch (error) {
      console.error('Error submitting request:', error);
      setError(error.response?.data?.message || 'Failed to submit request. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const getCategoryLabel = (category) => {
    const labels = {
      mental_health: 'Mental Health',
      academics: 'Academics',
      career: 'Career',
      social: 'Social',
      other: 'Other',
    };
    return labels[category] || category;
  };

  const getUrgencyLabel = (urgency) => {
    const labels = {
      low: 'Low',
      medium: 'Medium',
      high: 'High',
    };
    return labels[urgency] || urgency;
  };

  const getStatusColor = (status) => {
    const colors = {
      open: 'bg-blue-100 text-blue-700',
      in_progress: 'bg-yellow-100 text-yellow-700',
      resolved: 'bg-green-100 text-green-700',
    };
    return colors[status] || 'bg-gray-100 text-gray-700';
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const emergencyContacts = [
    {
      title: 'Campus Security',
      number: '+91 123456789',
      icon: FaShieldAlt,
      color: 'text-blue-600',
    },
    {
      title: 'Anti-Ragging Helpline',
      number: '1800-180-5522',
      icon: FaPhone,
      color: 'text-red-600',
    },
    {
      title: 'Nearest 24x7 Hospital',
      number: 'Emergency Services',
      icon: FaHospital,
      color: 'text-green-600',
    },
    {
      title: 'Women Helpline',
      number: '1091',
      icon: FaUserShield,
      color: 'text-pink-600',
    },
    {
      title: 'Mental Health Helpline',
      number: '1800-599-0019',
      icon: FaHeart,
      color: 'text-purple-600',
    },
  ];

  return (
    <PageWrapper>
      <div className="space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Support</h1>
          <p className="text-gray-600 text-lg">
            Tell us what you need help with and we'll guide you.
          </p>
        </div>

        {/* Quick Help Actions */}
        <Card>
          <h2 className="text-xl font-semibold text-gray-800 mb-4">
            Quick Help Actions
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {quickHelpActions.map((action) => {
              const Icon = action.icon;
              const isSelected = selectedHelpType === action.id;
              return (
                <button
                  key={action.id}
                  onClick={() => handleQuickAction(action)}
                  className={`p-4 rounded-xl border-2 transition-all duration-200 transform hover:scale-105 ${
                    isSelected
                      ? `border-blue-500 bg-gradient-to-br ${action.color} text-white shadow-lg`
                      : 'border-gray-200 bg-gray-50 hover:border-gray-300 text-gray-700'
                  }`}
                >
                  <Icon className="text-3xl mb-2" />
                  <div className="font-medium text-sm">{action.label}</div>
                </button>
              );
            })}
          </div>
        </Card>

        {/* Smart Suggestions */}
        {loadingSuggestions ? (
          <Card>
            <div className="flex items-center justify-center py-8">
              <FaSpinner className="animate-spin text-2xl text-blue-500" />
              <span className="ml-3 text-gray-600">Loading suggestions...</span>
            </div>
          </Card>
        ) : suggestions && (suggestions.strugglingCourses?.length > 0 || suggestions.suggestedResources?.length > 0) ? (
          <Card>
            <h2 className="text-xl font-semibold text-gray-800 mb-4">
              Based on your recent activity
            </h2>
            {suggestions.message && (
              <p className="text-gray-600 mb-4">{suggestions.message}</p>
            )}

            {suggestions.strugglingCourses?.length > 0 && (
              <div className="mb-6">
                <h3 className="text-sm font-medium text-gray-700 mb-2">
                  Courses you're struggling with:
                </h3>
                <div className="flex flex-wrap gap-2">
                  {suggestions.strugglingCourses.map((uc, idx) => (
                    <span
                      key={idx}
                      className="px-3 py-1 bg-orange-100 text-orange-700 rounded-full text-sm font-medium"
                    >
                      {uc.course?.name || uc.course?.code || 'Unknown'}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {suggestions.suggestedResources?.length > 0 && (
              <div>
                <h3 className="text-sm font-medium text-gray-700 mb-3">
                  You might find these helpful:
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {suggestions.suggestedResources.map((resource) => (
                    <ResourceCard key={resource._id} resource={resource} />
                  ))}
                </div>
              </div>
            )}
          </Card>
        ) : null}

        {/* Support Request Form */}
        <Card>
          <div ref={formRef}>
            <h2 className="text-xl font-semibold text-gray-800 mb-4">
              Submit a Support Request
            </h2>
            <form onSubmit={handleSubmit}>
              <Select
                label="Category *"
                name="category"
                value={formData.category}
                onChange={handleChange}
                required
              >
                <option value="">Select a category</option>
                <option value="mental_health">Mental Health</option>
                <option value="academics">Academics</option>
                <option value="career">Career</option>
                <option value="social">Social</option>
                <option value="other">Other</option>
              </Select>

              <Select
                label="Course (Optional)"
                name="courseId"
                value={formData.courseId}
                onChange={handleChange}
              >
                <option value="">No specific course</option>
                {userCourses.map((uc) => {
                  const course = uc.course?._id ? uc.course : uc.course;
                  return (
                    <option key={uc._id} value={course?._id || course}>
                      {course?.name} ({course?.code})
                    </option>
                  );
                })}
              </Select>

              <Select
                label="Urgency *"
                name="urgency"
                value={formData.urgency}
                onChange={handleChange}
                required
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </Select>

              <Textarea
                label="Message *"
                name="message"
                value={formData.message}
                onChange={handleChange}
                placeholder="Tell us what you need help with..."
                rows="6"
                required
              />

              <div className="mb-4">
                <label className="flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    name="isAnonymous"
                    checked={formData.isAnonymous}
                    onChange={handleChange}
                    className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  />
                  <span className="ml-2 text-sm text-gray-700">
                    Share my name with mentors (uncheck to remain anonymous)
                  </span>
                </label>
              </div>

              {error && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
                  {error}
                </div>
              )}

              <Button
                type="submit"
                variant="primary"
                disabled={submitting}
                className="w-full"
              >
                {submitting ? (
                  <>
                    <FaSpinner className="animate-spin inline mr-2" />
                    Submitting...
                  </>
                ) : (
                  'Submit Request'
                )}
              </Button>
            </form>
          </div>
        </Card>

        {/* My Requests */}
        <Card>
          <h2 className="text-xl font-semibold text-gray-800 mb-4">
            My Support Requests
          </h2>
          {loadingRequests ? (
            <div className="flex items-center justify-center py-8">
              <FaSpinner className="animate-spin text-2xl text-blue-500" />
              <span className="ml-3 text-gray-600">Loading requests...</span>
            </div>
          ) : myRequests.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <p>You haven't submitted any support requests yet.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {myRequests.map((request) => (
                <div
                  key={request._id}
                  className="p-4 border border-gray-200 rounded-lg hover:shadow-md transition-shadow"
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-semibold text-gray-800">
                          {getCategoryLabel(request.category)}
                        </span>
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(
                            request.status
                          )}`}
                        >
                          {request.status.replace('_', ' ').toUpperCase()}
                        </span>
                        <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded-full text-xs font-medium">
                          {getUrgencyLabel(request.urgency)} Priority
                        </span>
                      </div>
                      {request.course && (
                        <p className="text-sm text-gray-600 mb-1">
                          Course: {request.course.name} ({request.course.code})
                        </p>
                      )}
                      <p className="text-sm text-gray-700 line-clamp-2">
                        {request.message}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-100">
                    <span className="text-xs text-gray-500">
                      {formatDate(request.createdAt)}
                    </span>
                    {request.isAnonymous && (
                      <span className="text-xs text-gray-500 italic">
                        Anonymous
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Emergency Contacts */}
        <Card className="bg-red-50 border-red-200">
          <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <FaExclamationTriangle className="text-red-600" />
            Emergency Contacts
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
            {emergencyContacts.map((contact, idx) => {
              const Icon = contact.icon;
              return (
                <div
                  key={idx}
                  className="p-4 bg-white rounded-lg border border-gray-200"
                >
                  <div className="flex items-center gap-3 mb-2">
                    <Icon className={`text-xl ${contact.color}`} />
                    <h3 className="font-semibold text-gray-800 text-sm">
                      {contact.title}
                    </h3>
                  </div>
                  <a
                    href={contact.number.startsWith('+') || contact.number.startsWith('1') ? `tel:${contact.number}` : `tel:${contact.number}`}
                    className="text-blue-600 hover:text-blue-800 font-medium text-sm"
                  >
                    {contact.number}
                  </a>
                </div>
              );
            })}
          </div>
          <div className="mt-4 p-3 bg-white rounded-lg border border-gray-200">
            <p className="text-sm text-gray-700 italic">
              <strong>Disclaimer:</strong> This app cannot replace emergency
              services. If you feel unsafe or in danger, please contact these
              numbers directly.
            </p>
          </div>
        </Card>
      </div>
    </PageWrapper>
  );
};

export default SupportPage;
