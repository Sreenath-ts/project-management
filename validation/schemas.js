const { z } = require('zod');

const uuid = z.string().uuid('must be a valid uuid');
const statusEnum = z.enum(['todo', 'in_progress', 'done'], {
  message: 'must be todo | in_progress | done'
});
const priorityEnum = z.enum(['low', 'medium', 'high'], {
  message: 'must be low | medium | high'
});

const authRegisterSchema = z.object({
  name: z.string().trim().min(1, 'is required'),
  email: z.string().trim().email('must be a valid email').transform((value) => value.toLowerCase()),
  password: z.string().min(1, 'is required')
});

const authLoginSchema = z.object({
  email: z.string().trim().email('must be a valid email').transform((value) => value.toLowerCase()),
  password: z.string().min(1, 'is required')
});

const createProjectSchema = z.object({
  name: z.string().trim().min(1, 'is required'),
  description: z.string().trim().max(2000).optional().nullable()
});

const updateProjectSchema = z.object({
  name: z.string().trim().min(1).optional(),
  description: z.string().trim().max(2000).optional().nullable()
}).refine((data) => Object.keys(data).length > 0, {
  message: 'at least one updatable field is required',
  path: ['request']
});

const projectParamsSchema = z.object({
  id: uuid
});

const taskParamsSchema = z.object({
  id: uuid
});

const projectTaskQuerySchema = z.object({
  status: statusEnum.optional(),
  assignee: uuid.optional(),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20)
});

const projectsQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20)
});

const createTaskSchema = z.object({
  title: z.string().trim().min(1, 'is required'),
  description: z.string().trim().max(2000).optional().nullable(),
  status: statusEnum.optional(),
  priority: priorityEnum.optional(),
  assignee_id: uuid.optional().nullable(),
  assignee: uuid.optional().nullable(),
  due_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'must be YYYY-MM-DD').optional().nullable()
});

const updateTaskSchema = z.object({
  title: z.string().trim().min(1).optional(),
  description: z.string().trim().max(2000).optional().nullable(),
  status: statusEnum.optional(),
  priority: priorityEnum.optional(),
  assignee_id: uuid.optional().nullable(),
  assignee: uuid.optional().nullable(),
  due_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'must be YYYY-MM-DD').optional().nullable()
}).refine((data) => Object.keys(data).length > 0, {
  message: 'at least one updatable field is required',
  path: ['request']
});

module.exports = {
  authRegisterSchema,
  authLoginSchema,
  createProjectSchema,
  updateProjectSchema,
  projectParamsSchema,
  taskParamsSchema,
  projectTaskQuerySchema,
  projectsQuerySchema,
  createTaskSchema,
  updateTaskSchema
};
