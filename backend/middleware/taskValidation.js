const { body, param } = require('express-validator');
const validate = require('./validate');

const CATEGORY_VALUES = ['General', 'Work', 'Personal', 'Health', 'Finance', 'Education', 'Shopping', 'Other'];
const STATUS_VALUES = ['pending', 'in-progress', 'review', 'completed'];

const isValidDate = (value) => {
  if (!value) return true;
  const due = new Date(value);
  return !Number.isNaN(due.getTime());
};

const isNotPastDate = (value) => {
  if (!value) return true;
  const due = new Date(value);
  if (Number.isNaN(due.getTime())) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return due >= today;
};

const taskValidation = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Title is required')
    .isLength({ min: 3, max: 80 })
    .withMessage('Title must be between 3 and 80 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 300 })
    .withMessage('Description cannot exceed 300 characters'),
  body('notes')
    .optional()
    .trim()
    .isLength({ max: 2000 })
    .withMessage('Notes cannot exceed 2000 characters'),
  body('status')
    .notEmpty()
    .withMessage('Status is required')
    .isIn(STATUS_VALUES)
    .withMessage('Invalid status'),
  body('priority')
    .notEmpty()
    .withMessage('Priority is required')
    .isIn(['low', 'medium', 'high'])
    .withMessage('Invalid priority'),
  body('category')
    .optional()
    .trim()
    .isIn(CATEGORY_VALUES)
    .withMessage('Invalid category'),
  body('tags').optional().isArray({ max: 10 }).withMessage('Maximum 10 tags'),
  body('checklist').optional().isArray({ max: 100 }).withMessage('Maximum 100 checklist items'),
  body('attachments').optional().isArray({ max: 20 }).withMessage('Maximum 20 attachments'),
  body('isFavorite').optional().isBoolean(),
  body('isPinned').optional().isBoolean(),
  body('isArchived').optional().isBoolean(),
  body('dueDate')
    .optional({ values: 'null' })
    .custom(isValidDate)
    .withMessage('Invalid due date')
    .custom(isNotPastDate)
    .withMessage('Due date cannot be in the past'),
];

const updateTaskValidation = [
  param('id').isMongoId().withMessage('Invalid task ID'),
  body('title')
    .optional()
    .trim()
    .isLength({ min: 3, max: 80 })
    .withMessage('Title must be between 3 and 80 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 300 })
    .withMessage('Description cannot exceed 300 characters'),
  body('notes')
    .optional()
    .trim()
    .isLength({ max: 2000 })
    .withMessage('Notes cannot exceed 2000 characters'),
  body('status')
    .optional()
    .isIn(STATUS_VALUES)
    .withMessage('Invalid status'),
  body('priority')
    .optional()
    .isIn(['low', 'medium', 'high'])
    .withMessage('Invalid priority'),
  body('category')
    .optional()
    .trim()
    .isIn(CATEGORY_VALUES)
    .withMessage('Invalid category'),
  body('tags').optional().isArray({ max: 10 }),
  body('checklist').optional().isArray({ max: 100 }),
  body('attachments').optional().isArray({ max: 20 }),
  body('isFavorite').optional().isBoolean(),
  body('isPinned').optional().isBoolean(),
  body('isArchived').optional().isBoolean(),
  body('dueDate')
    .optional({ values: 'null' })
    .custom(isValidDate)
    .withMessage('Invalid due date'),
  body('pomodoroSessions').optional().isArray(),
];

const idValidation = [param('id').isMongoId().withMessage('Invalid task ID'), validate];

module.exports = {
  taskValidation: [...taskValidation, validate],
  updateTaskValidation: [...updateTaskValidation, validate],
  idValidation,
};
