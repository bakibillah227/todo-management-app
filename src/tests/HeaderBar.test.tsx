import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { HeaderBar } from '../components/todo/HeaderBar';

describe('HeaderBar Component', () => {
  it('renders search input and responds to user typing', () => {
    const handleSearchChange = vi.fn();
    const handlePriorityChange = vi.fn();
    const handleSortChange = vi.fn();
    const handleViewModeChange = vi.fn();
    const handleResetFilters = vi.fn();

    render(
      <HeaderBar
        search=""
        onSearchChange={handleSearchChange}
        priority="all"
        onPriorityChange={handlePriorityChange}
        sort="newest"
        onSortChange={handleSortChange}
        viewMode="list"
        onViewModeChange={handleViewModeChange}
        onResetFilters={handleResetFilters}
        hasActiveFilters={false}
      />
    );

    const searchInput = screen.getByPlaceholderText(/search tasks/i);
    expect(searchInput).toBeInTheDocument();

    fireEvent.change(searchInput, { target: { value: 'Kubernetes' } });
    expect(handleSearchChange).toHaveBeenCalledWith('Kubernetes');
  });

  it('triggers view mode switching when segmented buttons are clicked', () => {
    const handleViewModeChange = vi.fn();

    render(
      <HeaderBar
        search=""
        onSearchChange={vi.fn()}
        priority="all"
        onPriorityChange={vi.fn()}
        sort="newest"
        onSortChange={vi.fn()}
        viewMode="list"
        onViewModeChange={handleViewModeChange}
        onResetFilters={vi.fn()}
        hasActiveFilters={false}
      />
    );

    const kanbanBtn = screen.getByRole('button', { name: /board/i });
    fireEvent.click(kanbanBtn);
    expect(handleViewModeChange).toHaveBeenCalledWith('kanban');

    const calendarBtn = screen.getByRole('button', { name: /calendar/i });
    fireEvent.click(calendarBtn);
    expect(handleViewModeChange).toHaveBeenCalledWith('calendar');
  });
});
