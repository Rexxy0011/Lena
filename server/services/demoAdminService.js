import admin, { db, FieldValue } from '../config/firebase.js';

export const DEMO_ADMIN_UID = 'demo-admin-lena';
export const DEMO_ADMIN_EMAIL = 'demo-admin@lena.app';
export const DEMO_ADMIN_NAME = 'Demo Admin';

const { Timestamp } = admin.firestore;

const daysAgo = (days) => Timestamp.fromDate(new Date(Date.now() - days * 24 * 60 * 60 * 1000));
const YT = (id) => `https://www.youtube.com/watch?v=${id}`;
const THUMB = (id) => `https://img.youtube.com/vi/${id}/hqdefault.jpg`;

const DEMO_STUDENTS = [
  { uid: 'demo-student-1', name: 'Adaeze Okafor', email: 'adaeze.demo@lena.app' },
  { uid: 'demo-student-2', name: 'Tunde Bakare', email: 'tunde.demo@lena.app' },
  { uid: 'demo-student-3', name: 'Chidi Nwosu', email: 'chidi.demo@lena.app' },
  { uid: 'demo-student-4', name: 'Zainab Bello', email: 'zainab.demo@lena.app' },
  { uid: 'demo-student-5', name: 'Emeka Eze', email: 'emeka.demo@lena.app' },
];

const DEMO_COURSES = [
  {
    id: 'demo-course-1',
    courseTitle: 'Full-Stack React & Node.js Mastery',
    courseDescription:
      '<h2>What you\'ll learn</h2><p>Build production-grade full-stack applications with React 19, Express, REST APIs, authentication, and cloud deployment.</p><h2>Who this is for</h2><ul><li>Frontend developers moving into full-stack engineering</li><li>Engineers preparing portfolio projects</li></ul>',
    coursePrice: 25000,
    discount: 20, // ₦20,000
    isPublished: true,
    courseThumbnail: THUMB('bMknfKXIFA8'),
    category: 'Development',
    enrolledStudents: ['demo-student-1', 'demo-student-2', 'demo-student-4'],
    courseRatings: [
      { _id: 'demo-rate-1', userId: 'demo-student-1', rating: 5 },
      { _id: 'demo-rate-2', userId: 'demo-student-2', rating: 5 },
      { _id: 'demo-rate-3', userId: 'demo-student-4', rating: 4 },
    ],
    createdDaysAgo: 21,
    courseContent: [
      {
        chapterId: 'demo-ch-1-1',
        chapterOrder: 1,
        chapterTitle: 'Modern React Architecture',
        chapterContent: [
          {
            lectureId: 'demo-lec-1-1',
            lectureOrder: 1,
            lectureTitle: 'Component Composition & State Patterns',
            lectureDuration: 14,
            lectureUrl: YT('bMknfKXIFA8'),
            isPreviewFree: true,
          },
          {
            lectureId: 'demo-lec-1-2',
            lectureOrder: 2,
            lectureTitle: 'Context API & Custom Hooks',
            lectureDuration: 18,
            lectureUrl: YT('bMknfKXIFA8'),
            isPreviewFree: false,
          },
        ],
      },
      {
        chapterId: 'demo-ch-1-2',
        chapterOrder: 2,
        chapterTitle: 'Express API & Auth Security',
        chapterContent: [
          {
            lectureId: 'demo-lec-1-3',
            lectureOrder: 1,
            lectureTitle: 'REST Routing & Layered Middleware',
            lectureDuration: 16,
            lectureUrl: YT('Oe421EPjeBE'),
            isPreviewFree: false,
          },
          {
            lectureId: 'demo-lec-1-4',
            lectureOrder: 2,
            lectureTitle: 'Role-Based Access Control & Webhooks',
            lectureDuration: 22,
            lectureUrl: YT('Oe421EPjeBE'),
            isPreviewFree: false,
          },
        ],
      },
    ],
  },
  {
    id: 'demo-course-2',
    courseTitle: 'Product Design & Figma Systems',
    courseDescription:
      '<h2>What you\'ll learn</h2><p>Design scalable component libraries, interactive prototypes, and clean design tokens in Figma for web and mobile products.</p>',
    coursePrice: 18000,
    discount: 15, // ₦15,300
    isPublished: true,
    courseThumbnail: THUMB('FTFaQWZBqQ8'),
    category: 'Design',
    enrolledStudents: ['demo-student-1', 'demo-student-3'],
    courseRatings: [
      { _id: 'demo-rate-4', userId: 'demo-student-1', rating: 5 },
      { _id: 'demo-rate-5', userId: 'demo-student-3', rating: 5 },
    ],
    createdDaysAgo: 15,
    courseContent: [
      {
        chapterId: 'demo-ch-2-1',
        chapterOrder: 1,
        chapterTitle: 'Design Systems Foundations',
        chapterContent: [
          {
            lectureId: 'demo-lec-2-1',
            lectureOrder: 1,
            lectureTitle: 'Typography Scales & Color Tokens',
            lectureDuration: 12,
            lectureUrl: YT('FTFaQWZBqQ8'),
            isPreviewFree: true,
          },
          {
            lectureId: 'demo-lec-2-2',
            lectureOrder: 2,
            lectureTitle: 'Auto Layout & Responsive Variants',
            lectureDuration: 19,
            lectureUrl: YT('FTFaQWZBqQ8'),
            isPreviewFree: false,
          },
        ],
      },
    ],
  },
  {
    id: 'demo-course-3',
    courseTitle: 'Data Analytics with Python & SQL',
    courseDescription:
      '<h2>What you\'ll learn</h2><p>Transform raw business datasets into clear dashboards and executive metrics using Python, Pandas, and SQL queries.</p>',
    coursePrice: 22000,
    discount: 10, // ₦19,800
    isPublished: true,
    courseThumbnail: THUMB('rfscVS0vtbw'),
    category: 'Data Science',
    enrolledStudents: ['demo-student-3', 'demo-student-5'],
    courseRatings: [
      { _id: 'demo-rate-6', userId: 'demo-student-5', rating: 4 },
    ],
    createdDaysAgo: 9,
    courseContent: [
      {
        chapterId: 'demo-ch-3-1',
        chapterOrder: 1,
        chapterTitle: 'Python Data Workflows',
        chapterContent: [
          {
            lectureId: 'demo-lec-3-1',
            lectureOrder: 1,
            lectureTitle: 'Cleaning Real-World CSV Data',
            lectureDuration: 15,
            lectureUrl: YT('rfscVS0vtbw'),
            isPreviewFree: true,
          },
          {
            lectureId: 'demo-lec-3-2',
            lectureOrder: 2,
            lectureTitle: 'Aggregations & KPI Reporting',
            lectureDuration: 21,
            lectureUrl: YT('rfscVS0vtbw'),
            isPreviewFree: false,
          },
        ],
      },
    ],
  },
  {
    id: 'demo-course-4',
    courseTitle: 'Cloud Architecture & DevOps Essentials',
    courseDescription:
      '<h2>Course Draft</h2><p>Upcoming course covering CI/CD pipelines, containerization, observability, and serverless production deployments.</p>',
    coursePrice: 30000,
    discount: 0,
    isPublished: false, // Draft course for realistic status mix in My Courses
    courseThumbnail: THUMB('BwuLxPH8IDs'),
    category: 'Development',
    enrolledStudents: [],
    courseRatings: [],
    createdDaysAgo: 3,
    courseContent: [
      {
        chapterId: 'demo-ch-4-1',
        chapterOrder: 1,
        chapterTitle: 'CI/CD & Deployment Pipelines',
        chapterContent: [
          {
            lectureId: 'demo-lec-4-1',
            lectureOrder: 1,
            lectureTitle: 'Automated Build, Lint & Release Checks',
            lectureDuration: 14,
            lectureUrl: YT('BwuLxPH8IDs'),
            isPreviewFree: true,
          },
        ],
      },
    ],
  },
];

const DEMO_ENROLLMENTS = [
  { id: 'demo-enrollment-1', studentId: 'demo-student-1', courseId: 'demo-course-1', amount: 2000000, daysAgo: 12 },
  { id: 'demo-enrollment-2', studentId: 'demo-student-2', courseId: 'demo-course-1', amount: 2000000, daysAgo: 10 },
  { id: 'demo-enrollment-3', studentId: 'demo-student-3', courseId: 'demo-course-2', amount: 1530000, daysAgo: 8 },
  { id: 'demo-enrollment-4', studentId: 'demo-student-1', courseId: 'demo-course-2', amount: 1530000, daysAgo: 6 },
  { id: 'demo-enrollment-5', studentId: 'demo-student-4', courseId: 'demo-course-1', amount: 2000000, daysAgo: 4 },
  { id: 'demo-enrollment-6', studentId: 'demo-student-3', courseId: 'demo-course-3', amount: 1980000, daysAgo: 2 },
  { id: 'demo-enrollment-7', studentId: 'demo-student-5', courseId: 'demo-course-3', amount: 1980000, daysAgo: 1 },
];

/**
 * Finds or lazily creates the sandboxed Demo Admin account and non-sensitive demo dataset.
 * Never reads, modifies, or overwrites any real admin/educator accounts or live data.
 */
export const ensureDemoAdminReady = async () => {
  const adminRef = db.collection('users').doc(DEMO_ADMIN_UID);
  const adminSnap = await adminRef.get();

  let demoUser;
  if (!adminSnap.exists) {
    demoUser = {
      uid: DEMO_ADMIN_UID,
      name: DEMO_ADMIN_NAME,
      email: DEMO_ADMIN_EMAIL,
      imageUrl: '',
      isEducator: true,
      isDemo: true,
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    };
    await adminRef.set(demoUser);
  } else {
    const existing = adminSnap.data();
    // Ensure sandbox invariants remain intact on the dedicated demo account only
    if (existing.isDemo !== true || existing.isEducator !== true) {
      await adminRef.update({
        isDemo: true,
        isEducator: true,
        updatedAt: FieldValue.serverTimestamp(),
      });
    }
    demoUser = { ...existing, uid: DEMO_ADMIN_UID, isDemo: true, isEducator: true };
  }

  // Lazily seed demo courses, fictional students, and enrollments if demo admin has no courses yet
  const existingDemoCourses = await db
    .collection('courses')
    .where('educator', '==', DEMO_ADMIN_UID)
    .limit(1)
    .get();

  if (existingDemoCourses.empty) {
    const batch = db.batch();

    for (const student of DEMO_STUDENTS) {
      const ref = db.collection('users').doc(student.uid);
      batch.set(
        ref,
        {
          uid: student.uid,
          name: student.name,
          email: student.email,
          imageUrl: '',
          isEducator: false,
          isDemo: true,
          createdAt: daysAgo(20),
          updatedAt: daysAgo(20),
        },
        { merge: true }
      );
    }

    for (const course of DEMO_COURSES) {
      const { id, createdDaysAgo, ...fields } = course;
      const ref = db.collection('courses').doc(id);
      batch.set(ref, {
        ...fields,
        educator: DEMO_ADMIN_UID,
        educatorName: DEMO_ADMIN_NAME,
        isDemo: true,
        createdAt: daysAgo(createdDaysAgo),
        updatedAt: daysAgo(createdDaysAgo),
      });
    }

    for (const enrollment of DEMO_ENROLLMENTS) {
      const ref = db.collection('enrollments').doc(enrollment.id);
      batch.set(ref, {
        studentId: enrollment.studentId,
        courseId: enrollment.courseId,
        paystackRef: `demo_ref_${enrollment.id}`,
        amount: enrollment.amount,
        purchaseDate: daysAgo(enrollment.daysAgo),
        status: 'active',
        isDemo: true,
      });
    }

    await batch.commit();
  }

  return {
    uid: DEMO_ADMIN_UID,
    name: demoUser.name || DEMO_ADMIN_NAME,
    email: demoUser.email || DEMO_ADMIN_EMAIL,
    imageUrl: demoUser.imageUrl || '',
    isEducator: true,
    isDemo: true,
  };
};
