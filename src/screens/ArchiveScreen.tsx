import React, { useState, useMemo } from 'react';
import { Search, Folder, FileText, LayoutGrid, List, ChevronLeft } from 'lucide-react';
import type { DocumentData } from '../types';

interface ArchiveScreenProps {
  documents: DocumentData[];
  onViewDoc: (doc: DocumentData) => void;
}

export const ArchiveScreen: React.FC<ArchiveScreenProps> = ({ documents, onViewDoc }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFolder, setActiveFolder] = useState<'all' | 'incoming' | 'outgoing'>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const counts = useMemo(
    () => ({
      incoming: documents.filter((d) => d.type === 'incoming').length,
      outgoing: documents.filter((d) => d.type === 'outgoing').length,
      all: documents.length,
    }),
    [documents]
  );

  const filteredDocs = useMemo(() => {
    let list = documents;
    if (activeFolder !== 'all') list = list.filter((d) => d.type === activeFolder);
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (d) =>
          d.subject.toLowerCase().includes(q) ||
          d.referenceNumber.toLowerCase().includes(q) ||
          (d.ocrText && d.ocrText.toLowerCase().includes(q)) ||
          (d.keywords && d.keywords.some((k) => k.toLowerCase().includes(q)))
      );
    }
    return list;
  }, [documents, activeFolder, searchQuery]);

  return (
    <div className="p-4 pb-28 space-y-5 animate-fade-in-up">
      {/* Search + View Toggle */}
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="بحث شامل في الأرشيف ونصوص OCR..."
            className="w-full bg-white border border-slate-200 rounded-2xl pr-10 pl-3 py-2.5 text-xs focus:outline-none focus:border-[#1B355A]"
          />
        </div>
        <div className="flex bg-white border border-slate-200 rounded-2xl p-1">
          <button
            onClick={() => setViewMode('grid')}
            className={`p-1.5 rounded-xl ${viewMode === 'grid' ? 'bg-[#1B355A] text-white' : 'text-slate-400'}`}
          >
            <LayoutGrid className="w-4 h-4" />
          </button>
          <button
            onClick={() => setViewMode('list')}
            className={`p-1.5 rounded-xl ${viewMode === 'list' ? 'bg-[#1B355A] text-white' : 'text-slate-400'}`}
          >
            <List className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Breadcrumbs */}
      <div className="flex items-center gap-1.5 text-xs text-slate-500 px-1">
        <button onClick={() => setActiveFolder('all')} className="hover:text-[#1B355A] font-medium">
          الأرشيف المركزي
        </button>
        <ChevronLeft className="w-3.5 h-3.5 text-slate-300" />
        <span className="font-bold text-[#1B355A]">
          {activeFolder === 'all' ? 'جميع الملفات' : activeFolder === 'incoming' ? 'الوارد' : 'الصادر'}
        </span>
        <span className="mr-auto text-[11px] bg-slate-200/70 text-slate-600 px-2 py-0.5 rounded-full tabular-nums">
          {filteredDocs.length} ملف
        </span>
      </div>

      {/* Classified Folders */}
      <div>
        <h3 className="text-xs font-bold text-slate-600 mb-2.5 px-1">المجلدات المصنفة</h3>
        <div className="grid grid-cols-2 gap-3">
          {[
            { id: 'incoming' as const, label: 'الوارد', count: counts.incoming },
            { id: 'outgoing' as const, label: 'الصادر', count: counts.outgoing },
          ].map((folder) => {
            const active = activeFolder === folder.id;
            return (
              <button
                key={folder.id}
                onClick={() => setActiveFolder(active ? 'all' : folder.id)}
                className={`bg-white rounded-2xl p-4 flex flex-col items-center text-center border transition-all ${
                  active
                    ? 'border-[#1B355A] ring-2 ring-[#1B355A]/15 shadow-sm'
                    : 'border-slate-200/80 shadow-2xs'
                }`}
              >
                <div className="w-12 h-12 rounded-2xl bg-[#E8EDF5] text-[#1B355A] flex items-center justify-center mb-2">
                  <Folder className="w-7 h-7 fill-[#1B355A]/20" />
                </div>
                <span className="text-sm font-bold text-slate-800">{folder.label}</span>
                <span className="text-[11px] text-slate-400 mt-0.5 tabular-nums">{folder.count} ملف</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Files & Documents */}
      <div>
        <h3 className="text-xs font-bold text-slate-600 mb-2.5 px-1">الملفات والمستندات</h3>
        {filteredDocs.length === 0 ? (
          <div className="bg-white rounded-2xl border border-dashed border-slate-300 py-12 text-center">
            <p className="text-xs font-bold text-slate-500">لا توجد ملفات للعرض</p>
          </div>
        ) : viewMode === 'grid' ? (
          <div className="grid grid-cols-2 gap-3">
            {filteredDocs.map((doc) => (
              <div
                key={doc.id}
                onClick={() => onViewDoc(doc)}
                className="bg-white rounded-2xl border border-slate-200 p-3.5 flex flex-col items-center text-center active:scale-[0.98] transition-transform"
              >
                <div className="w-10 h-10 rounded-xl bg-red-50 text-red-600 border border-red-100 flex items-center justify-center mb-2.5">
                  <FileText className="w-5 h-5" />
                </div>
                <h4 className="text-xs font-bold text-slate-800 line-clamp-2 leading-relaxed mb-2">
                  {doc.subject}
                </h4>
                <span className="mt-auto text-[10px] text-slate-500 bg-slate-100 px-2 py-0.5 rounded w-full truncate tabular-nums" dir="ltr">
                  {doc.referenceNumber}
                </span>
                <span className="text-[10px] text-slate-400 mt-1 tabular-nums">{doc.date}</span>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100 overflow-hidden">
            {filteredDocs.map((doc) => (
              <div
                key={doc.id}
                onClick={() => onViewDoc(doc)}
                className="p-3.5 flex items-center gap-3 active:bg-slate-50"
              >
                <div className="w-9 h-9 rounded-xl bg-red-50 text-red-600 flex items-center justify-center shrink-0">
                  <FileText className="w-4 h-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-bold text-slate-800 truncate">{doc.subject}</div>
                  <div className="text-[10px] text-slate-400 mt-0.5 tabular-nums">
                    {doc.referenceNumber} • {doc.date}
                  </div>
                </div>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                    doc.type === 'incoming' ? 'bg-blue-50 text-blue-700' : 'bg-emerald-50 text-emerald-700'
                  }`}
                >
                  {doc.type === 'incoming' ? 'وارد' : 'صادر'}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
