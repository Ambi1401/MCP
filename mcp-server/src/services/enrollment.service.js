import { collection } from '../config/database.js';
export const enrollments = {
  list: ({ studentId, courseId, limit = 100 } = {}) => { const filter = {}; if (studentId) filter.studentId = studentId; if (courseId) filter.courseId = courseId; return collection('enrollments').find(filter).limit(limit).toArray(); },
  create: async ({ studentId, courseId }) => { const enrollment = { studentId, courseId, enrolledAt: new Date() }; await collection('enrollments').insertOne(enrollment); return enrollment; },
  delete: async ({ studentId, courseId }) => (await collection('enrollments').deleteOne({ studentId, courseId })).deletedCount === 1,
};
