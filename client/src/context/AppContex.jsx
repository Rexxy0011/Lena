import { createContext, useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import humanizeDuration from "humanize-duration";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { auth } from "../config/firebase";

// eslint-disable-next-line react-refresh/only-export-components
export const AppContext = createContext();

const backendUrl = import.meta.env.VITE_BACKEND_URL;
const DEMO_SESSION_KEY = "lena_demo_admin_session";

const readStoredDemoSession = () => {
  try {
    const raw = sessionStorage.getItem(DEMO_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed?.token || !parsed?.user?.uid) return null;
    if (parsed.expiresAt && Date.now() >= parsed.expiresAt) {
      sessionStorage.removeItem(DEMO_SESSION_KEY);
      return null;
    }
    return parsed;
  } catch {
    sessionStorage.removeItem(DEMO_SESSION_KEY);
    return null;
  }
};

export const AppContextProvider = (props) => {
  const currency = import.meta.env.VITE_CURRENCY;
  const navigate = useNavigate();

  const [allCourses, setAllCourses] = useState([]);
  const [coursesLoading, setCoursesLoading] = useState(true);
  const [firebaseIsEducator, setFirebaseIsEducator] = useState(false);
  const [enrolledCourses, setEnrolledCourses] = useState([]);
  const [firebaseUser, setFirebaseUser] = useState(null);
  const [firebaseAuthReady, setFirebaseAuthReady] = useState(false);

  const [demoSession, setDemoSession] = useState(null);
  const [demoAuthReady, setDemoAuthReady] = useState(false);
  const demoSessionRef = useRef(null);

  const [toasts, setToasts] = useState([]);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback((message, type = "info") => {
    const id = `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    setToasts((prev) => [...prev.slice(-3), { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const clearDemoSession = useCallback(() => {
    sessionStorage.removeItem(DEMO_SESSION_KEY);
    demoSessionRef.current = null;
    setDemoSession(null);
  }, []);

  // --- Auth helpers ---

  /**
   * Returns the active Bearer token (Demo Admin JWT when in demo mode,
   * otherwise the Firebase ID token for real users).
   */
  const getToken = useCallback(async () => {
    const activeDemo = demoSessionRef.current;
    if (activeDemo?.token) {
      if (activeDemo.expiresAt && Date.now() >= activeDemo.expiresAt) {
        clearDemoSession();
        return null;
      }
      return activeDemo.token;
    }
    if (!auth.currentUser) return null;
    return auth.currentUser.getIdToken();
  }, [clearDemoSession]);

  const authFetch = useCallback(async (url, options = {}) => {
    const token = await getToken();
    const res = await fetch(`${backendUrl}${url}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers,
      },
    });

    if (res.status === 403) {
      try {
        const payload = await res.clone().json();
        if (payload?.code === "DEMO_READ_ONLY") {
          showToast(
            payload.message || "Demo Admin mode is read-only. Changes are disabled.",
            "info"
          );
        }
      } catch {
        // Ignore non-JSON 403 responses
      }
    } else if (res.status === 401 && demoSessionRef.current) {
      clearDemoSession();
      showToast(
        "Demo Admin session expired. Click 'Try Demo Admin' to start a new session.",
        "info"
      );
    }

    return res;
  }, [getToken, showToast, clearDemoSession]);

  const fetchUserEnrolledCourses = useCallback(async (token) => {
    try {
      const t = token || (await getToken());
      if (!t) return;
      const res = await fetch(`${backendUrl}/api/enrollments/my-courses`, {
        headers: { Authorization: `Bearer ${t}` },
      });
      const data = await res.json();
      if (data.success) setEnrolledCourses(data.courses);
    } catch (err) {
      console.error("fetchUserEnrolledCourses error:", err.message);
    }
  }, [getToken]);

  const loginDemoAdmin = useCallback(async () => {
    try {
      const res = await fetch(`${backendUrl}/api/educator/demo-login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });
      const data = await res.json();

      if (!res.ok || !data.success || !data.token || !data.user) {
        return {
          success: false,
          message: data.message || "Demo Admin mode is currently unavailable.",
        };
      }

      const session = {
        token: data.token,
        expiresAt: data.expiresAt || Date.now() + 2 * 60 * 60 * 1000,
        user: {
          uid: data.user.uid,
          displayName: data.user.name || "Demo Admin",
          email: data.user.email || "demo-admin@lena.app",
          photoURL: data.user.imageUrl || "",
          isEducator: true,
          isDemo: true,
        },
      };

      sessionStorage.setItem(DEMO_SESSION_KEY, JSON.stringify(session));
      demoSessionRef.current = session;
      setDemoSession(session);
      setEnrolledCourses([]);

      // Quietly sign out any existing real Firebase session so sessions never overlap
      if (auth.currentUser) {
        signOut(auth).catch(() => {});
      }

      return { success: true, user: session.user };
    } catch {
      return { success: false, message: "Network error. Please try again." };
    }
  }, []);

  const logout = useCallback(async () => {
    const activeDemo = demoSessionRef.current;
    if (activeDemo?.token) {
      try {
        await fetch(`${backendUrl}/api/auth/logout`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${activeDemo.token}`,
          },
        });
      } catch {
        // Stateless logout — safe to ignore network errors
      }
      clearDemoSession();
      setEnrolledCourses([]);
      return;
    }

    if (auth.currentUser) {
      await signOut(auth);
    }
  }, [clearDemoSession]);

  // --- Restore and validate Demo Admin session on reload ---
  useEffect(() => {
    let active = true;
    const restoreDemo = async () => {
      const stored = readStoredDemoSession();
      if (!stored) {
        if (active) setDemoAuthReady(true);
        return;
      }

      try {
        const res = await fetch(`${backendUrl}/api/auth/me`, {
          headers: { Authorization: `Bearer ${stored.token}` },
        });
        const data = await res.json();
        if (active && res.ok && data.success && data.user?.isDemo && data.user?.isEducator) {
          demoSessionRef.current = stored;
          setDemoSession(stored);
        } else {
          sessionStorage.removeItem(DEMO_SESSION_KEY);
        }
      } catch {
        sessionStorage.removeItem(DEMO_SESSION_KEY);
      } finally {
        if (active) setDemoAuthReady(true);
      }
    };

    restoreDemo();
    return () => { active = false; };
  }, []);

  // --- Firebase Auth listener ---
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      setFirebaseUser(fbUser);

      if (fbUser) {
        // A real Firebase login takes precedence over any existing demo session
        if (demoSessionRef.current) {
          clearDemoSession();
        }
        // Sync user to Firestore, fetch their role, and load enrollments before clearing authLoading
        try {
          const token = await fbUser.getIdToken();

          const [syncRes] = await Promise.all([
            fetch(`${backendUrl}/api/auth/sync`, {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
              },
              body: JSON.stringify({
                name: fbUser.displayName || fbUser.email,
                email: fbUser.email,
                imageUrl: fbUser.photoURL || "",
              }),
            }),
            fetchUserEnrolledCourses(token),
          ]);
          const syncData = await syncRes.json();
          if (syncData.success) {
            setFirebaseIsEducator(syncData.user?.isEducator || false);
          }
        } catch (err) {
          console.error("Auth sync error:", err.message);
        } finally {
          setFirebaseAuthReady(true);
        }
      } else {
        if (!demoSessionRef.current) {
          setEnrolledCourses([]);
        }
        setFirebaseIsEducator(false);
        setFirebaseAuthReady(true);
      }
    });

    return () => unsubscribe();
  }, [clearDemoSession, fetchUserEnrolledCourses]);

  // --- Data fetching ---

  const fetchAllCourses = useCallback(async () => {
    try {
      const res = await fetch(`${backendUrl}/api/courses`);
      const data = await res.json();
      if (data.success) setAllCourses(data.courses);
    } catch (err) {
      console.error("fetchAllCourses error:", err.message);
    } finally {
      setCoursesLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAllCourses();
  }, [fetchAllCourses]);

  // --- Derived auth state ---
  const isDemo = Boolean(demoSession);
  const user = demoSession ? demoSession.user : firebaseUser;
  const isEducator = demoSession ? true : firebaseIsEducator;
  const authLoading = !firebaseAuthReady || !demoAuthReady;

  // --- Course calculation helpers (unchanged from original) ---

  const calculateRating = (course) => {
    if (!course?.courseRatings || course.courseRatings.length === 0) return 0;
    let total = 0;
    course.courseRatings.forEach((r) => { total += Number(r.rating || 0); });
    return total / course.courseRatings.length;
  };

  const calculateChapterTime = (chapter) => {
    let time = 0;
    chapter.chapterContent.forEach((lecture) => { time += lecture.lectureDuration; });
    return humanizeDuration(time * 60 * 1000, { units: ["h", "m"] });
  };

  const calculateCourseDuration = (course) => {
    let time = 0;
    course.courseContent.forEach((chapter) => {
      chapter.chapterContent.forEach((lecture) => { time += lecture.lectureDuration; });
    });
    return humanizeDuration(time * 60 * 1000, { units: ["h", "m"] });
  };

  const calculateNoOfLectures = (course) => {
    let total = 0;
    course.courseContent.forEach((chapter) => {
      if (Array.isArray(chapter.chapterContent)) total += chapter.chapterContent.length;
    });
    return total;
  };

  const formatPrice = (amount) => {
    return `${currency}${Number(amount).toLocaleString("en-NG", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  const value = {
    currency,
    formatPrice,
    allCourses,
    setAllCourses,
    fetchAllCourses,
    coursesLoading,
    navigate,
    calculateRating,
    isEducator,
    setIsEducator: setFirebaseIsEducator,
    isDemo,
    calculateChapterTime,
    calculateNoOfLectures,
    calculateCourseDuration,
    enrolledCourses,
    fetchUserEnrolledCourses,
    // Auth
    user,
    setUser: setFirebaseUser,
    authLoading,
    getToken,
    authFetch,
    loginDemoAdmin,
    logout,
    backendUrl,
    // Toasts
    toasts,
    showToast,
    dismissToast,
  };

  return (
    <AppContext.Provider value={value}>{props.children}</AppContext.Provider>
  );
};
