import mongoose from 'mongoose';

const todoSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User is required for each task'],
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: [200, 'Title cannot exceed 200 characters'],
    },
    description: {
      type: String,
      trim: true,
      default: '',
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    completed: {
      type: Boolean,
      default: false,
    },
    priority: {
      type: String,
      enum: {
        values: ['low', 'medium', 'high'],
        message: '{VALUE} is not a valid priority. Allowed: low, medium, high',
      },
      default: 'medium',
      lowercase: true,
    },
    dueDate: {
      type: Date,
      default: null,
    },
    category: {
      type: String,
      trim: true,
      default: 'Work',
      maxlength: [50, 'Category cannot exceed 50 characters'],
    },
    tags: {
      type: [String],
      default: [],
    },
    subtasks: [
      {
        title: {
          type: String,
          required: [true, 'Subtask title is required'],
          trim: true,
          maxlength: [200, 'Subtask title cannot exceed 200 characters'],
        },
        completed: {
          type: Boolean,
          default: false,
        },
      },
    ],
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: function (doc, ret) {
        ret.id = ret._id;
        return ret;
      },
    },
    toObject: {
      virtuals: true,
      transform: function (doc, ret) {
        ret.id = ret._id;
        return ret;
      },
    },
  }
);

// Indexes for query optimization
todoSchema.index({ user: 1, completed: 1, priority: 1, createdAt: -1 });
todoSchema.index({ user: 1, title: 'text', description: 'text' });

const Todo = mongoose.models.Todo || mongoose.model('Todo', todoSchema);

export default Todo;
