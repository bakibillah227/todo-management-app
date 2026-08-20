import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { HeaderBar } from '../components/todo/HeaderBar';

describe('HeaderBar Component', () => {
  it('renders search input and responds to user typing', () => {
    const handleSearchChange = vi.fn();
    const handlePriorityChange = vi.fn();
    const handleCategoryChange = vi.fn();
    const handleTagChange = vi.fn();
    const handleSortChange = vi.fn();
    const handleViewModeChange = vi.fn();
    const handleOpenCreate = vi.fn();
    const handleResetFilters = vi.fn();

    render(
      <HeaderBar
        search=""
        onSearchChange={handleSearchChange}
        priority="all"
        onPriorityChange={handlePriorityChange}
        category="all"
        onCategoryChange={handleCategoryChange}
        tag=""
        onTagChange={handleTagChange}
        sort="newest"
        onSortChange={handleSortChange}
        viewMode="list"
        onViewModeChange={handleViewModeChange}
        onOpenCreate={handleOpenCreate}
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
        category="all"
        onCategoryChange={vi.fn()}
        tag=""
        onTagChange={vi.fn()}
        sort="newest"
        onSortChange={vi.fn()}
        viewMode="list"
        onViewModeChange={handleViewModeChange}
        onOpenCreate={vi.fn()}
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

  it('triggers onOpenCreate when quick action button is clicked', () => {
    const handleOpenCreate = vi.fn();

    render(
      <HeaderBar
        search=""
        onSearchChange={vi.fn()}
        priority="all"
        onPriorityChange={vi.fn()}
        category="all"
        onCategoryChange={vi.fn()}
        tag=""
        onTagChange={vi.fn()}
        sort="newest"
        onSortChange={vi.fn()}
        viewMode="list"
        onViewModeChange={vi.fn()}
        onOpenCreate={handleOpenCreate}
        onResetFilters={vi.fn()}
        hasActiveFilters={false}
      />
    );

    const createBtn = screen.getByRole('button', { name: /new task/i });
    fireEvent.click(createBtn);
    expect(handleOpenCreate).toHaveBeenCalled();
  });
});
