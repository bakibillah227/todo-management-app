import { useEffect, useRef } from 'react';

const FOCUSABLE_SELECTOR =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export const useFocusTrap = <T extends HTMLElement>(active: boolean) => {
  const ref = useRef<T | null>(null);

  useEffect(() => {
    if (!active) return;

    const node = ref.current;
    if (!node) return;

    const getFocusable = (): HTMLElement[] =>
      Array.from(node.querySelectorAll(FOCUSABLE_SELECTOR)).filter(
        (el): el is HTMLElement =>
          el instanceof HTMLElement && el.getAttribute('aria-hidden') !== 'true'
      );

    const previouslyFocused = document.activeElement as HTMLElement | null;

    const focusables = getFocusable();
    if (focusables.length > 0) {
      focusables[0].focus();
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return;
      const items = getFocusable();
      if (items.length === 0) return;

      const first = items[0];
      const last = items[items.length - 1];
      const current = document.activeElement as HTMLElement;

      if (e.shiftKey) {
        if (current === first || !node.contains(current)) {
          e.preventDefault();
          last.focus();
        }
      } else if (current === last || !node.contains(current)) {
        e.preventDefault();
        first.focus();
      }
    };

    node.addEventListener('keydown', handleKeyDown);
    return () => {
      node.removeEventListener('keydown', handleKeyDown);
      if (previouslyFocused && typeof previouslyFocused.focus === 'function') {
        previouslyFocused.focus();
      }
    };
  }, [active]);

  return ref;
};

export default useFocusTrap;