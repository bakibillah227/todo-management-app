import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Download,
  Upload,
  Printer,
  X,
  Database,
  FileSpreadsheet,
  FileJson,
  FileText,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
} from 'lucide-react';
import { Todo } from '../../types';
import { CreateTodoPayload } from '../../services/api';
import { DataExport } from './DataExport';
import { DataImport } from './DataImport';
import { useFocusTrap } from '../../hooks/useFocusTrap';

interface DataMobilityModalProps {
  isOpen: boolean;
  onClose: () => void;
  todos: Todo[];
  filteredTodos?: Todo[];
  onImportTasks: (tasks: CreateTodoPayload[]) => Promise<number>;
  initialTab?: 'export' | 'import' | 'print';
}

export const DataMobilityModal: React.FC<DataMobilityModalProps> = ({
  isOpen,
  onClose,
  todos,
  filteredTodos = [],
  onImportTasks,
  initialTab = 'export',
}) => {
  const [activeTab, setActiveTab] = useState<'export' | 'import' | 'print'>(initialTab);

  const dialogRef = useFocusTrap<HTMLDivElement>(isOpen);

  if (!isOpen) return null;

  const handleTriggerPrint = () => {
    window.print();
  };

  const completedCount = todos.filter((t) => t.completed).length;
  const activeCount = todos.filter((t) => !t.completed).length;

  return (
    <AnimatePresence>
      <div
        id="data-mobility-modal-overlay"
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-900/60 backdrop-blur-xs overflow-y-auto no-print"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 8 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 8 }}
          transition={{ duration: 0.2 }}
          className="w-full max-w-2xl bg-white rounded-xl shadow-2xl border border-neutral-200/90 overflow-hidden flex flex-col my-8"
          role="dialog"
          aria-modal="true"
          aria-label="Data management and mobility"
          ref={dialogRef}
        >
          {/* Modal Header */}
          <div className="px-6 py-4 border-b border-neutral-100 flex items-center justify-between bg-neutral-50/70">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-neutral-900 text-white flex items-center justify-center shadow-xs">
                <Database className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-neutral-900">Data Management & Mobility</h2>
                <p className="text-[11px] text-neutral-500">
                  Export backups, bulk import spreadsheets, and print formatted task reports.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="p-1.5 text-neutral-400 hover:text-neutral-700 hover:bg-neutral-200/60 rounded-lg transition-colors cursor-pointer"
              aria-label="Close data management dialog"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Navigation Tabs */}
          <div className="px-6 pt-3 border-b border-neutral-100 flex items-center gap-2 bg-white">
            <button
              id="tab-btn-export"
              type="button"
              onClick={() => setActiveTab('export')}
              className={`flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-t-lg border-b-2 transition-all cursor-pointer ${
                activeTab === 'export'
                  ? 'border-neutral-900 text-neutral-900 bg-neutral-100/60'
                  : 'border-transparent text-neutral-500 hover:text-neutral-800'
              }`}
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Data</span>
            </button>

            <button
              id="tab-btn-import"
              type="button"
              onClick={() => setActiveTab('import')}
              className={`flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-t-lg border-b-2 transition-all cursor-pointer ${
                activeTab === 'import'
                  ? 'border-neutral-900 text-neutral-900 bg-neutral-100/60'
                  : 'border-transparent text-neutral-500 hover:text-neutral-800'
              }`}
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Import Data</span>
            </button>

            <button
              id="tab-btn-print"
              type="button"
              onClick={() => setActiveTab('print')}
              className={`flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-t-lg border-b-2 transition-all cursor-pointer ${
                activeTab === 'print'
                  ? 'border-neutral-900 text-neutral-900 bg-neutral-100/60'
                  : 'border-transparent text-neutral-500 hover:text-neutral-800'
              }`}
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print & PDF</span>
            </button>
          </div>

          {/* Tab Content */}
          <div className="p-6 overflow-y-auto max-h-[75vh]">
            {activeTab === 'export' && (
              <DataExport
                todos={todos}
                filteredTodos={filteredTodos}
                onClose={onClose}
              />
            )}

            {activeTab === 'import' && (
              <DataImport
                onImportTasks={onImportTasks}
                onClose={onClose}
              />
            )}

            {activeTab === 'print' && (
              <div id="print-optimization-view" className="space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-base font-bold text-neutral-900 flex items-center gap-2">
                      <Printer className="w-5 h-5 text-neutral-900" />
                      <span>Print Summary & PDF Export</span>
                    </h3>
                    <p className="text-xs text-neutral-500 mt-0.5">
                      Generate clean, paper-optimized task sheets and PDF documents without sidebars or UI clutter.
                    </p>
                  </div>
                  <div className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                    Print Ready
                  </div>
                </div>

                {/* Printable Summary Preview Card */}
                <div className="p-5 rounded-xl border border-neutral-200 bg-neutral-50/70 space-y-4">
                  <div className="flex items-center justify-between border-b border-neutral-200/80 pb-3">
                    <div>
                      <div className="text-xs font-bold text-neutral-900 uppercase tracking-wider">
                        Document Preview
                      </div>
                      <div className="text-[11px] text-neutral-500">
                        Date: {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs font-bold font-mono text-neutral-900">
                        {todos.length} Total Tasks
                      </div>
                      <div className="text-[11px] text-neutral-500">
                        {activeCount} Active &bull; {completedCount} Completed
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2 text-xs text-neutral-700">
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-emerald-600" />
                      <span>Optimized `@media print` layout automatically strips navigation bars and sidebars.</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      <span>Preserves high-contrast priority tags, checklists, and due dates.</span>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="pt-2 flex items-center justify-end gap-3 border-t border-neutral-100">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2 text-xs font-bold text-neutral-600 hover:text-neutral-900 rounded-lg transition-colors cursor-pointer"
                  >
                    Close
                  </button>

                  <button
                    id="btn-trigger-browser-print"
                    type="button"
                    onClick={handleTriggerPrint}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-xs font-bold bg-neutral-900 hover:bg-neutral-800 text-white shadow-sm hover:shadow-md transition-all cursor-pointer"
                  >
                    <Printer className="w-4 h-4" />
                    <span>Print / Save as PDF</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default DataMobilityModal;
