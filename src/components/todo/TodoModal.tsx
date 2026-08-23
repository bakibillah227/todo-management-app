import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  Calendar,
  Flag,
  AlignLeft,
  CheckCircle2,
  AlertCircle,
  ListChecks,
  Plus,
  Trash2,
  ChevronUp,
  ChevronDown,
  Check,
  Tag,
  Bookmark,
  ChevronRight,
} from 'lucide-react';
import { Todo, Priority, Subtask } from '../../types';
import { useFocusTrap } from '../../hooks/useFocusTrap';

interface TodoModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (formData: {
    title: string;
    description: string;
    priority: Priority;
    category: string;
    tags: string[];
    dueDate: string | null;
    completed?: boolean;
    subtasks?: Subtask[];
  }) => Promise<void>;
  initialData?: Todo | null;
  isSubmitting: boolean;
}

const CATEGORIES: { name: string; dot: string }[] = [
  { name: 'Work', dot: 'bg-indigo-400' },
  { name: 'Personal', dot: 'bg-emerald-400' },
  { name: 'Study', dot: 'bg-purple-400' },
  { name: 'Finance', dot: 'bg-amber-400' },
  { name: 'General', dot: 'bg-neutral-400' },
];

export const TodoModal: React.FC<TodoModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  initialData,
  isSubmitting,
}) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<Priority>('medium');
  const [category, setCategory] = useState<string>('Work');
  const [tags, setTags] = useState<string[]>([]);
  const [newTagInput, setNewTagInput] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [completed, setCompleted] = useState(false);
  const [subtasks, setSubtasks] = useState<Subtask[]>([]);
  const [newSubtaskTitle, setNewSubtaskTitle] = useState('');
  const [error, setError] = useState<string | null>(null);

  // Progressive disclosure states (default open in creation for direct input, can toggle)
  const [showAdvanced, setShowAdvanced] = useState(true);

  useEffect(() => {
    if (initialData) {
      setTitle(initialData.title || '');
      setDescription(initialData.description || '');
      setPriority((initialData.priority as Priority) || 'medium');
      setCategory(initialData.category || 'Work');
      setTags(Array.isArray(initialData.tags) ? [...initialData.tags] : []);
      setCompleted(Boolean(initialData.completed));
      setSubtasks(
        initialData.subtasks && Array.isArray(initialData.subtasks)
          ? initialData.subtasks.map((st) => ({
              _id: st._id || st.id || Math.random().toString(36).substring(2),
              id: st.id || st._id,
              title: st.title,
              completed: Boolean(st.completed),
            }))
          : []
      );
      if (initialData.dueDate) {
        const d = new Date(initialData.dueDate);
        if (!isNaN(d.getTime())) {
          setDueDate(d.toISOString().split('T')[0]);
        } else {
          setDueDate('');
        }
      } else {
        setDueDate('');
      }
      setShowAdvanced(true);
    } else {
      setTitle('');
      setDescription('');
      setPriority('medium');
      setCategory('Work');
      setTags([]);
      setDueDate('');
      setCompleted(false);
      setSubtasks([]);
      setShowAdvanced(true);
    }
    setNewTagInput('');
    setNewSubtaskTitle('');
    setError(null);
  }, [initialData, isOpen]);

  // Add tag
  const handleAddTag = () => {
    const trimmed = newTagInput.trim().replace(/^#/, '');
    if (!trimmed) return;
    if (!tags.includes(trimmed)) {
      setTags((prev) => [...prev, trimmed]);
    }
    setNewTagInput('');
  };

  // Remove tag
  const handleRemoveTag = (tagToRemove: string) => {
    setTags((prev) => prev.filter((t) => t !== tagToRemove));
  };

  // Add subtask
  const handleAddSubtask = () => {
    const trimmed = newSubtaskTitle.trim();
    if (!trimmed) return;
    const newSt: Subtask = {
      _id: `temp_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      title: trimmed,
      completed: false,
    };
    setSubtasks((prev) => [...prev, newSt]);
    setNewSubtaskTitle('');
  };

  // Toggle subtask in form
  const handleToggleSubtask = (idx: number) => {
    setSubtasks((prev) =>
      prev.map((st, i) => (i === idx ? { ...st, completed: !st.completed } : st))
    );
  };

  // Remove subtask
  const handleRemoveSubtask = (idx: number) => {
    setSubtasks((prev) => prev.filter((_, i) => i !== idx));
  };

  // Move subtask up
  const handleMoveUp = (idx: number) => {
    if (idx === 0) return;
    setSubtasks((prev) => {
      const copy = [...prev];
      const temp = copy[idx - 1];
      copy[idx - 1] = copy[idx];
      copy[idx] = temp;
      return copy;
    });
  };

  // Move subtask down
  const handleMoveDown = (idx: number) => {
    if (idx === subtasks.length - 1) return;
    setSubtasks((prev) => {
      const copy = [...prev];
      const temp = copy[idx + 1];
      copy[idx + 1] = copy[idx];
      copy[idx] = temp;
      return copy;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Please provide a task title.');
      return;
    }

    try {
      setError(null);
      await onSubmit({
        title: title.trim(),
        description: description.trim(),
        priority,
        category,
        tags,
        dueDate: dueDate ? new Date(`${dueDate}T12:00:00.000Z`).toISOString() : null,
        completed,
        subtasks,
      });
      onClose();
    } catch (err: any) {
      setError(err.message || 'Failed to save task');
    }
  };

  const priorityOptions: { value: Priority; label: string }[] = [
    { value: 'low', label: 'Low' },
    { value: 'medium', label: 'Medium' },
    { value: 'high', label: 'High' },
  ];

  const completedSubtasksCount = subtasks.filter((s) => s.completed).length;

  const dialogRef = useFocusTrap<HTMLDivElement>(isOpen);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="fixed inset-0 bg-neutral-900/30 backdrop-blur-xs"
            onClick={onClose}
          />

          {/* Modal Container */}
          <motion.div
            initial={{ opacity: 0, scale: 0.98, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98, y: 8 }}
            transition={{ duration: 0.15, ease: 'easeOut' }}
            id="todo-modal-container"
            role="dialog"
            aria-modal="true"
            aria-label={initialData ? 'Edit task' : 'New task'}
            ref={dialogRef}
            className="relative bg-white rounded-xl border border-neutral-200/90 shadow-xl max-w-lg w-full max-h-[90vh] flex flex-col z-10 my-6 overflow-hidden"
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-neutral-100 flex-shrink-0">
              <div>
                <h2 className="text-sm font-medium text-neutral-900">
                  {initialData ? 'Edit Task' : 'New Task'}
                </h2>
                <p className="text-xs text-neutral-400 font-normal">
                  {initialData ? 'Update details, checklist or deadline' : 'Define what needs to get done'}
                </p>
              </div>
              <button
                id="close-todo-modal-button"
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-lg text-neutral-400 hover:text-neutral-700 hover:bg-neutral-100 transition-colors cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body Form */}
            <form noValidate onSubmit={handleSubmit} className="p-5 space-y-4 overflow-y-auto flex-1 text-xs">
              {error && (
                <div className="p-2.5 text-xs bg-rose-50 border border-rose-200/70 text-rose-700 rounded-lg flex items-center gap-2">
                  <AlertCircle className="w-3.5 h-3.5 text-rose-600 flex-shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {/* Title input */}
              <div>
                <label htmlFor="todo-modal-title" className="block text-xs font-normal text-neutral-700 mb-1">
                  Task Title <span className="text-rose-500">*</span>
                </label>
                <input
                  id="todo-modal-title"
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="What needs to get done?"
                  className="w-full px-3.5 py-2.5 text-sm bg-neutral-50/50 border border-neutral-200/80 rounded-lg focus-visible:ring-1 focus-visible:ring-neutral-900 focus-visible:outline-none focus:bg-white text-neutral-900 placeholder-neutral-400 transition-colors font-normal"
                  autoFocus
                />
              </div>

              {/* Category & Priority in a balanced row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Category Selector */}
                <div>
                  <label className="block text-xs font-normal text-neutral-700 mb-1 flex items-center gap-1">
                    <Bookmark className="w-3 h-3 text-neutral-400" />
                    List / Category
                  </label>
                  <div className="flex flex-wrap gap-1">
                    {CATEGORIES.map((cat) => {
                      const isSelected = category.toLowerCase() === cat.name.toLowerCase();
                      return (
                        <button
                          key={cat.name}
                          type="button"
                          onClick={() => setCategory(cat.name)}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs transition-colors cursor-pointer border ${
                            isSelected
                              ? 'bg-neutral-900 text-white border-neutral-900 font-medium'
                              : 'bg-neutral-50/80 border-neutral-200/80 text-neutral-600 hover:bg-neutral-100'
                          }`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${cat.dot}`} />
                          <span>{cat.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Priority Selection */}
                <div>
                  <label className="block text-xs font-normal text-neutral-700 mb-1 flex items-center gap-1">
                    <Flag className="w-3 h-3 text-neutral-400" />
                    Priority
                  </label>
                  <div className="grid grid-cols-3 gap-1">
                    {priorityOptions.map((opt) => {
                      const isSelected = priority === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => setPriority(opt.value)}
                          className={`py-1 px-1.5 rounded-lg text-xs text-center border transition-colors cursor-pointer ${
                            isSelected
                              ? 'bg-neutral-900 text-white border-neutral-900 font-medium'
                              : 'bg-neutral-50/80 border-neutral-200/80 text-neutral-600 hover:bg-neutral-100'
                          }`}
                        >
                          <span>{opt.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Due Date picker */}
              <div>
                <label htmlFor="todo-modal-duedate" className="block text-xs font-normal text-neutral-700 mb-1 flex items-center gap-1">
                  <Calendar className="w-3 h-3 text-neutral-400" />
                  Due Date
                </label>
                <input
                  id="todo-modal-duedate"
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-neutral-50/50 border border-neutral-200/80 rounded-lg focus-visible:ring-1 focus-visible:ring-neutral-900 focus-visible:outline-none focus:bg-white text-neutral-800"
                />
              </div>

              {/* Progressive Disclosure Toggle for Advanced Details */}
              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => setShowAdvanced(!showAdvanced)}
                  className="flex items-center gap-1 text-xs text-neutral-500 hover:text-neutral-900 transition-colors cursor-pointer py-1 font-medium select-none"
                >
                  <ChevronRight
                    className={`w-3.5 h-3.5 text-neutral-400 transition-transform duration-150 ${
                      showAdvanced ? 'rotate-90' : ''
                    }`}
                  />
                  <span>{showAdvanced ? 'Hide extra details' : 'More options (notes, checklist, tags)'}</span>
                </button>
              </div>

              {/* Advanced Fields: Notes, Tags, Checklist */}
              <AnimatePresence>
                {showAdvanced && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.15 }}
                    className="space-y-4 pt-1"
                  >
                    {/* Description input */}
                    <div>
                      <label htmlFor="todo-modal-desc" className="block text-xs font-normal text-neutral-700 mb-1 flex items-center gap-1">
                        <AlignLeft className="w-3 h-3 text-neutral-400" />
                        Notes & Context
                      </label>
                      <textarea
                        id="todo-modal-desc"
                        rows={2}
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Add context or notes for this task..."
                          className="w-full px-3 py-2 text-xs bg-neutral-50/50 border border-neutral-200/80 rounded-lg focus-visible:ring-1 focus-visible:ring-neutral-900 focus-visible:outline-none focus:bg-white text-neutral-900 placeholder-neutral-400 resize-none transition-colors"
                      />
                    </div>

                    {/* Subtasks Checklist Section */}
                    <div className="bg-neutral-50/60 p-3 rounded-xl border border-neutral-200/70 space-y-2.5">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5 text-xs font-medium text-neutral-800">
                          <ListChecks className="w-3.5 h-3.5 text-neutral-500" />
                          <span>Checklist</span>
                        </div>
                        {subtasks.length > 0 && (
                          <span className="text-[10px] text-neutral-500 font-normal">
                            {completedSubtasksCount}/{subtasks.length} done
                          </span>
                        )}
                      </div>

                      {/* Subtask input bar */}
                      <div className="flex gap-1.5">
                        <input
                          id="new-subtask-input"
                          type="text"
                          value={newSubtaskTitle}
                          onChange={(e) => setNewSubtaskTitle(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              handleAddSubtask();
                            }
                          }}
                          placeholder="Add a checklist item (press Enter)..."
                          className="flex-1 px-3 py-1.5 text-xs bg-white border border-neutral-200/80 rounded-lg focus-visible:ring-1 focus-visible:ring-neutral-900 focus-visible:outline-none text-neutral-900 placeholder-neutral-400"
                        />
                        <button
                          type="button"
                          onClick={handleAddSubtask}
                          disabled={!newSubtaskTitle.trim()}
                          className="px-3 py-1.5 bg-neutral-100 hover:bg-neutral-200 disabled:opacity-40 text-neutral-700 rounded-lg text-xs font-normal border border-neutral-200/80 transition-colors cursor-pointer flex items-center gap-1"
                        >
                          <Plus className="w-3 h-3" />
                          <span>Add</span>
                        </button>
                      </div>

                      {/* Subtask list */}
                      {subtasks.length > 0 && (
                        <div className="space-y-1 pt-0.5 max-h-40 overflow-y-auto pr-1">
                          {subtasks.map((st, idx) => (
                            <div
                              key={st._id || idx}
                              className="flex items-center gap-2 p-1.5 bg-white rounded-lg border border-neutral-200/70 text-xs hover:border-neutral-300 transition-colors"
                            >
                              <button
                                type="button"
                                onClick={() => handleToggleSubtask(idx)}
                                aria-label={st.completed ? `Mark subtask "${st.title}" as incomplete` : `Mark subtask "${st.title}" as completed`}
                                className={`w-3.5 h-3.5 rounded border flex items-center justify-center flex-shrink-0 transition-colors cursor-pointer ${
                                  st.completed
                                    ? 'bg-neutral-900 border-neutral-900 text-white'
                                    : 'border-neutral-300 hover:border-neutral-600 bg-white'
                                }`}
                              >
                                {st.completed && <Check className="w-2.5 h-2.5 stroke-[2.5]" />}
                              </button>

                              <span
                                className={`flex-1 truncate text-xs ${
                                  st.completed ? 'line-through text-neutral-400' : 'text-neutral-800'
                                }`}
                              >
                                {st.title}
                              </span>

                              {/* Reordering & Delete Controls */}
                              <div className="flex items-center gap-0.5 text-neutral-400">
                                <button
                                  type="button"
                                  onClick={() => handleMoveUp(idx)}
                                  disabled={idx === 0}
                                  className="p-0.5 hover:text-neutral-700 disabled:opacity-30 cursor-pointer"
                                  title="Move up"
                                >
                                  <ChevronUp className="w-3 h-3" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleMoveDown(idx)}
                                  disabled={idx === subtasks.length - 1}
                                  className="p-0.5 hover:text-neutral-700 disabled:opacity-30 cursor-pointer"
                                  title="Move down"
                                >
                                  <ChevronDown className="w-3 h-3" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleRemoveSubtask(idx)}
                                  className="p-0.5 hover:text-rose-600 cursor-pointer"
                                  title="Remove item"
                                >
                                  <Trash2 className="w-3 h-3" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Tags Input & Badges */}
                    <div>
                      <label className="block text-xs font-normal text-neutral-700 mb-1 flex items-center gap-1">
                        <Tag className="w-3 h-3 text-neutral-400" />
                        Tags
                      </label>
                      <div className="flex gap-1.5 mb-1.5">
                        <input
                          id="new-tag-input"
                          type="text"
                          value={newTagInput}
                          onChange={(e) => setNewTagInput(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              handleAddTag();
                            }
                          }}
                          placeholder="Add tag and press Enter..."
                          className="flex-1 px-3 py-1.5 text-xs bg-neutral-50/50 border border-neutral-200/80 rounded-lg focus-visible:ring-1 focus-visible:ring-neutral-900 focus-visible:outline-none focus:bg-white text-neutral-900 placeholder-neutral-400"
                        />
                        <button
                          type="button"
                          onClick={handleAddTag}
                          disabled={!newTagInput.trim()}
                          aria-label="Tag"
                          className="px-3 py-1.5 bg-neutral-100 hover:bg-neutral-200 disabled:opacity-40 text-neutral-700 rounded-lg text-xs font-normal border border-neutral-200/80 transition-colors cursor-pointer flex items-center gap-1"
                        >
                          <Plus className="w-3 h-3" />
                          <span>Tag</span>
                        </button>
                      </div>

                      {/* Render tag chips */}
                      {tags.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {tags.map((t) => (
                            <span
                              key={t}
                              className="inline-flex items-center gap-1 px-2 py-0.5 bg-neutral-100 text-neutral-700 rounded-md text-[11px] font-normal border border-neutral-200/80"
                            >
                              <span>#{t}</span>
                              <button
                                type="button"
                                onClick={() => handleRemoveTag(t)}
                                aria-label={`Remove tag ${t}`}
                                className="text-neutral-400 hover:text-neutral-700 transition-colors cursor-pointer"
                              >
                                <X className="w-2.5 h-2.5" />
                              </button>
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Completion checkbox if editing */}
              {initialData && (
                <div className="pt-2 border-t border-neutral-100 flex items-center gap-2">
                  <input
                    id="todo-modal-completed-checkbox"
                    type="checkbox"
                    checked={completed}
                    onChange={(e) => setCompleted(e.target.checked)}
                    className="w-3.5 h-3.5 rounded border-neutral-300 text-neutral-900 focus-visible:ring-1 focus-visible:ring-neutral-900 cursor-pointer"
                  />
                  <label htmlFor="todo-modal-completed-checkbox" className="text-xs text-neutral-700 cursor-pointer font-normal">
                    Mark task as completed
                  </label>
                </div>
              )}

              {/* Modal Actions */}
              <div className="flex items-center justify-end gap-2 pt-3 border-t border-neutral-100">
                <button
                  id="cancel-todo-modal-button"
                  type="button"
                  onClick={onClose}
                  className="px-3.5 py-2 text-xs font-normal text-neutral-600 hover:bg-neutral-100 rounded-lg transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  id="submit-todo-modal-button"
                  type="submit"
                  disabled={isSubmitting}
                  aria-label={initialData ? 'Update Task' : 'Create Task'}
                  className="px-4 py-2 text-xs font-medium bg-neutral-900 hover:bg-neutral-800 text-white rounded-lg transition-colors flex items-center gap-1.5 shadow-2xs disabled:opacity-50 cursor-pointer"
                >
                  {isSubmitting ? (
                    <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  )}
                  <span>{isSubmitting ? 'Saving...' : initialData ? 'Update Task' : 'Create Task'}</span>
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default TodoModal;
