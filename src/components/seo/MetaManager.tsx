import React from 'react';
import { Helmet } from 'react-helmet-async';

interface MetaManagerProps {
  title?: string;
  description?: string;
  activeCount?: number;
  viewName?: string;
}

export const MetaManager: React.FC<MetaManagerProps> = ({
  title,
  description = 'Production-grade offline-first MERN Todo workspace with real-time sync, visual calendar, kanban, and analytics.',
  activeCount,
  viewName,
}) => {
  const dynamicTitle = React.useMemo(() => {
    let prefix = '';
    if (typeof activeCount === 'number' && activeCount > 0) {
      prefix = `(${activeCount}) `;
    }

    if (title) {
      return `${prefix}${title} • TaskFlow`;
    }

    if (viewName) {
      return `${prefix}${viewName} • TaskFlow Workspace`;
    }

    return `${prefix}TaskFlow • Focus & Productivity Workspace`;
  }, [title, activeCount, viewName]);

  const currentUrl = typeof window !== 'undefined' ? window.location.href : 'https://taskflow.workspace';

  return (
    <Helmet>
      {/* HTML Title */}
      <title>{dynamicTitle}</title>
      <meta name="title" content={dynamicTitle} />
      <meta name="description" content={description} />
      <meta
        name="keywords"
        content="todo list, task management, mern stack, offline first, pwa, calendar scheduling, kanban board, productivity analytics, indexeddb, socket.io"
      />
      <meta name="author" content="TaskFlow Workspace" />
      <meta name="robots" content="index, follow" />

      {/* OpenGraph / Facebook */}
      <meta property="og:type" content="website" />
      <meta property="og:url" content={currentUrl} />
      <meta property="og:title" content={dynamicTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content="/pwa-512x512.svg" />
      <meta property="og:site_name" content="TaskFlow Workspace" />

      {/* Twitter Card */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:url" content={currentUrl} />
      <meta name="twitter:title" content={dynamicTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content="/pwa-512x512.svg" />

      {/* Canonical Link */}
      <link rel="canonical" href={currentUrl} />
    </Helmet>
  );
};

export default MetaManager;
