import React, { useContext, useEffect, useState } from "react";
import { AppContext } from "../../context/AppContex";

const MyCourses = () => {
  const { authFetch, formatPrice, navigate, fetchAllCourses, showToast, user } = useContext(AppContext);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const res = await authFetch("/api/educator/courses");
        const data = await res.json();
        if (data.success) setCourses(data.courses);
      } catch (err) {
        console.error("MyCourses load error:", err.message);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [authFetch, user?.uid]);

  const togglePublish = async (courseId, current) => {
    try {
      const res = await authFetch(`/api/courses/${courseId}`, {
        method: "PUT",
        body: JSON.stringify({ isPublished: !current }),
      });
      const data = await res.json();
      if (data.success) {
        setCourses((prev) =>
          prev.map((c) => (c._id === courseId ? { ...c, isPublished: !current } : c))
        );
        fetchAllCourses();
        showToast(!current ? "Course published." : "Course unpublished.", "success");
      } else if (data.code !== "DEMO_READ_ONLY") {
        showToast(data.message || "Failed to update course status.", "error");
      }
    } catch (err) {
      console.error("Toggle publish error:", err.message);
      showToast("Network error while updating course.", "error");
    }
  };

  const handleDelete = async (courseId, courseTitle) => {
    if (!window.confirm(`Delete "${courseTitle}"? This cannot be undone.`)) return;
    try {
      const res = await authFetch(`/api/courses/${courseId}`, { method: "DELETE" });
      const data = await res.json();
      if (data.success) {
        setCourses((prev) => prev.filter((c) => c._id !== courseId));
        fetchAllCourses();
        showToast("Course deleted.", "success");
      } else if (data.code !== "DEMO_READ_ONLY") {
        showToast(data.message || "Failed to delete course.", "error");
      }
    } catch (err) {
      console.error("Delete course error:", err.message);
      showToast("Network error while deleting course.", "error");
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-gray-800">My Courses</h2>
        <button
          onClick={() => navigate("/educator/add-course")}
          className="bg-blue-600 hover:bg-blue-700 text-white text-sm px-4 py-2 rounded-lg"
        >
          + Add Course
        </button>
      </div>

      {courses.length === 0 ? (
        <div className="text-center text-gray-400 py-20">
          <p className="mb-3">No courses yet.</p>
          <button
            onClick={() => navigate("/educator/add-course")}
            className="text-blue-500 hover:underline text-sm"
          >
            Create your first course →
          </button>
        </div>
      ) : (
        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-gray-500 text-left">
              <tr>
                <th className="px-4 py-3 font-medium">Course</th>
                <th className="px-4 py-3 font-medium hidden sm:table-cell">Price</th>
                <th className="px-4 py-3 font-medium hidden sm:table-cell">Students</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {courses.map((course) => (
                <tr key={course._id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <img
                        src={course.courseThumbnail}
                        alt=""
                        className="w-12 h-8 object-cover rounded hidden sm:block"
                      />
                      <span className="font-medium text-gray-800 line-clamp-1">
                        {course.courseTitle}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-gray-600 hidden sm:table-cell">
                    {formatPrice(course.coursePrice - (course.discount * course.coursePrice) / 100)}
                  </td>
                  <td className="px-4 py-3 text-gray-600 hidden sm:table-cell">
                    {course.enrolledStudents?.length ?? 0}
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => togglePublish(course._id, course.isPublished)}
                      className={`text-xs px-3 py-1 rounded-full font-medium ${
                        course.isPublished
                          ? "bg-green-100 text-green-700 hover:bg-red-100 hover:text-red-600"
                          : "bg-gray-100 text-gray-500 hover:bg-green-100 hover:text-green-700"
                      } transition-colors`}
                    >
                      {course.isPublished ? "Unpublish" : "Publish"}
                    </button>
                  </td>
                  <td className="px-4 py-3 text-right whitespace-nowrap space-x-2">
                    <button
                      onClick={() => navigate(`/educator/edit-course/${course._id}`, { state: { course } })}
                      className="text-xs px-2.5 py-1 rounded border border-gray-300 text-gray-700 hover:bg-gray-100 transition-colors"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(course._id, course.courseTitle)}
                      className="text-xs px-2.5 py-1 rounded border border-red-200 text-red-600 hover:bg-red-50 transition-colors"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default MyCourses;
