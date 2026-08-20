import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { TodoCard } from '../components/todo/TodoCard';
import { Todo } from '../types';

const mockTodo: Todo = {
  _id: 'test-todo-1',
  title: 'Deploy Sprint 15 to Production',
  description: 'Setup CI/CD and Docker compose container orchestration',
  completed: false,
  priority: 'high',
  category: 'Work',
  tags: ['devops', 'release'],
  dueDate: '2026-08-30T12:00:00.000Z',
  subtasks: [
    { _id: 'st-1', title: 'Write unit tests', completed: true },
    { _id: 'st-2', title: 'Build Dockerfile', completed: false },
  ],
  createdAt: '2026-08-19T00:00:00.000Z',
  updatedAt: '2026-08-19T00:00:00.000Z',
};

describe('TodoCard Component', () => {
  it('renders task title, category, priority, and description correctly', () => {
    const handleToggle = vi.fn();
    const handleEdit = vi.fn();
    const handleDelete = vi.fn();

    render(
      <TodoCard
        todo={mockTodo}
        onToggle={handleToggle}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />
    );

    expect(screen.getByText('Deploy Sprint 15 to Production')).toBeInTheDocument();
    expect(screen.getByText('Work')).toBeInTheDocument();
    expect(screen.getByText('High')).toBeInTheDocument();
    expect(screen.getByText('Setup CI/CD and Docker compose container orchestration')).toBeInTheDocument();
  });

  it('triggers onToggle when completion checkbox button is clicked', () => {
    const handleToggle = vi.fn();
    const handleEdit = vi.fn();
    const handleDelete = vi.fn();

    render(
      <TodoCard
        todo={mockTodo}
        onToggle={handleToggle}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />
    );

    const toggleBtn = screen.getByRole('button', { name: /mark task as completed/i });
    fireEvent.click(toggleBtn);
    expect(handleToggle).toHaveBeenCalledWith('test-todo-1');
  });

  it('triggers onEdit when edit action is clicked', () => {
    const handleToggle = vi.fn();
    const handleEdit = vi.fn();
    const handleDelete = vi.fn();

    render(
      <TodoCard
        todo={mockTodo}
        onToggle={handleToggle}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />
    );

    const editBtn = screen.getByTitle(/edit task/i);
    fireEvent.click(editBtn);
    expect(handleEdit).toHaveBeenCalledWith(mockTodo);
  });

  it('triggers onDelete when delete action is clicked', () => {
    const handleToggle = vi.fn();
    const handleEdit = vi.fn();
    const handleDelete = vi.fn();

    render(
      <TodoCard
        todo={mockTodo}
        onToggle={handleToggle}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />
    );

    const deleteBtn = screen.getByTitle(/delete task/i);
    fireEvent.click(deleteBtn);
    expect(handleDelete).toHaveBeenCalledWith('test-todo-1');
  });

  it('displays subtask progress count and expands subtask list on click', () => {
    const handleToggle = vi.fn();
    const handleEdit = vi.fn();
    const handleDelete = vi.fn();
    const handleToggleSubtask = vi.fn();

    render(
      <TodoCard
        todo={mockTodo}
        onToggle={handleToggle}
        onEdit={handleEdit}
        onDelete={handleDelete}
        onToggleSubtask={handleToggleSubtask}
      />
    );

    // Subtask progress button contains '1' and '2'
    const expandBtn = screen.getByTitle('Toggle checklist view');
    expect(expandBtn.textContent).toContain('1');
    expect(expandBtn.textContent).toContain('2');

    // Click subtask progress pill to expand checklist
    fireEvent.click(expandBtn);

    expect(screen.getByText('Write unit tests')).toBeInTheDocument();
    expect(screen.getByText('Build Dockerfile')).toBeInTheDocument();
  });
});
