import { useEffect } from 'react';

interface KeyboardShortcutHandlers {
  onNewTask?: () => void;
  onEscape?: () => void;
  onFocusSearch?: () => void;
  onToggleHelp?: () => void;
}

export const useKeyboardShortcuts = ({
  onNewTask,
  onEscape,
  onFocusSearch,
  onToggleHelp,
}: KeyboardShortcutHandlers) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const isMac = navigator.platform.toUpperCase().indexOf('MAC') >= 0;
      const isCmdOrCtrl = isMac ? e.metaKey : e.ctrlKey;
      const activeElement = document.activeElement;
      const isInputActive =
        activeElement?.tagName === 'INPUT' ||
        activeElement?.tagName === 'TEXTAREA' ||
        activeElement?.tagName === 'SELECT' ||
        (activeElement as HTMLElement)?.isContentEditable;

      // 1. Esc: Close open modal / drawer
      if (e.key === 'Escape') {
        if (onEscape) {
          onEscape();
        }
        return;
      }

      // 2. Cmd/Ctrl + K or Cmd/Ctrl + N: Open "New Task" modal
      if (isCmdOrCtrl && (e.key.toLowerCase() === 'k' || e.key.toLowerCase() === 'n')) {
        e.preventDefault();
        if (onNewTask) {
          onNewTask();
        }
        return;
      }

      // 3. /: Focus search input (only when not already in an input)
      if (e.key === '/' && !isInputActive && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        if (onFocusSearch) {
          onFocusSearch();
        }
        return;
      }

      // 4. ?: Open shortcut guide
      if (e.key === '?' && !isInputActive && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        if (onToggleHelp) {
          onToggleHelp();
        }
        return;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onNewTask, onEscape, onFocusSearch, onToggleHelp]);
};

export default useKeyboardShortcuts;
