import React, { useContext, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { AppContext } from "../../context/AppContex";
import Loading from "../../components/student/Loading";
import AuthModal from "../../components/student/AuthModal";
import { assets } from "../../assets/assets";
import humanizeDuration from "humanize-duration";
import Footer from "../../components/student/Footer";
import Youtube from "react-youtube";
import { getYouTubeId } from "../../utils/youtube";

const CourseDetails = () => {
  const { id } = useParams();
  const [courseData, setCourseData] = useState(null);
  const [openSection, setOpenSection] = useState({});
  const [isAlreadyEnrolled, setIsAlreadyEnrolled] = useState(false);
  const [playerData, setPlayerData] = useState(null);

  const [showAuth, setShowAuth] = useState(false);
  const [enrolling, setEnrolling] = useState(false);

  const {
    allCourses,
    calculateRating,
    calculateChapterTime,
    formatPrice,
    calculateCourseDuration,
    calculateNoOfLectures,
    enrolledCourses,
    fetchUserEnrolledCourses,
    user,
    authFetch,
    showToast,
    navigate,
  } = useContext(AppContext);

  useEffect(() => {
    const found = allCourses?.find((course) => course._id === id);
    setCourseData(found || null);
  }, [allCourses, id]);

  useEffect(() => {
    if (enrolledCourses && id) {
      setIsAlreadyEnrolled(enrolledCourses.some((c) => c._id === id));
    }
  }, [enrolledCourses, id]);

  const toggleSection = (index) => {
    setOpenSection((prev) => ({ ...prev, [index]: !prev[index] }));
  };

  const isOwnCourse = user && courseData && courseData.educator === user.uid;

  const handleEnroll = async () => {
    if (!user) { setShowAuth(true); return; }
    if (isOwnCourse) { navigate("/educator/my-courses"); return; }
    if (isAlreadyEnrolled) { navigate(`/player/${id}`); return; }

    try {
      setEnrolling(true);
      const res = await authFetch("/api/payment/initialize", {
        method: "POST",
        body: JSON.stringify({ courseId: id }),
      });
      const data = await res.json();
      if (data.success && data.freeEnrollment) {
        await fetchUserEnrolledCourses();
        navigate(`/player/${id}`);
      } else if (data.success) {
        window.location.href = data.authorizationUrl;
      } else if (data.code !== "DEMO_READ_ONLY") {
        showToast(data.message || "Could not start payment.", "error");
      }
    } catch {
      showToast("Network error. Please try again.", "error");
    } finally {
      setEnrolling(false);
    }
  };

  const rating = courseData ? calculateRating(courseData) : 0;

  return courseData ? (
    <>
      <div className="flex md:flex-row flex-col-reverse gap-10 relative items-start justify-between md:px-36 px-8 md:pt-[120px] pt-20 text-left">
        {/* Same background as App.jsx */}
        <div className="pointer-events-none absolute top-0 left-0 w-full h-[500px] -z-10">
          <div className="absolute right-0 top-0 h-[500px] w-[500px] -translate-x-[30%] translate-y-[20%] rounded-full bg-[#ffedcf]/45 blur-[80px]" />
          <div className="absolute right-0 top-0 h-[650px] w-[650px] -translate-x-[30%] translate-y-[20%] rounded-full bg-[#ffdc73]/20 blur-[110px]" />
        </div>

        {/* left column */}
        <div className="max-w-xl z-10 text-gray-500">
          <h1 className="md:text-course-details-heading-large text-course-details-heading-small font-semibold text-gray-800">
            {courseData.courseTitle}
          </h1>

          <p
            className="pt-4 md:text-base text-sm"
            dangerouslySetInnerHTML={{
              __html: courseData.courseDescription.slice(0, 200),
            }}
          />

          {/* course rating */}
          <div className="flex items-center space-x-2 pt-3 pb-1 text-sm">
            <p>{rating}</p>

            <div className="flex">
              {[...Array(5)].map((_, i) => (
                <img
                  key={i}
                  src={i < Math.floor(rating) ? assets.star : assets.star_blank}
                  alt=""
                  className="w-3.5 h-3.5"
                />
              ))}
            </div>

            <p className="text-[#4e91fd]">
              ({courseData.courseRatings.length}{" "}
              {courseData.courseRatings.length > 1 ? "ratings" : "rating"})
            </p>

            <p>
              {courseData.enrolledStudents.length}{" "}
              {courseData.enrolledStudents.length > 1 ? "students" : "student"}
            </p>
          </div>

          <p className="text-sm">
            <span>
              Course by <span className="text-[#4e91fd] underline">{courseData.educatorName || "Educator"}</span>
            </span>
          </p>

          <div className="pt-8 text-gray-800">
            <h2 className="text-xl font-semibold">Course Structure</h2>

            <div className="pt-5">
              {courseData.courseContent.map((chapter, index) => (
                <div
                  key={index}
                  className="border border-gray-300 bg-white mb-2 rounded"
                >
                  <div
                    className="flex items-center justify-between px-4 py-3 cursor-pointer select-none"
                    onClick={() => toggleSection(index)}
                  >
                    <div className="flex items-center gap-2">
                      <img
                        className={`transform transition-transform ${
                          openSection[index] ? "rotate-180" : ""
                        }`}
                        src={assets.down_arrow_icon}
                        alt=""
                      />
                      <p className="font-medium md:text-base text-sm">
                        {chapter.chapterTitle || chapter.ChapterTitle}
                      </p>
                    </div>
                    <p className="text-sm md:text-defult">
                      {chapter.chapterContent.length} lectures -{" "}
                      {calculateChapterTime(chapter)}
                    </p>
                  </div>

                  <div
                    className={`overflow-hidden transition-all duration-300 ${
                      openSection[index] ? "max-h-96" : "max-h-0"
                    }`}
                  >
                    <ul className="list-disc md:pl-10 pl-4 pr-4 py-2 text-gray-600 border-t border-gray-300">
                      {chapter.chapterContent.map((lecture, i) => (
                        <li key={i} className="flex items-start gap-2 py-1">
                          <img
                            src={assets.play_icon}
                            alt=""
                            className="w-4 h-4 mt-1"
                          />
                          <div className="flex items-center justify-between w-full text-gray-800 text-xs md:text-defult">
                            <p>{lecture.lectureTitle}</p>
                            <div className="flex gap-2">
                              {lecture.isPreviewFree && (
                                <p
                                  onClick={() => {
                                    const videoId = getYouTubeId(lecture.lectureUrl);
                                    if (videoId) setPlayerData({ videoId });
                                  }}
                                  className="text-[#4e91fd] cursor-pointer"
                                >
                                  Preview
                                </p>
                              )}
                              <p>
                                {humanizeDuration(
                                  lecture.lectureDuration * 60 * 1000,
                                  { units: ["h", "m"] }
                                )}
                              </p>
                            </div>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="py-20 text-sm md:text-default">
            <h3 className="text-xl font-semibold text-gray-800">
              Course Description
            </h3>
            <p
              className="pt-3 rich-text"
              dangerouslySetInnerHTML={{
                __html: courseData.courseDescription,
              }}
            />
          </div>
        </div>

        {/* Right column */}
        <div className="max-w-course-card z-10 shadow-custom-card rounded-t md:rounded-none overflow-hidden bg-white min-w-[300px] sm:min-w-[420px]">
          {playerData ? (
            <Youtube
              videoId={playerData.videoId}
              opts={{
                playerVars: {
                  autoplay: 1,
                },
              }}
              iframeClassName="w-full aspect-video"
            />
          ) : (
            <img src={courseData.courseThumbnail} alt="" />
          )}

          <div className="p-5">
            <div className="flex items-center gap-2">
              <p className="text-red-500">
                <span className="font-medium">5 days</span> left at this price
              </p>
            </div>
            <div className="flex items-center gap-2 pt-2 flex-wrap">
              <p className="text-gray-800 text-2xl md:text-3xl font-semibold">
                {formatPrice(courseData.coursePrice - (courseData.discount * courseData.coursePrice) / 100)}
              </p>
              <p className="text-sm md:text-base text-gray-400 line-through">
                {formatPrice(courseData.coursePrice)}
              </p>
              <span className="text-xs font-semibold text-green-600 bg-green-50 px-2 py-0.5 rounded">
                {courseData.discount}% off
              </span>
            </div>
            <div className="flex items-center text-sm md:text-default gap-4 p-2 md:pt-4 text-gray-500">
              <div className="flex items-center gap-0.5">
                {[...Array(5)].map((_, i) => (
                  <img
                    key={i}
                    src={i < Math.floor(calculateRating(courseData)) ? assets.star : assets.star_blank}
                    alt=""
                    className="w-3.5 h-3.5"
                  />
                ))}
              </div>
              <div className="h-4 w-px bg-gray-500/40"></div>
              <div className="flex items-center gap-1">
                <img src={assets.time_clock_icon} alt="" />
                <p>{calculateCourseDuration(courseData)}</p>
              </div>
              <div className="h-4 w-px bg-gray-500/40"></div>
              <div className="flex items-center gap-1">
                <img src={assets.lesson_icon} alt="" />
                <p>{calculateNoOfLectures(courseData)} lessons</p>
              </div>
            </div>
            <button
              onClick={handleEnroll}
              disabled={enrolling}
              className="md:mt-6 mt-4 w-full py-3 rounded bg-blue-600 text-white font-medium disabled:opacity-50"
            >
              {enrolling
                ? "Please wait..."
                : isOwnCourse
                ? "Manage Course"
                : isAlreadyEnrolled
                ? "Go to Course"
                : "Enroll Now"}
            </button>
            <div className="pt-6">
              <p className="md:text-xl text-lg font-medium text-gray-800">
                What you’ll learn
              </p>
              <ul className="ml-4 pt-2 text-m md:text-default list-disc text-gray-500">
                <li>Step-by-step lessons</li>
                <li>Hands-on projects</li>
                <li>Real-world examples</li>
                <li>Quizzes and practice tasks</li>
                <li>Certificate of completion</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
      <Footer />
      {showAuth && <AuthModal onClose={() => setShowAuth(false)} />}
    </>
  ) : (
    <Loading />
  );
};

export default CourseDetails;
