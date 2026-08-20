import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { TodoModal } from '../components/todo/TodoModal';

describe('TodoModal Component', () => {
  it('displays a validation error when attempting to submit with an empty title', async () => {
    const handleSubmit = vi.fn().mockResolvedValue(undefined);
    const handleClose = vi.fn();

    render(
      <TodoModal
        isOpen={true}
        onClose={handleClose}
        onSubmit={handleSubmit}
        isSubmitting={false}
      />
    );

    // Click Save/Submit button with empty title
    const submitBtn = screen.getByRole('button', { name: /create task/i });
    fireEvent.click(submitBtn);

    expect(await screen.findByText(/please provide a task title/i)).toBeInTheDocument();
    expect(handleSubmit).not.toHaveBeenCalled();
  });

  it('allows filling title, description, adding a subtask, and submitting valid form data', async () => {
    const handleSubmit = vi.fn().mockResolvedValue(undefined);
    const handleClose = vi.fn();

    render(
      <TodoModal
        isOpen={true}
        onClose={handleClose}
        onSubmit={handleSubmit}
        isSubmitting={false}
      />
    );

    // Fill Title
    const titleInput = screen.getByLabelText(/task title/i);
    fireEvent.change(titleInput, { target: { value: 'Production Verification' } });

    // Fill Description
    const descInput = screen.getByPlaceholderText(/add context or notes for this task/i);
    fireEvent.change(descInput, { target: { value: 'Ensure 100% test pass rate' } });

    // Add a subtask
    const subtaskInput = screen.getByPlaceholderText(/add a checklist item/i);
    fireEvent.change(subtaskInput, { target: { value: 'Run Vitest' } });

    const addSubtaskBtn = screen.getByRole('button', { name: /add/i });
    fireEvent.click(addSubtaskBtn);

    expect(screen.getByText('Run Vitest')).toBeInTheDocument();

    // Submit form
    const submitBtn = screen.getByRole('button', { name: /create task/i });
    fireEvent.click(submitBtn);

    await waitFor(() => {
      expect(handleSubmit).toHaveBeenCalledWith(
        expect.objectContaining({
          title: 'Production Verification',
          description: 'Ensure 100% test pass rate',
          priority: 'medium',
          category: 'Work',
          subtasks: expect.arrayContaining([
            expect.objectContaining({
              title: 'Run Vitest',
              completed: false,
            }),
          ]),
        })
      );
    });
  });
});
