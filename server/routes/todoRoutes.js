import express from 'express';
import {
  getTodos,
  createTodo,
  getTodoById,
  updateTodo,
  deleteTodo,
  toggleTodo,
  toggleSubtask,
} from '../controllers/todoController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// Apply protect middleware to all routes in this router
router.use(protect);

// Routes for /api/todos
router.route('/')
  .get(getTodos)
  .post(createTodo);

// Routes for /api/todos/:id
router.route('/:id')
  .get(getTodoById)
  .patch(updateTodo)
  .delete(deleteTodo);

// Toggle completed status endpoint
router.route('/:id/toggle')
  .patch(toggleTodo);

// Toggle individual subtask completion status
router.route('/:id/subtasks/:subtaskId/toggle')
  .patch(toggleSubtask);

export default router;
