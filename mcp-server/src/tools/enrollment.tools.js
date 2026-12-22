import * as z from 'zod/v4';
import * as service from '../services/enrollment.service.js';
export function registerEnrollmentTools(server) {
  const fields = { studentId: z.string().trim().min(1), courseId: z.string().trim().min(1) };
  server.registerTool('list_enrollments', { description: 'List enrollments, optionally by student or course.', inputSchema: { studentId: z.string().optional(), courseId: z.string().optional(), limit: z.number().int().min(1).max(500).default(100) } }, async args => ({ content: [{ type: 'text', text: JSON.stringify(await service.enrollments.list(args), null, 2) }] }));
  server.registerTool('enroll_student', { description: 'Enroll a student in a course by studentId and courseId.', inputSchema: fields }, async args => ({ content: [{ type: 'text', text: JSON.stringify(await service.enrollments.create(args), null, 2) }] }));
  server.registerTool('remove_enrollment', { description: 'Remove a student from a course.', inputSchema: fields }, async args => ({ content: [{ type: 'text', text: JSON.stringify({ ...args, deleted: await service.enrollments.delete(args) }) }] }));
}
