const express = require('express');
const {
  getTasks,
  getTaskStats,
  getDashboard,
  getProductivity,
  createTask,
  updateTask,
  deleteTask,
  duplicateTask,
  restoreTask,
} = require('../controllers/taskController');
const {
  taskValidation,
  updateTaskValidation,
  idValidation,
} = require('../middleware/taskValidation');

const router = express.Router();

router.get('/dashboard', getDashboard);
router.get('/productivity', getProductivity);
router.get('/stats', getTaskStats);
router.get('/', getTasks);
router.post('/', taskValidation, createTask);
router.post('/:id/duplicate', idValidation, duplicateTask);
router.patch('/:id/restore', idValidation, restoreTask);
router.put('/:id', updateTaskValidation, updateTask);
router.delete('/:id', idValidation, deleteTask);

module.exports = router;
