import mongoose from 'mongoose';
import Todo from '../models/Todo.js';
import {
  emitTodoCreated,
  emitTodoUpdated,
  emitTodoDeleted,
  emitTodoToggled,
} from '../sockets/todoSockets.js';

// In-memory fallback store used only if MongoDB is not connected
export let inMemoryTodos = [
  {
    _id: '66bc11111111111111111111',
    id: '66bc11111111111111111111',
    user: '66bc00000000000000000001', // Alex Rivera
    title: 'Review Sprint 1 REST API architecture',
    description: 'Verify all CRUD endpoints, query filters, and Mongoose schema definitions.',
    completed: false,
    priority: 'high',
    category: 'Work',
    tags: ['Backend', 'API', 'Mongoose'],
    dueDate: new Date(Date.now() + 86400000).toISOString(),
    subtasks: [
      {
        _id: '66bc111111111111111111a1',
        title: 'Check query parameter sanitation',
        completed: true,
      },
      {
        _id: '66bc111111111111111111a2',
        title: 'Validate ObjectId format checks in params',
        completed: true,
      },
      {
        _id: '66bc111111111111111111a3',
        title: 'Test JSON error response schemas',
        completed: false,
      },
    ],
    createdAt: new Date(Date.now() - 3600000 * 24 * 2).toISOString(),
    updatedAt: new Date(Date.now() - 3600000 * 24 * 2).toISOString(),
  },
  {
    _id: '66bc22222222222222222222',
    id: '66bc22222222222222222222',
    user: '66bc00000000000000000001', // Alex Rivera
    title: 'Configure MongoDB Atlas connection string',
    description: 'Set MONGODB_URI in environment variables for persistent cloud storage.',
    completed: false,
    priority: 'medium',
    category: 'Work',
    tags: ['DevOps', 'Database'],
    dueDate: new Date(Date.now() + 172800000).toISOString(),
    subtasks: [
      {
        _id: '66bc222222222222222222b1',
        title: 'Create MongoDB database user with readWrite role',
        completed: true,
      },
      {
        _id: '66bc222222222222222222b2',
        title: 'Whitelist Cloud Run container outbound IP addresses',
        completed: false,
      },
    ],
    createdAt: new Date(Date.now() - 3600000 * 24 * 3).toISOString(),
    updatedAt: new Date(Date.now() - 3600000 * 24 * 3).toISOString(),
  },
  {
    _id: '66bc33333333333333333333',
    id: '66bc33333333333333333333',
    user: '66bc00000000000000000001', // Alex Rivera
    title: 'Setup centralized error handler',
    description: 'Clean JSON responses with status codes, validation feedback, and timestamps.',
    completed: true,
    priority: 'low',
    category: 'Study',
    tags: ['Architecture', 'BestPractices'],
    dueDate: null,
    subtasks: [
      {
        _id: '66bc333333333333333333c1',
        title: 'Handle CastError and ValidationError',
        completed: true,
      },
    ],
    createdAt: new Date(Date.now() - 3600000 * 24 * 4).toISOString(),
    updatedAt: new Date(Date.now() - 3600000 * 2).toISOString(),
  },
  {
    _id: '66bc55555555555555555555',
    id: '66bc55555555555555555555',
    user: '66bc00000000000000000001', // Alex Rivera
    title: 'Review quarterly cloud infrastructure budget',
    description: 'Optimize MongoDB Atlas cluster tier and Cloud Run instance concurrency.',
    completed: true,
    priority: 'high',
    category: 'Finance',
    tags: ['Cost', 'Cloud'],
    dueDate: new Date(Date.now() - 86400000).toISOString(),
    subtasks: [
      {
        _id: '66bc555555555555555555e1',
        title: 'Inspect egress traffic metrics',
        completed: true,
      },
      {
        _id: '66bc555555555555555555e2',
        title: 'Set automated billing budget alerts',
        completed: true,
      },
    ],
    createdAt: new Date(Date.now() - 3600000 * 24 * 5).toISOString(),
    updatedAt: new Date(Date.now() - 3600000 * 24).toISOString(),
  },
  {
    _id: '66bc66666666666666666666',
    id: '66bc66666666666666666666',
    user: '66bc00000000000000000001', // Alex Rivera
    title: 'Plan weekend mountain hike and trail logistics',
    description: 'Check trail permits, weather forecast, and hydration packs.',
    completed: false,
    priority: 'low',
    category: 'Personal',
    tags: ['Health', 'Outdoors'],
    dueDate: new Date(Date.now() + 86400000 * 4).toISOString(),
    subtasks: [
      {
        _id: '66bc666666666666666666f1',
        title: 'Download offline GPS topographic maps',
        completed: false,
      },
    ],
    createdAt: new Date(Date.now() - 3600000 * 12).toISOString(),
    updatedAt: new Date(Date.now() - 3600000 * 12).toISOString(),
  },
  {
    _id: '66bc44444444444444444444',
    id: '66bc44444444444444444444',
    user: '66bc00000000000000000002', // Sarah Connor
    title: 'Review multi-tenancy access controls',
    description: 'Verify JWT tokens ensure complete isolation between users.',
    completed: false,
    priority: 'high',
    category: 'Work',
    tags: ['Security', 'Auth'],
    dueDate: new Date(Date.now() + 86400000 * 2).toISOString(),
    subtasks: [
      {
        _id: '66bc444444444444444444d1',
        title: 'Inspect Authorization headers in API calls',
        completed: true,
      },
      {
        _id: '66bc444444444444444444d2',
        title: 'Verify multi-user test isolation in in-memory mode',
        completed: false,
      },
    ],
    createdAt: new Date(Date.now() - 14400000).toISOString(),
    updatedAt: new Date(Date.now() - 14400000).toISOString(),
  },
];

const isDbConnected = () => mongoose.connection.readyState === 1;

const getUserId = (req) => {
  const userId = req.user?._id || req.user?.id;
  return userId ? String(userId) : null;
};

/**
 * Format subtasks ensuring every subtask has a valid string / ObjectId _id
 */
const formatSubtasks = (rawSubtasks) => {
  if (!Array.isArray(rawSubtasks)) return [];
  return rawSubtasks
    .map((st) => {
      if (typeof st === 'string' && st.trim() !== '') {
        return {
          _id: new mongoose.Types.ObjectId().toString(),
          title: st.trim(),
          completed: false,
        };
      }
      if (st && typeof st.title === 'string' && st.title.trim() !== '') {
        return {
          _id: st._id || new mongoose.Types.ObjectId().toString(),
          title: st.title.trim(),
          completed: Boolean(st.completed),
        };
      }
      return null;
    })
    .filter(Boolean);
};

/**
 * Format tags ensuring clean string array
 */
const formatTags = (rawTags) => {
  if (!rawTags) return [];
  if (Array.isArray(rawTags)) {
    return rawTags
      .filter((t) => typeof t === 'string' && t.trim() !== '')
      .map((t) => t.trim());
  }
  if (typeof rawTags === 'string') {
    return rawTags
      .split(',')
      .map((t) => t.trim())
      .filter((t) => t !== '');
  }
  return [];
};

/**
 * @desc    Get all todos scoped to authenticated user with filtering, searching, and sorting
 * @route   GET /api/todos
 * @access  Private (Protected)
 */
export const getTodos = async (req, res, next) => {
  try {
    const userId = getUserId(req);
    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized to access user tasks',
      });
    }

    const { search, status, priority, category, tag, sort = 'newest' } = req.query;

    if (isDbConnected()) {
      // Build filter object strictly scoped to the authenticated user
      const filter = { user: userId };

      // 1. Search in title, description, and tags
      if (search && search.trim() !== '') {
        const searchRegex = new RegExp(search.trim(), 'i');
        filter.$and = [
          {
            $or: [
              { title: searchRegex },
              { description: searchRegex },
              { tags: searchRegex },
            ],
          },
        ];
      }

      // 2. Filter by status: active, completed, all
      if (status === 'active') {
        filter.completed = false;
      } else if (status === 'completed') {
        filter.completed = true;
      }

      // 3. Filter by priority: low, medium, high
      if (priority && ['low', 'medium', 'high'].includes(priority.toLowerCase())) {
        filter.priority = priority.toLowerCase();
      }

      // 4. Filter by category
      if (category && category !== 'all') {
        filter.category = new RegExp(`^${category.trim()}$`, 'i');
      }

      // 5. Filter by tag
      if (tag && tag !== 'all') {
        filter.tags = tag.trim();
      }

      // 6. Determine sort order
      let sortCriteria = { createdAt: -1 }; // default newest
      if (sort === 'oldest') {
        sortCriteria = { createdAt: 1 };
      } else if (sort === 'dueDate') {
        sortCriteria = { dueDate: 1, createdAt: -1 };
      } else if (sort === 'priority') {
        sortCriteria = { priority: 1, createdAt: -1 };
      }

      let todos = await Todo.find(filter).sort(sortCriteria);

      // Custom in-memory sort refinement for priority enum hierarchy: high (1) -> medium (2) -> low (3)
      if (sort === 'priority') {
        const priorityWeight = { high: 1, medium: 2, low: 3 };
        todos = todos.sort((a, b) => {
          const weightA = priorityWeight[a.priority] || 4;
          const weightB = priorityWeight[b.priority] || 4;
          return weightA - weightB;
        });
      }

      return res.status(200).json({
        success: true,
        count: todos.length,
        data: todos,
        meta: {
          database: 'mongodb',
          connected: true,
          userId,
          appliedFilters: { search, status, priority, category, tag, sort },
        },
      });
    }

    // Fallback: in-memory mock filtering strictly scoped to current user
    let results = inMemoryTodos.filter((t) => String(t.user) === userId);

    if (search && search.trim() !== '') {
      const q = search.trim().toLowerCase();
      results = results.filter(
        (t) =>
          t.title.toLowerCase().includes(q) ||
          (t.description && t.description.toLowerCase().includes(q)) ||
          (t.tags && t.tags.some((tg) => tg.toLowerCase().includes(q)))
      );
    }

    if (status === 'active') {
      results = results.filter((t) => !t.completed);
    } else if (status === 'completed') {
      results = results.filter((t) => t.completed);
    }

    if (priority && ['low', 'medium', 'high'].includes(priority.toLowerCase())) {
      results = results.filter((t) => t.priority === priority.toLowerCase());
    }

    if (category && category !== 'all') {
      results = results.filter(
        (t) => (t.category || 'General').toLowerCase() === category.trim().toLowerCase()
      );
    }

    if (tag && tag !== 'all') {
      results = results.filter((t) =>
        t.tags?.some((tg) => tg.toLowerCase() === tag.trim().toLowerCase())
      );
    }

    if (sort === 'oldest') {
      results.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
    } else if (sort === 'dueDate') {
      results.sort((a, b) => {
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
      });
    } else if (sort === 'priority') {
      const priorityWeight = { high: 1, medium: 2, low: 3 };
      results.sort((a, b) => (priorityWeight[a.priority] || 4) - (priorityWeight[b.priority] || 4));
    } else {
      // newest
      results.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }

    return res.status(200).json({
      success: true,
      count: results.length,
      data: results,
      meta: {
        database: 'in-memory-fallback',
        connected: false,
        userId,
        note: 'Operating in in-memory multi-tenant fallback mode.',
        appliedFilters: { search, status, priority, category, tag, sort },
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create a new todo scoped to authenticated user
 * @route   POST /api/todos
 * @access  Private (Protected)
 */
export const createTodo = async (req, res, next) => {
  try {
    const userId = getUserId(req);
    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized to create tasks',
      });
    }

    const { title, description, priority, category, tags, dueDate, completed, subtasks } = req.body;

    if (!title || title.trim() === '') {
      res.status(400);
      throw new Error('Title is required');
    }

    const formattedSubtasks = formatSubtasks(subtasks);
    const formattedTags = formatTags(tags);
    const validCategory = category && typeof category === 'string' ? category.trim() : 'Work';

    if (isDbConnected()) {
      const newTodo = await Todo.create({
        user: userId,
        title: title.trim(),
        description: description ? description.trim() : '',
        priority: priority ? priority.toLowerCase() : 'medium',
        category: validCategory,
        tags: formattedTags,
        dueDate: dueDate ? new Date(dueDate) : null,
        completed: Boolean(completed),
        subtasks: formattedSubtasks,
      });

      emitTodoCreated(userId, newTodo);

      return res.status(201).json({
        success: true,
        message: 'Todo created successfully',
        data: newTodo,
      });
    }

    // In-memory fallback
    const id = new mongoose.Types.ObjectId().toString();
    const newTodo = {
      _id: id,
      id: id,
      user: userId,
      title: title.trim(),
      description: description ? description.trim() : '',
      priority: ['low', 'medium', 'high'].includes(priority?.toLowerCase())
        ? priority.toLowerCase()
        : 'medium',
      category: validCategory,
      tags: formattedTags,
      dueDate: dueDate ? new Date(dueDate).toISOString() : null,
      completed: Boolean(completed),
      subtasks: formattedSubtasks,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    inMemoryTodos.unshift(newTodo);
    emitTodoCreated(userId, newTodo);

    return res.status(201).json({
      success: true,
      message: 'Todo created successfully (in-memory mode)',
      data: newTodo,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single todo by ID scoped to authenticated user
 * @route   GET /api/todos/:id
 * @access  Private (Protected)
 */
export const getTodoById = async (req, res, next) => {
  try {
    const userId = getUserId(req);
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      res.status(400);
      throw new Error(`Invalid ID format: '${id}' is not a valid MongoDB ObjectId.`);
    }

    if (isDbConnected()) {
      const todo = await Todo.findOne({ _id: id, user: userId });
      if (!todo) {
        res.status(404);
        throw new Error(`Todo with ID '${id}' not found`);
      }
      return res.status(200).json({
        success: true,
        data: todo,
      });
    }

    // In-memory fallback
    const todo = inMemoryTodos.find(
      (t) => (t._id === id || t.id === id) && String(t.user) === userId
    );
    if (!todo) {
      res.status(404);
      throw new Error(`Todo with ID '${id}' not found`);
    }

    return res.status(200).json({
      success: true,
      data: todo,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update a todo by ID scoped to authenticated user
 * @route   PATCH /api/todos/:id
 * @access  Private (Protected)
 */
export const updateTodo = async (req, res, next) => {
  try {
    const userId = getUserId(req);
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      res.status(400);
      throw new Error(`Invalid ID format: '${id}' is not a valid MongoDB ObjectId.`);
    }

    const { title, description, priority, category, tags, dueDate, completed, subtasks } = req.body;

    if (isDbConnected()) {
      const updateData = {};
      if (title !== undefined) updateData.title = title.trim();
      if (description !== undefined) updateData.description = description.trim();
      if (priority !== undefined) updateData.priority = priority.toLowerCase();
      if (category !== undefined) updateData.category = category.trim();
      if (tags !== undefined) updateData.tags = formatTags(tags);
      if (dueDate !== undefined) updateData.dueDate = dueDate ? new Date(dueDate) : null;
      if (completed !== undefined) updateData.completed = Boolean(completed);
      if (subtasks !== undefined) updateData.subtasks = formatSubtasks(subtasks);

      const updatedTodo = await Todo.findOneAndUpdate(
        { _id: id, user: userId },
        { $set: updateData },
        { new: true, runValidators: true }
      );

      if (!updatedTodo) {
        res.status(404);
        throw new Error(`Todo with ID '${id}' not found`);
      }

      emitTodoUpdated(userId, updatedTodo);

      return res.status(200).json({
        success: true,
        message: 'Todo updated successfully',
        data: updatedTodo,
      });
    }

    // In-memory fallback
    const index = inMemoryTodos.findIndex(
      (t) => (t._id === id || t.id === id) && String(t.user) === userId
    );
    if (index === -1) {
      res.status(404);
      throw new Error(`Todo with ID '${id}' not found`);
    }

    const existing = inMemoryTodos[index];
    const updated = {
      ...existing,
      ...(title !== undefined && { title: title.trim() }),
      ...(description !== undefined && { description: description.trim() }),
      ...(priority !== undefined && { priority: priority.toLowerCase() }),
      ...(category !== undefined && { category: category.trim() }),
      ...(tags !== undefined && { tags: formatTags(tags) }),
      ...(dueDate !== undefined && { dueDate: dueDate ? new Date(dueDate).toISOString() : null }),
      ...(completed !== undefined && { completed: Boolean(completed) }),
      ...(subtasks !== undefined && { subtasks: formatSubtasks(subtasks) }),
      updatedAt: new Date().toISOString(),
    };

    inMemoryTodos[index] = updated;
    emitTodoUpdated(userId, updated);

    return res.status(200).json({
      success: true,
      message: 'Todo updated successfully',
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a todo by ID scoped to authenticated user
 * @route   DELETE /api/todos/:id
 * @access  Private (Protected)
 */
export const deleteTodo = async (req, res, next) => {
  try {
    const userId = getUserId(req);
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      res.status(400);
      throw new Error(`Invalid ID format: '${id}' is not a valid MongoDB ObjectId.`);
    }

    if (isDbConnected()) {
      const deletedTodo = await Todo.findOneAndDelete({ _id: id, user: userId });
      if (!deletedTodo) {
        res.status(404);
        throw new Error(`Todo with ID '${id}' not found`);
      }

      emitTodoDeleted(userId, id);

      return res.status(200).json({
        success: true,
        message: 'Todo deleted successfully',
        data: { id: deletedTodo._id },
      });
    }

    // In-memory fallback
    const index = inMemoryTodos.findIndex(
      (t) => (t._id === id || t.id === id) && String(t.user) === userId
    );
    if (index === -1) {
      res.status(404);
      throw new Error(`Todo with ID '${id}' not found`);
    }

    const removed = inMemoryTodos.splice(index, 1)[0];
    emitTodoDeleted(userId, id);

    return res.status(200).json({
      success: true,
      message: 'Todo deleted successfully',
      data: { id: removed._id || removed.id },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Toggle todo completed status scoped to authenticated user
 * @route   PATCH /api/todos/:id/toggle
 * @access  Private (Protected)
 */
export const toggleTodo = async (req, res, next) => {
  try {
    const userId = getUserId(req);
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      res.status(400);
      throw new Error(`Invalid ID format: '${id}' is not a valid MongoDB ObjectId.`);
    }

    if (isDbConnected()) {
      const todo = await Todo.findOne({ _id: id, user: userId });
      if (!todo) {
        res.status(404);
        throw new Error(`Todo with ID '${id}' not found`);
      }

      todo.completed = !todo.completed;
      await todo.save();

      emitTodoToggled(userId, todo);

      return res.status(200).json({
        success: true,
        message: `Todo marked as ${todo.completed ? 'completed' : 'active'}`,
        data: todo,
      });
    }

    // In-memory fallback
    const index = inMemoryTodos.findIndex(
      (t) => (t._id === id || t.id === id) && String(t.user) === userId
    );
    if (index === -1) {
      res.status(404);
      throw new Error(`Todo with ID '${id}' not found`);
    }

    inMemoryTodos[index].completed = !inMemoryTodos[index].completed;
    inMemoryTodos[index].updatedAt = new Date().toISOString();

    emitTodoToggled(userId, inMemoryTodos[index]);

    return res.status(200).json({
      success: true,
      message: `Todo marked as ${inMemoryTodos[index].completed ? 'completed' : 'active'}`,
      data: inMemoryTodos[index],
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Toggle a single subtask's completion status within a todo
 * @route   PATCH /api/todos/:id/subtasks/:subtaskId/toggle
 * @access  Private (Protected)
 */
export const toggleSubtask = async (req, res, next) => {
  try {
    const userId = getUserId(req);
    const { id, subtaskId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      res.status(400);
      throw new Error(`Invalid ID format: '${id}' is not a valid MongoDB ObjectId.`);
    }

    if (isDbConnected()) {
      const todo = await Todo.findOne({ _id: id, user: userId });
      if (!todo) {
        res.status(404);
        throw new Error(`Todo with ID '${id}' not found`);
      }

      const subtask = todo.subtasks.id(subtaskId) || todo.subtasks.find((s) => String(s._id) === subtaskId);
      if (!subtask) {
        res.status(404);
        throw new Error(`Subtask with ID '${subtaskId}' not found`);
      }

      subtask.completed = !subtask.completed;
      await todo.save();

      emitTodoUpdated(userId, todo);

      return res.status(200).json({
        success: true,
        message: `Subtask '${subtask.title}' marked as ${subtask.completed ? 'completed' : 'active'}`,
        data: todo,
      });
    }

    // In-memory fallback
    const todoIndex = inMemoryTodos.findIndex(
      (t) => (t._id === id || t.id === id) && String(t.user) === userId
    );
    if (todoIndex === -1) {
      res.status(404);
      throw new Error(`Todo with ID '${id}' not found`);
    }

    const todo = inMemoryTodos[todoIndex];
    if (!todo.subtasks || !Array.isArray(todo.subtasks)) {
      todo.subtasks = [];
    }

    const subtask = todo.subtasks.find(
      (s) => String(s._id) === subtaskId || String(s.id) === subtaskId
    );
    if (!subtask) {
      res.status(404);
      throw new Error(`Subtask with ID '${subtaskId}' not found`);
    }

    subtask.completed = !subtask.completed;
    todo.updatedAt = new Date().toISOString();

    emitTodoUpdated(userId, todo);

    return res.status(200).json({
      success: true,
      message: `Subtask '${subtask.title}' marked as ${subtask.completed ? 'completed' : 'active'}`,
      data: todo,
    });
  } catch (error) {
    next(error);
  }
};

export default {
  getTodos,
  createTodo,
  getTodoById,
  updateTodo,
  deleteTodo,
  toggleTodo,
  toggleSubtask,
};
