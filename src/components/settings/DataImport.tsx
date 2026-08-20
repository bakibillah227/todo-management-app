import React, { useState, useRef } from 'react';
import {
  Upload,
  FileUp,
  FileJson,
  FileSpreadsheet,
  AlertCircle,
  CheckCircle2,
  X,
  ArrowRight,
  Sparkles,
  Layers,
  HelpCircle,
} from 'lucide-react';
import { Priority, Todo } from '../../types';
import { CreateTodoPayload } from '../../services/api';
import { useToast } from '../../context/ToastContext';

interface DataImportProps {
  onImportTasks: (tasks: CreateTodoPayload[]) => Promise<number>;
  onClose?: () => void;
}

interface ParsedTaskCandidate {
  id: string;
  title: string;
  description?: string;
  category: string;
  tags: string[];
  priority: Priority;
  dueDate: string | null;
  subtasks: string[];
  isValid: boolean;
  validationError?: string;
  selected: boolean;
}

export const DataImport: React.FC<DataImportProps> = ({ onImportTasks, onClose }) => {
  const { showToast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [fileName, setFileName] = useState<string | null>(null);
  const [fileSize, setFileSize] = useState<string | null>(null);
  const [parsedCandidates, setParsedCandidates] = useState<ParsedTaskCandidate[]>([]);
  const [parseError, setParseError] = useState<string | null>(null);
  const [isImporting, setIsImporting] = useState<boolean>(false);
  const [importProgress, setImportProgress] = useState<{ current: number; total: number } | null>(
    null
  );

  // Helper to parse CSV lines safely with quote handling
  const parseCSVText = (text: string): ParsedTaskCandidate[] => {
    const lines: string[] = [];
    let currentLine = '';
    let inQuotes = false;

    for (let i = 0; i < text.length; i++) {
      const char = text[i];
      const nextChar = text[i + 1];

      if (char === '"' && inQuotes && nextChar === '"') {
        currentLine += '"';
        i++; // skip escaped quote
      } else if (char === '"') {
        inQuotes = !inQuotes;
      } else if ((char === '\n' || char === '\r') && !inQuotes) {
        if (currentLine.trim()) {
          lines.push(currentLine);
        }
        currentLine = '';
      } else {
        currentLine += char;
      }
    }
    if (currentLine.trim()) {
      lines.push(currentLine);
    }

    if (lines.length < 2) {
      throw new Error('CSV file contains insufficient rows. Must include headers and at least one task.');
    }

    // Helper to split a single CSV line into cell values
    const splitCSVLine = (lineStr: string): string[] => {
      const cells: string[] = [];
      let cell = '';
      let insideQuotes = false;

      for (let j = 0; j < lineStr.length; j++) {
        const c = lineStr[j];
        const next = lineStr[j + 1];

        if (c === '"' && insideQuotes && next === '"') {
          cell += '"';
          j++;
        } else if (c === '"') {
          insideQuotes = !insideQuotes;
        } else if (c === ',' && !insideQuotes) {
          cells.push(cell.trim());
          cell = '';
        } else {
          cell += c;
        }
      }
      cells.push(cell.trim());
      return cells;
    };

    const headerCells = splitCSVLine(lines[0]).map((h) => h.toLowerCase().replace(/[^a-z0-9]/g, ''));

    // Detect column indexes
    const titleIdx = headerCells.findIndex((h) => h.includes('title') || h.includes('task') || h.includes('name'));
    const descIdx = headerCells.findIndex((h) => h.includes('desc') || h.includes('detail') || h.includes('note'));
    const catIdx = headerCells.findIndex((h) => h.includes('cat') || h.includes('folder'));
    const priorityIdx = headerCells.findIndex((h) => h.includes('priority') || h.includes('urgency'));
    const tagsIdx = headerCells.findIndex((h) => h.includes('tag') || h.includes('label'));
    const dueIdx = headerCells.findIndex((h) => h.includes('due') || h.includes('date') || h.includes('deadline'));
    const subtasksIdx = headerCells.findIndex((h) => h.includes('subtask') || h.includes('checklist') || h.includes('item'));

    if (titleIdx === -1) {
      throw new Error('CSV headers must include a "Title" or "Task" column.');
    }

    const results: ParsedTaskCandidate[] = [];

    for (let r = 1; r < lines.length; r++) {
      const rowCells = splitCSVLine(lines[r]);
      const rawTitle = rowCells[titleIdx] || '';
      const rawDesc = descIdx !== -1 ? rowCells[descIdx] : '';
      const rawCat = catIdx !== -1 ? rowCells[catIdx] : 'Work';
      const rawPriority = priorityIdx !== -1 ? rowCells[priorityIdx].toLowerCase() : 'medium';
      const rawTags = tagsIdx !== -1 ? rowCells[tagsIdx] : '';
      const rawDue = dueIdx !== -1 ? rowCells[dueIdx] : '';
      const rawSubtasks = subtasksIdx !== -1 ? rowCells[subtasksIdx] : '';

      const isValid = Boolean(rawTitle.trim());
      const validationError = isValid ? undefined : 'Title is missing or empty';

      let cleanPriority: Priority = 'medium';
      if (rawPriority.includes('high') || rawPriority === '3') cleanPriority = 'high';
      else if (rawPriority.includes('low') || rawPriority === '1') cleanPriority = 'low';

      let cleanDueDate: string | null = null;
      if (rawDue.trim()) {
        const d = new Date(rawDue.trim());
        if (!isNaN(d.getTime())) {
          cleanDueDate = d.toISOString();
        }
      }

      const cleanTags = rawTags
        ? rawTags
            .split(/[;,|]/)
            .map((t) => t.trim().replace(/^#/, ''))
            .filter(Boolean)
        : [];

      const cleanSubtasks = rawSubtasks
        ? rawSubtasks
            .split(/[;|\n]/)
            .map((s) => s.trim())
            .filter(Boolean)
        : [];

      results.push({
        id: `csv_item_${r}`,
        title: rawTitle.trim(),
        description: rawDesc.trim(),
        category: rawCat.trim() || 'Work',
        tags: cleanTags,
        priority: cleanPriority,
        dueDate: cleanDueDate,
        subtasks: cleanSubtasks,
        isValid,
        validationError,
        selected: isValid,
      });
    }

    return results;
  };

  // Helper to parse JSON text safely
  const parseJSONText = (text: string): ParsedTaskCandidate[] => {
    let json: any;
    try {
      json = JSON.parse(text);
    } catch (e: any) {
      throw new Error(`Invalid JSON syntax: ${e.message}`);
    }

    let rawList: any[] = [];
    if (Array.isArray(json)) {
      rawList = json;
    } else if (json && Array.isArray(json.tasks)) {
      rawList = json.tasks;
    } else if (json && Array.isArray(json.todos)) {
      rawList = json.todos;
    } else if (json && typeof json === 'object') {
      rawList = [json];
    } else {
      throw new Error('JSON structure must be an array of tasks or an object with a "tasks" array property.');
    }

    if (rawList.length === 0) {
      throw new Error('No task items found in the uploaded JSON document.');
    }

    return rawList.map((item, idx) => {
      const rawTitle = typeof item.title === 'string' ? item.title : typeof item.name === 'string' ? item.name : '';
      const isValid = Boolean(rawTitle.trim());
      const validationError = isValid ? undefined : 'Missing required task title';

      let cleanPriority: Priority = 'medium';
      if (typeof item.priority === 'string') {
        const p = item.priority.toLowerCase();
        if (p === 'high' || p === 'medium' || p === 'low') {
          cleanPriority = p as Priority;
        }
      }

      let cleanDueDate: string | null = null;
      if (item.dueDate) {
        const d = new Date(item.dueDate);
        if (!isNaN(d.getTime())) cleanDueDate = d.toISOString();
      }

      let cleanTags: string[] = [];
      if (Array.isArray(item.tags)) {
        cleanTags = item.tags.map((t: any) => String(t).trim().replace(/^#/, '')).filter(Boolean);
      } else if (typeof item.tags === 'string') {
        cleanTags = item.tags.split(/[;, ]/).map((t: string) => t.trim().replace(/^#/, '')).filter(Boolean);
      }

      let cleanSubtasks: string[] = [];
      if (Array.isArray(item.subtasks)) {
        cleanSubtasks = item.subtasks
          .map((st: any) => {
            if (typeof st === 'string') return st.trim();
            if (st && typeof st.title === 'string') return st.title.trim();
            return '';
          })
          .filter(Boolean);
      }

      return {
        id: `json_item_${idx}`,
        title: rawTitle.trim(),
        description: typeof item.description === 'string' ? item.description.trim() : '',
        category: typeof item.category === 'string' && item.category.trim() ? item.category.trim() : 'Work',
        tags: cleanTags,
        priority: cleanPriority,
        dueDate: cleanDueDate,
        subtasks: cleanSubtasks,
        isValid,
        validationError,
        selected: isValid,
      };
    });
  };

  const processFile = async (file: File) => {
    setParseError(null);
    setFileName(file.name);
    setFileSize(`${(file.size / 1024).toFixed(1)} KB`);

    const extension = file.name.split('.').pop()?.toLowerCase();

    try {
      const text = await file.text();
      let candidates: ParsedTaskCandidate[] = [];

      if (extension === 'json') {
        candidates = parseJSONText(text);
      } else if (extension === 'csv' || extension === 'txt') {
        candidates = parseCSVText(text);
      } else {
        // Try auto-detect JSON then CSV
        try {
          candidates = parseJSONText(text);
        } catch {
          candidates = parseCSVText(text);
        }
      }

      setParsedCandidates(candidates);
      const validCount = candidates.filter((c) => c.isValid).length;
      showToast(`Parsed ${candidates.length} tasks (${validCount} valid)`, 'success');
    } catch (err: any) {
      setParseError(err.message || 'Failed to parse file format.');
      setParsedCandidates([]);
      showToast(err.message || 'File parsing error', 'error');
    }
  };

  const handleFileDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const toggleSelectCandidate = (id: string) => {
    setParsedCandidates((prev) =>
      prev.map((c) => (c.id === id ? { ...c, selected: !c.selected } : c))
    );
  };

  const toggleSelectAll = () => {
    const anyUnselected = parsedCandidates.some((c) => c.isValid && !c.selected);
    setParsedCandidates((prev) =>
      prev.map((c) => (c.isValid ? { ...c, selected: anyUnselected } : c))
    );
  };

  const selectedCount = parsedCandidates.filter((c) => c.selected && c.isValid).length;

  const handleExecuteImport = async () => {
    const itemsToImport = parsedCandidates.filter((c) => c.selected && c.isValid);
    if (itemsToImport.length === 0) {
      showToast('Please select at least one valid task to import', 'warning');
      return;
    }

    setIsImporting(true);
    setImportProgress({ current: 0, total: itemsToImport.length });

    try {
      const payloads: CreateTodoPayload[] = itemsToImport.map((c) => ({
        title: c.title,
        description: c.description || '',
        category: c.category,
        tags: c.tags,
        priority: c.priority,
        dueDate: c.dueDate,
        subtasks: c.subtasks,
      }));

      const imported = await onImportTasks(payloads);
      showToast(`Successfully imported ${imported} tasks into workspace!`, 'success');
      if (onClose) onClose();
    } catch (err: any) {
      showToast(err.message || 'Failed during task batch import', 'error');
    } finally {
      setIsImporting(false);
      setImportProgress(null);
    }
  };

  return (
    <div id="data-import-component" className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-bold text-neutral-900 flex items-center gap-2">
            <Upload className="w-5 h-5 text-neutral-900" />
            <span>Bulk Import Tasks & Data</span>
          </h3>
          <p className="text-xs text-neutral-500 mt-0.5">
            Upload CSV or JSON files to quickly populate tasks with checklists, categories, and tags.
          </p>
        </div>
        {parsedCandidates.length > 0 && (
          <button
            type="button"
            onClick={() => {
              setParsedCandidates([]);
              setFileName(null);
              setParseError(null);
            }}
            className="text-xs font-bold text-neutral-500 hover:text-neutral-800 transition-colors cursor-pointer"
          >
            Upload Different File
          </button>
        )}
      </div>

      {/* Drag and Drop Zone (Visible when no parsed candidates) */}
      {parsedCandidates.length === 0 && (
        <div
          id="file-dropzone-area"
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleFileDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-xl p-8 text-center transition-all cursor-pointer ${
            isDragging
              ? 'border-neutral-900 bg-neutral-100 scale-[1.01]'
              : 'border-neutral-300 hover:border-neutral-400 bg-neutral-50/50 hover:bg-white'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,.csv,.txt"
            onChange={handleFileSelect}
            className="hidden"
          />

          <div className="w-12 h-12 rounded-lg bg-neutral-100 text-neutral-900 flex items-center justify-center mx-auto mb-3">
            <FileUp className="w-6 h-6" />
          </div>

          <h4 className="text-sm font-bold text-neutral-800 mb-1">
            Drag & Drop CSV or JSON files here, or{' '}
            <span className="text-neutral-900 underline">browse</span>
          </h4>
          <p className="text-xs text-neutral-500 max-w-sm mx-auto">
            Supports standard TaskFlow JSON export files, Microsoft Excel CSVs, and Google Sheets CSV exports.
          </p>

          <div className="flex items-center justify-center gap-4 mt-4 text-[11px] font-bold text-neutral-400">
            <span className="flex items-center gap-1">
              <FileJson className="w-3.5 h-3.5 text-neutral-500" />
              .JSON
            </span>
            <span>&bull;</span>
            <span className="flex items-center gap-1">
              <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-500" />
              .CSV
            </span>
            <span>&bull;</span>
            <span>Up to 10 MB</span>
          </div>
        </div>
      )}

      {/* Parse Error Box */}
      {parseError && (
        <div className="p-4 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-start gap-3">
          <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0 mt-0.5" />
          <div>
            <div className="font-bold">File Parsing Error</div>
            <div className="text-rose-700/90 mt-0.5">{parseError}</div>
          </div>
        </div>
      )}

      {/* Parsed Preview Table */}
      {parsedCandidates.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-neutral-800">
                File Preview: <span className="font-mono text-neutral-900">{fileName}</span> ({fileSize})
              </span>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={toggleSelectAll}
                className="text-xs font-bold text-neutral-900 hover:text-neutral-700 cursor-pointer"
              >
                {parsedCandidates.every((c) => c.selected) ? 'Deselect All' : 'Select All Valid'}
              </button>
              <span className="text-xs font-bold text-neutral-500 font-mono">
                {selectedCount} / {parsedCandidates.length} Selected
              </span>
            </div>
          </div>

          <div className="max-h-72 overflow-y-auto rounded-lg border border-neutral-200 bg-white shadow-2xs divide-y divide-neutral-100">
            {parsedCandidates.map((candidate) => (
              <div
                key={candidate.id}
                onClick={() => candidate.isValid && toggleSelectCandidate(candidate.id)}
                className={`p-3 text-xs flex items-center gap-3 transition-colors ${
                  !candidate.isValid
                    ? 'bg-rose-50/50 opacity-70 cursor-not-allowed'
                    : candidate.selected
                    ? 'bg-neutral-100/60 hover:bg-neutral-100 cursor-pointer'
                    : 'bg-white hover:bg-neutral-50 cursor-pointer'
                }`}
              >
                <input
                  type="checkbox"
                  checked={candidate.selected}
                  disabled={!candidate.isValid}
                  onChange={() => toggleSelectCandidate(candidate.id)}
                  onClick={(e) => e.stopPropagation()}
                  className="rounded text-neutral-900 focus:ring-neutral-900 w-4 h-4"
                />

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span
                      className={`font-semibold truncate ${
                        candidate.isValid ? 'text-neutral-800' : 'text-rose-700 line-through'
                      }`}
                    >
                      {candidate.title || '(Untitled Task)'}
                    </span>

                    {/* Category */}
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-neutral-100 text-neutral-700">
                      {candidate.category}
                    </span>

                    {/* Priority */}
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                        candidate.priority === 'high'
                          ? 'bg-rose-50 text-rose-700 border border-rose-200'
                          : candidate.priority === 'low'
                          ? 'bg-sky-50 text-sky-700 border border-sky-200'
                          : 'bg-amber-50 text-amber-700 border border-amber-200'
                      }`}
                    >
                      {candidate.priority}
                    </span>

                    {candidate.subtasks.length > 0 && (
                      <span className="text-[10px] font-bold text-neutral-400">
                        {candidate.subtasks.length} subtask(s)
                      </span>
                    )}
                  </div>

                  {candidate.description && (
                    <p className="text-[11px] text-neutral-500 truncate mt-0.5">
                      {candidate.description}
                    </p>
                  )}

                  {!candidate.isValid && (
                    <div className="text-[10px] font-bold text-rose-600 mt-0.5">
                      ⚠️ {candidate.validationError}
                    </div>
                  )}
                </div>

                {candidate.isValid ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-rose-500 flex-shrink-0" />
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Action Footer */}
      <div className="pt-2 flex items-center justify-between border-t border-neutral-100">
        <div className="text-xs text-neutral-400 flex items-center gap-1">
          <HelpCircle className="w-3.5 h-3.5" />
          <span>Imported tasks automatically sync to your cloud database & offline cache.</span>
        </div>

        <div className="flex items-center gap-3">
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-bold text-neutral-600 hover:text-neutral-900 rounded-xl transition-colors cursor-pointer"
            >
              Cancel
            </button>
          )}

          {parsedCandidates.length > 0 && (
            <button
              id="btn-confirm-import-tasks"
              type="button"
              onClick={handleExecuteImport}
              disabled={isImporting || selectedCount === 0}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold bg-neutral-900 hover:bg-neutral-800 text-white shadow-sm hover:shadow-md transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Upload className="w-4 h-4" />
              <span>
                {isImporting
                  ? 'Importing Tasks...'
                  : `Import ${selectedCount} Task${selectedCount === 1 ? '' : 's'}`}
              </span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default DataImport;
