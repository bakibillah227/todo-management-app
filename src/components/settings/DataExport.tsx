import React, { useState } from 'react';
import {
  Download,
  FileJson,
  FileSpreadsheet,
  FileText,
  CheckCircle2,
  Filter,
  Calendar,
  Layers,
  Sparkles,
} from 'lucide-react';
import { Todo } from '../../types';
import { useToast } from '../../context/ToastContext';

interface DataExportProps {
  todos: Todo[];
  filteredTodos?: Todo[];
  onClose?: () => void;
}

type ExportScope = 'all' | 'filtered' | 'active' | 'completed';
type ExportFormat = 'json' | 'csv' | 'markdown';

export const DataExport: React.FC<DataExportProps> = ({
  todos,
  filteredTodos = [],
  onClose,
}) => {
  const { showToast } = useToast();
  const [scope, setScope] = useState<ExportScope>('all');
  const [format, setFormat] = useState<ExportFormat>('json');
  const [isExporting, setIsExporting] = useState<boolean>(false);

  // Compute selected data based on scope
  const targetTodos = React.useMemo(() => {
    switch (scope) {
      case 'filtered':
        return filteredTodos.length > 0 ? filteredTodos : todos;
      case 'active':
        return todos.filter((t) => !t.completed);
      case 'completed':
        return todos.filter((t) => t.completed);
      case 'all':
      default:
        return todos;
    }
  }, [scope, todos, filteredTodos]);

  // Helper to trigger browser download
  const downloadFile = (content: string, filename: string, mimeType: string) => {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // 1. JSON Exporter
  const generateJSON = (tasks: Todo[]) => {
    const exportPayload = {
      app: 'TaskFlow Workspace',
      version: '1.0',
      exportedAt: new Date().toISOString(),
      totalTasks: tasks.length,
      tasks: tasks.map((t) => ({
        id: t._id || t.id,
        title: t.title,
        description: t.description || '',
        category: t.category || 'Work',
        tags: Array.isArray(t.tags) ? t.tags : [],
        priority: t.priority || 'medium',
        dueDate: t.dueDate || null,
        completed: Boolean(t.completed),
        subtasks: Array.isArray(t.subtasks)
          ? t.subtasks.map((st) => ({
              id: st._id || (st as any).id,
              title: typeof st === 'string' ? st : (st as any).title,
              completed: Boolean((st as any).completed),
            }))
          : [],
        createdAt: t.createdAt,
        updatedAt: t.updatedAt,
      })),
    };
    return JSON.stringify(exportPayload, null, 2);
  };

  // 2. CSV Exporter (RFC 4180 compliant)
  const generateCSV = (tasks: Todo[]) => {
    const headers = [
      'ID',
      'Title',
      'Description',
      'Category',
      'Tags',
      'Priority',
      'Due Date',
      'Status',
      'Total Subtasks',
      'Completed Subtasks',
      'Created At',
      'Updated At',
    ];

    const escapeCSV = (val: any) => {
      if (val === null || val === undefined) return '""';
      const str = String(val).replace(/"/g, '""');
      return `"${str}"`;
    };

    const rows = tasks.map((t) => {
      const subtasks = Array.isArray(t.subtasks) ? t.subtasks : [];
      const completedSubtasks = subtasks.filter((s) => (s as any).completed).length;
      const tagsStr = Array.isArray(t.tags) ? t.tags.join('; ') : '';

      return [
        escapeCSV(t._id || t.id || ''),
        escapeCSV(t.title),
        escapeCSV(t.description || ''),
        escapeCSV(t.category || 'Work'),
        escapeCSV(tagsStr),
        escapeCSV(t.priority || 'medium'),
        escapeCSV(t.dueDate ? new Date(t.dueDate).toISOString() : ''),
        escapeCSV(t.completed ? 'Completed' : 'Active'),
        escapeCSV(subtasks.length),
        escapeCSV(completedSubtasks),
        escapeCSV(t.createdAt || ''),
        escapeCSV(t.updatedAt || ''),
      ].join(',');
    });

    return [headers.join(','), ...rows].join('\r\n');
  };

  // 3. Markdown Task List Exporter
  const generateMarkdown = (tasks: Todo[]) => {
    const dateStr = new Date().toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });

    let md = `# TaskFlow Workspace - Task Export\n`;
    md += `*Exported on ${dateStr} • Total Items: ${tasks.length}*\n\n`;

    // Group tasks by category
    const categories: Record<string, Todo[]> = {};
    for (const task of tasks) {
      const cat = task.category || 'General';
      if (!categories[cat]) categories[cat] = [];
      categories[cat].push(task);
    }

    for (const [category, catTasks] of Object.entries(categories)) {
      md += `## 📁 ${category} (${catTasks.length})\n\n`;

      for (const t of catTasks) {
        const check = t.completed ? '[x]' : '[ ]';
        const priorityTag = `\`${t.priority.toUpperCase()}\``;
        const dueTag = t.dueDate
          ? ` 📅 *Due: ${new Date(t.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}*`
          : '';
        const tagsList =
          Array.isArray(t.tags) && t.tags.length > 0
            ? ` ${t.tags.map((tg) => `\`#${tg}\``).join(' ')}`
            : '';

        md += `- ${check} **${t.title}** ${priorityTag}${dueTag}${tagsList}\n`;

        if (t.description) {
          md += `  > ${t.description.split('\n').join('\n  > ')}\n`;
        }

        if (Array.isArray(t.subtasks) && t.subtasks.length > 0) {
          for (const st of t.subtasks) {
            const stTitle = typeof st === 'string' ? st : (st as any).title;
            const stCheck = (st as any).completed ? '[x]' : '[ ]';
            md += `  - ${stCheck} ${stTitle}\n`;
          }
        }
      }
      md += `\n`;
    }

    return md;
  };

  const handleExecuteExport = () => {
    if (targetTodos.length === 0) {
      showToast('No tasks available to export for the selected scope', 'warning');
      return;
    }

    setIsExporting(true);
    try {
      const timestamp = new Date().toISOString().split('T')[0];
      let content = '';
      let filename = `taskflow-tasks-${scope}-${timestamp}`;
      let mimeType = 'text/plain';

      if (format === 'json') {
        content = generateJSON(targetTodos);
        filename += '.json';
        mimeType = 'application/json;charset=utf-8;';
      } else if (format === 'csv') {
        content = generateCSV(targetTodos);
        filename += '.csv';
        mimeType = 'text/csv;charset=utf-8;';
      } else if (format === 'markdown') {
        content = generateMarkdown(targetTodos);
        filename += '.md';
        mimeType = 'text/markdown;charset=utf-8;';
      }

      downloadFile(content, filename, mimeType);
      showToast(`Exported ${targetTodos.length} task(s) as ${format.toUpperCase()}`, 'success');
      if (onClose) onClose();
    } catch (err: any) {
      showToast(err.message || 'Failed to export data', 'error');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div id="data-export-component" className="space-y-6">
      {/* Header Info */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-bold text-neutral-900 flex items-center gap-2">
            <Download className="w-5 h-5 text-neutral-900" />
            <span>Export Tasks & Productivity Data</span>
          </h3>
          <p className="text-xs text-neutral-500 mt-0.5">
            Download your tasks, checklists, and metadata to your local drive.
          </p>
        </div>
        <div className="px-3 py-1 rounded-full text-xs font-bold bg-neutral-100 text-neutral-900 border border-neutral-200">
          {targetTodos.length} Tasks Selected
        </div>
      </div>

      {/* Scope Selector */}
      <div className="space-y-2">
        <label className="text-xs font-bold text-neutral-700 block">1. Select Task Scope</label>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {[
            { id: 'all', label: 'All Tasks', count: todos.length, icon: Layers },
            {
              id: 'filtered',
              label: 'Active Filter',
              count: filteredTodos.length > 0 ? filteredTodos.length : todos.length,
              icon: Filter,
            },
            {
              id: 'active',
              label: 'Active Only',
              count: todos.filter((t) => !t.completed).length,
              icon: CheckCircle2,
            },
            {
              id: 'completed',
              label: 'Completed',
              count: todos.filter((t) => t.completed).length,
              icon: CheckCircle2,
            },
          ].map((item) => {
            const Icon = item.icon;
            const isSelected = scope === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setScope(item.id as ExportScope)}
                className={`p-3 rounded-lg border text-left transition-all cursor-pointer ${
                  isSelected
                    ? 'border-neutral-900 bg-neutral-100 text-neutral-900 ring-2 ring-neutral-900/10'
                    : 'border-neutral-200 bg-white hover:border-neutral-300 text-neutral-700'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <Icon className={`w-4 h-4 ${isSelected ? 'text-neutral-900' : 'text-neutral-400'}`} />
                  <span className="text-xs font-bold font-mono">{item.count}</span>
                </div>
                <div className="text-xs font-bold leading-tight">{item.label}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Format Selector */}
      <div className="space-y-2">
        <label className="text-xs font-bold text-neutral-700 block">2. Choose Export Format</label>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {/* JSON Option */}
          <button
            type="button"
            onClick={() => setFormat('json')}
            className={`p-3.5 rounded-lg border text-left transition-all cursor-pointer ${
              format === 'json'
                ? 'border-neutral-900 bg-neutral-100 ring-2 ring-neutral-900/10'
                : 'border-neutral-200 bg-white hover:border-neutral-300'
            }`}
          >
            <div className="flex items-center gap-2 mb-1.5">
              <FileJson className="w-5 h-5 text-neutral-900" />
              <span className="text-sm font-bold text-neutral-900">JSON Format</span>
            </div>
            <p className="text-[11px] text-neutral-500 leading-relaxed">
              Full structured fidelity with complete metadata, timestamps, and subtask arrays. Ideal for backups.
            </p>
          </button>

          {/* CSV Option */}
          <button
            type="button"
            onClick={() => setFormat('csv')}
            className={`p-3.5 rounded-lg border text-left transition-all cursor-pointer ${
              format === 'csv'
                ? 'border-emerald-600 bg-emerald-50/70 ring-2 ring-emerald-500/20'
                : 'border-neutral-200 bg-white hover:border-neutral-300'
            }`}
          >
            <div className="flex items-center gap-2 mb-1.5">
              <FileSpreadsheet className="w-5 h-5 text-emerald-600" />
              <span className="text-sm font-bold text-neutral-900">CSV Spreadsheet</span>
            </div>
            <p className="text-[11px] text-neutral-500 leading-relaxed">
              Tabular spreadsheet compatible with Microsoft Excel, Google Sheets, Apple Numbers, and Airtable.
            </p>
          </button>

          {/* Markdown Option */}
          <button
            type="button"
            onClick={() => setFormat('markdown')}
            className={`p-3.5 rounded-lg border text-left transition-all cursor-pointer ${
              format === 'markdown'
                ? 'border-purple-600 bg-purple-50/70 ring-2 ring-purple-500/20'
                : 'border-neutral-200 bg-white hover:border-neutral-300'
            }`}
          >
            <div className="flex items-center gap-2 mb-1.5">
              <FileText className="w-5 h-5 text-purple-600" />
              <span className="text-sm font-bold text-neutral-900">Markdown List</span>
            </div>
            <p className="text-[11px] text-neutral-500 leading-relaxed">
              Categorized markdown with task checkboxes, due dates, tags, and nested bullet checklists.
            </p>
          </button>
        </div>
      </div>

      {/* Download Action Button */}
      <div className="pt-2 flex items-center justify-end gap-3 border-t border-neutral-100">
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-bold text-neutral-600 hover:text-neutral-900 rounded-xl transition-colors cursor-pointer"
          >
            Cancel
          </button>
        )}
        <button
          id="btn-download-export-file"
          type="button"
          onClick={handleExecuteExport}
          disabled={isExporting || targetTodos.length === 0}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold bg-neutral-900 hover:bg-neutral-800 text-white shadow-sm hover:shadow-md transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Download className="w-4 h-4" />
          <span>
            {isExporting
              ? 'Generating File...'
              : `Download ${targetTodos.length} Tasks (${format.toUpperCase()})`}
          </span>
        </button>
      </div>
    </div>
  );
};

export default DataExport;
