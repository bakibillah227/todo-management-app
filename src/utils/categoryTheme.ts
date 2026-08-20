import { Category, Priority } from '../types';

export interface CategoryTheme {
  id: string;
  label: string;
  dotColor: string; // Tailwind class for small dot
  dotHex: string; // Hex color for canvas/custom styles
  pillBg: string;
  pillText: string;
  pillBorder: string;
  stickyColor: 'yellow' | 'blue' | 'pink' | 'green' | 'lavender';
}

export const CATEGORY_THEMES: Record<string, CategoryTheme> = {
  Work: {
    id: 'Work',
    label: 'Work',
    dotColor: 'bg-indigo-400',
    dotHex: '#818CF8',
    pillBg: 'bg-indigo-50/80',
    pillText: 'text-indigo-700',
    pillBorder: 'border-indigo-200/70',
    stickyColor: 'blue',
  },
  Personal: {
    id: 'Personal',
    label: 'Personal',
    dotColor: 'bg-emerald-400',
    dotHex: '#34D399',
    pillBg: 'bg-emerald-50/80',
    pillText: 'text-emerald-700',
    pillBorder: 'border-emerald-200/70',
    stickyColor: 'green',
  },
  Study: {
    id: 'Study',
    label: 'Study',
    dotColor: 'bg-purple-400',
    dotHex: '#A78BFA',
    pillBg: 'bg-purple-50/80',
    pillText: 'text-purple-700',
    pillBorder: 'border-purple-200/70',
    stickyColor: 'lavender',
  },
  Finance: {
    id: 'Finance',
    label: 'Finance',
    dotColor: 'bg-amber-400',
    dotHex: '#FBBF24',
    pillBg: 'bg-amber-50/80',
    pillText: 'text-amber-700',
    pillBorder: 'border-amber-200/70',
    stickyColor: 'yellow',
  },
  General: {
    id: 'General',
    label: 'General',
    dotColor: 'bg-neutral-400',
    dotHex: '#9CA3AF',
    pillBg: 'bg-neutral-100',
    pillText: 'text-neutral-700',
    pillBorder: 'border-neutral-200/80',
    stickyColor: 'pink',
  },
};

export const getCategoryTheme = (category?: string | null): CategoryTheme => {
  if (!category || !CATEGORY_THEMES[category]) {
    return CATEGORY_THEMES.General;
  }
  return CATEGORY_THEMES[category];
};

export const STICKY_COLOR_PALETTES = {
  yellow: {
    name: 'Soft Yellow',
    bg: 'bg-[#FEF9C3]',
    border: 'border-[#FEF08A]',
    hoverBorder: 'hover:border-[#FDE047]',
    headerBorder: 'border-amber-200/60',
    text: 'text-amber-950',
    subtext: 'text-amber-800/80',
    badge: 'bg-amber-100/90 text-amber-800 border-amber-200/70',
    pin: 'bg-amber-400',
    checkbox: 'border-amber-400 hover:border-amber-600 text-amber-900',
  },
  blue: {
    name: 'Soft Blue',
    bg: 'bg-[#E0F2FE]',
    border: 'border-[#BAE6FD]',
    hoverBorder: 'hover:border-[#7DD3FC]',
    headerBorder: 'border-sky-200/60',
    text: 'text-sky-950',
    subtext: 'text-sky-800/80',
    badge: 'bg-sky-100/90 text-sky-800 border-sky-200/70',
    pin: 'bg-sky-400',
    checkbox: 'border-sky-400 hover:border-sky-600 text-sky-900',
  },
  pink: {
    name: 'Soft Pink',
    bg: 'bg-[#FCE7F3]',
    border: 'border-[#FBCFE8]',
    hoverBorder: 'hover:border-[#F9A8D4]',
    headerBorder: 'border-pink-200/60',
    text: 'text-pink-950',
    subtext: 'text-pink-800/80',
    badge: 'bg-pink-100/90 text-pink-800 border-pink-200/70',
    pin: 'bg-pink-400',
    checkbox: 'border-pink-400 hover:border-pink-600 text-pink-900',
  },
  green: {
    name: 'Soft Green',
    bg: 'bg-[#DCFCE7]',
    border: 'border-[#BBF7D0]',
    hoverBorder: 'hover:border-[#86EFAC]',
    headerBorder: 'border-emerald-200/60',
    text: 'text-emerald-950',
    subtext: 'text-emerald-800/80',
    badge: 'bg-emerald-100/90 text-emerald-800 border-emerald-200/70',
    pin: 'bg-emerald-400',
    checkbox: 'border-emerald-400 hover:border-emerald-600 text-emerald-900',
  },
  lavender: {
    name: 'Soft Lavender',
    bg: 'bg-[#F3E8FF]',
    border: 'border-[#E9D5FF]',
    hoverBorder: 'hover:border-[#D8B4FE]',
    headerBorder: 'border-purple-200/60',
    text: 'text-purple-950',
    subtext: 'text-purple-800/80',
    badge: 'bg-purple-100/90 text-purple-800 border-purple-200/70',
    pin: 'bg-purple-400',
    checkbox: 'border-purple-400 hover:border-purple-600 text-purple-900',
  },
};
