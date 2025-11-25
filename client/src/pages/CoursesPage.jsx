import { useState, useEffect } from 'react';
import axiosInstance from '../api/axiosInstance';
import { FaBook, FaExclamationTriangle, FaCheckCircle } from 'react-icons/fa';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import ToggleSwitch from '../components/ui/ToggleSwitch';
import PageWrapper from '../components/ui/PageWrapper';
import CourseResources from '../components/CourseResources';

const CoursesPage = () => {
  const [courses, setCourses] = useState([]);
  const [userCourses, setUserCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState({});

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      // Fetch all courses
      const coursesRes = await axiosInstance.get('/courses');
      const courseList = Array.isArray(coursesRes.data)
        ? coursesRes.data
        : coursesRes.data?.courses || [];
      setCourses(courseList);
    } catch (error) {
      console.error('Error loading courses:', error);
      // Only show alert for actual API errors (not 401/403 which are handled by interceptor)
      if (error.response?.status >= 500) {
        alert('Failed to load courses. Please try again later.');
      }
      setCourses([]);
    }

    try {
      // Fetch user's enrolled courses
      const userCoursesRes = await axiosInstance.get('/courses/user');
      const userCourseList = Array.isArray(userCoursesRes.data)
        ? userCoursesRes.data
        : userCoursesRes.data?.userCourses || [];
      setUserCourses(userCourseList);
    } catch (error) {
      console.error('Error loading user courses:', error);
      // Don't show alert for user courses - it's okay if user hasn't enrolled yet
      setUserCourses([]);
    } finally {
      setLoading(false);
    }
  };

  const toggleUserCourse = async (courseId, isStruggling) => {
    setUpdating({ ...updating, [courseId]: true });
    try {
      await axiosInstance.post('/courses/user', {
        courseId,
        isStruggling,
      });
      // Reload data to get updated state
      await loadData();
    } catch (error) {
      console.error('Error updating course:', error);
      const errorMessage = error.response?.data?.message || error.response?.data?.error || 'Failed to update course';
      // Only show alert for actual errors (not network issues handled by interceptor)
      if (error.response) {
        alert(errorMessage);
      }
    } finally {
      setUpdating({ ...updating, [courseId]: false });
    }
  };

  const getCourseStatus = (courseId) => {
    const userCourse = userCourses.find((uc) => {
      // Handle both populated and non-populated course references
      const courseIdToMatch = uc.course?._id || uc.course;
      return courseIdToMatch === courseId || courseIdToMatch?.toString() === courseId?.toString();
    });
    return userCourse
      ? { enrolled: true, struggling: userCourse.isStruggling }
      : { enrolled: false, struggling: false };
  };

  const strugglingCourses = userCourses.filter((uc) => uc.isStruggling);

  if (loading) {
    return (
      <PageWrapper title="Courses">
        <div className="text-center py-12 text-gray-500">Loading courses...</div>
      </PageWrapper>
    );
  }

  return (
    <PageWrapper title="Courses">
      <div className="space-y-6">
        {/* Struggling Courses Section */}
        {strugglingCourses.length > 0 && (
          <div>
            <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <FaExclamationTriangle className="text-orange-500" />
              Courses You're Struggling With
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
              {strugglingCourses.map((uc) => {
                const course = uc.course?._id ? uc.course : uc.course;
                return (
                  <Card key={uc._id} className="border-l-4 border-orange-500 bg-orange-50">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold text-gray-800 mb-1">
                          {course?.name || 'Unknown Course'}
                        </h3>
                        <p className="text-sm text-gray-600 font-mono">{course?.code || ''}</p>
                      </div>
                      <span className="px-2 py-1 bg-orange-500 text-white text-xs font-semibold rounded-full">
                        Struggling
                      </span>
                    </div>
                    {course?.description && (
                      <p className="text-sm text-gray-600 mb-4">{course.description}</p>
                    )}
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => toggleUserCourse(course?._id || course, false)}
                      disabled={updating[course?._id || course]}
                      className="w-full"
                    >
                      {updating[course?._id || course] ? 'Updating...' : "I'm doing better"}
                    </Button>
                    <CourseResources courseId={course?._id || course} />
                  </Card>
                );
              })}
            </div>
          </div>
        )}

        {/* All Courses Section */}
        <div>
          <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <FaBook className="text-blue-500" />
            All Courses
          </h2>
          {courses.length === 0 ? (
            <Card>
              <div className="text-center py-12 text-gray-500">
                <FaBook className="text-6xl mx-auto mb-4 text-gray-300" />
                <p>No courses available</p>
              </div>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {courses.map((course) => {
                const status = getCourseStatus(course._id);
                return (
                  <Card key={course._id} className="hover:shadow-xl transition-shadow">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold text-gray-800 mb-1">
                          {course.name}
                        </h3>
                        <p className="text-sm text-gray-600 font-mono mb-2">{course.code}</p>
                      </div>
                      {status.enrolled && (
                        <span className="px-2 py-1 bg-green-500 text-white text-xs font-semibold rounded-full flex items-center gap-1">
                          <FaCheckCircle /> Enrolled
                        </span>
                      )}
                    </div>
                    {course.description && (
                      <p className="text-sm text-gray-600 mb-4">{course.description}</p>
                    )}
                    <div className="space-y-3">
                      {!status.enrolled ? (
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => toggleUserCourse(course._id, false)}
                          disabled={updating[course._id]}
                          className="w-full"
                        >
                          {updating[course._id] ? 'Enrolling...' : 'Enroll'}
                        </Button>
                      ) : (
                        <ToggleSwitch
                          label="I'm struggling with this course"
                          checked={status.struggling}
                          onChange={(e) => toggleUserCourse(course._id, e.target.checked)}
                        />
                      )}
                    </div>
                    <CourseResources courseId={course._id} />
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </PageWrapper>
  );
};

export default CoursesPage;
