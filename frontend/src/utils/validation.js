import { z } from 'zod';
import { TASK_LIMITS } from '../constants/task';
import { getLocalDateString } from './taskHelpers';

const dueDateNotPast = (val) => {
  if (!val) return true;
  return val >= getLocalDateString();
};

export const taskSchema = z.object({
  title: z
    .string()
    .trim()
    .min(TASK_LIMITS.titleMin, `Title must be at least ${TASK_LIMITS.titleMin} characters`)
    .max(TASK_LIMITS.titleMax, `Title cannot exceed ${TASK_LIMITS.titleMax} characters`),
  description: z
    .string()
    .max(TASK_LIMITS.descriptionMax, `Description cannot exceed ${TASK_LIMITS.descriptionMax} characters`)
    .optional()
    .or(z.literal('')),
  status: z.enum(['pending', 'in-progress', 'review', 'completed'], {
    required_error: 'Status is required',
  }),
  priority: z.enum(['low', 'medium', 'high'], {
    required_error: 'Priority is required',
  }),
  category: z.string().min(1, 'Category is required'),
  dueDate: z
    .string()
    .optional()
    .or(z.literal(''))
    .refine(dueDateNotPast, { message: 'Due date cannot be in the past' }),
});

export const editTaskSchema = taskSchema.extend({
  dueDate: z.string().optional().or(z.literal('')),
});
