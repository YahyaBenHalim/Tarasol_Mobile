import React, { useState, useMemo } from 'react';
import {
  Search,
  SlidersHorizontal,
  Eye,
  Reply,
  Forward,
  CheckCircle2,
  X,
  LayoutGrid,
  List,
  PenSquare,
} from 'lucide-react';
import { SecurityLevel, type DocumentData } from '../types';
import { getUnits } from '../services/tarasolStore';

interface CorrespondenceScreenProps {
  documents: DocumentData[];
  onNewCompose: () => void;
  onViewDoc: (doc: DocumentData) => void;
  onReplyDoc: (doc: DocumentData) => void;
  onForwardDoc: (doc: DocumentData) => void;
}

export const CorrespondenceScreen: React.FC<CorrespondenceScreenProps> = ({
  documents,
  onNewCompose,
  onViewDoc,
  onReplyDoc,
  onForwardDoc,
}) => {
  const [subTab, setSubTab] = useState<'incoming' | 'outgoing' | 'all'>('incoming');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedUnits, setSelectedUnits] = useState<string[]>([]);
  const [showFilterSheet, setShowFilterSheet] = useState(false);
  const [compact, setCompact] = useState(false);

  const units = useMemo(() => getUnits(), []);

  const counts = useMemo(
    () => ({
      incoming: documents.filter((d) => d.type === 'incoming').length,
      outgoing: documents.filter((d) => d.type === 'outgoing').length,
      all: documents.length,
    }),
    [documents]
  );

  const filtered = useMemo(() => {
    let list = documents;
    if (subTab !== 'all') list = list.filter((d) => d.type === subTab);
    if (selectedUnits.length > 0) {
      list = list.filter((d) => selectedUnits.includes(d.from) || selectedUnits.includes(d.to));
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (d) =>
          d.subject.toLowerCase().includes(q) ||
          d.referenceNumber.toLowerCase().includes(q) ||
          d.from.toLowerCase().includes(q) ||
          d.to.toLowerCase().includes(q) ||
          (d.keywords && d.keywords.some((k) => k.toLowerCase().includes(q)))
      );
    }
    return list;
  }, [documents, subTab, selectedUnits, searchQuery]);

  return (
    <div className="p-4 pb-8 space-y-4 animate-fade-in-up">
      {/* Primary Action + Search Row */}
      <div className="flex items-center justify-between gap-2">
        <button
          onClick={onNewCompose}
          className="px-4 py-2.5 bg-[#1B355A] active:bg-[#132642] text-white rounded-2xl text-xs font-bold flex items-center gap-1.5 shadow-xs shrink-0"
        >
          <PenSquare className="w-4 h-4 text-[#D4AF5A]" />
          <span>خطاب جديد</span>
        </button>

        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="بحث بالموضوع أو الإشاري..."
            className="w-full bg-white border border-slate-200 rounded-2xl pr-9 pl-3 py-2.5 text-xs focus:outline-none focus:border-[#1B355A]"
          />
        </div>
        <button
          onClick={() => setShowFilterSheet(true)}
          className={`p-2.5 rounded-2xl border relative ${
            selectedUnits.length > 0
              ? 'bg-[#1B355A] text-white border-[#1B355A]'
              : 'bg-white text-slate-600 border-slate-200'
          }`}
          title="تصفية الجهات"
        >
          <SlidersHorizontal className="w-4 h-4" />
          {selectedUnits.length > 0 && (
            <span className="absolute -top-1 -left-1 w-4 h-4 rounded-full bg-[#B8963E] text-white text-[9px] font-bold flex items-center justify-center">
              {selectedUnits.length}
            </span>
          )}
        </button>
        <button
          onClick={() => setCompact(!compact)}
          className="p-2.5 rounded-2xl bg-white border border-slate-200 text-slate-600"
          title="تبديل العرض"
        >
          {compact ? <LayoutGrid className="w-4 h-4" /> : <List className="w-4 h-4" />}
        </button>
      </div>

      {/* Sub-Tabs */}
      <div className="flex gap-2">
        {[
          { id: 'incoming' as const, label: 'الوارد', count: counts.incoming, activeCls: 'bg-blue-600 text-white border-blue-600' },
          { id: 'outgoing' as const, label: 'الصادر', count: counts.outgoing, activeCls: 'bg-emerald-600 text-white border-emerald-600' },
          { id: 'all' as const, label: 'الكل', count: counts.all, activeCls: 'bg-[#1B355A] text-white border-[#1B355A]' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setSubTab(tab.id)}
            className={`flex-1 py-2 rounded-full text-xs font-bold border transition-all flex items-center justify-center gap-1.5 ${
              subTab === tab.id ? tab.activeCls : 'bg-white text-slate-600 border-slate-200'
            }`}
          >
            <span>{tab.label}</span>
            <span
              className={`text-[10px] px-1.5 py-0.2 rounded-full tabular-nums ${
                subTab === tab.id ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500'
              }`}
            >
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* Correspondence Cards */}
      <div className="space-y-2.5">
        {filtered.length === 0 ? (
          <div className="bg-white rounded-2xl border border-dashed border-slate-300 py-14 text-center">
            <p className="text-sm font-bold text-slate-500">لا توجد مراسلات مطابقة</p>
            <p className="text-xs text-slate-400 mt-1">جرب تعديل كلمات البحث أو تصفية الجهات</p>
          </div>
        ) : (
          filtered.map((doc) => {
            const isIncoming = doc.type === 'incoming';
            return (
              <div
                key={doc.id}
                onClick={() => onViewDoc(doc)}
                className="bg-white rounded-2xl border border-slate-200 p-3.5 shadow-2xs relative overflow-hidden active:scale-[0.99] transition-transform"
              >
                <div
                  className={`absolute top-0 right-0 w-1 h-full ${
                    isIncoming ? 'bg-blue-500' : 'bg-emerald-500'
                  }`}
                />
                <div className="pr-2.5">
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-lg truncate ${
                          isIncoming ? 'bg-blue-50 text-blue-700' : 'bg-emerald-50 text-emerald-700'
                        }`}
                      >
                        {isIncoming ? `من: ${doc.from}` : `إلى: ${doc.to}`}
                      </span>
                      {doc.hasDigitalSignature && (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                      )}
                    </div>
                    <span className="text-[10px] text-slate-400 tabular-nums shrink-0">{doc.date}</span>
                  </div>

                  <h4 className={`font-bold text-slate-900 leading-snug ${compact ? 'text-xs line-clamp-1' : 'text-sm line-clamp-2'}`}>
                    {doc.subject}
                  </h4>

                  {!compact && doc.keywords && doc.keywords.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-2">
                      {doc.keywords.slice(0, 3).map((k, i) => (
                        <span
                          key={i}
                          className="text-[10px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded"
                        >
                          #{k}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="flex items-center justify-between gap-2 mt-2.5 pt-2 border-t border-slate-100">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span className="text-[10px] text-slate-500 bg-slate-100 px-2 py-0.5 rounded tabular-nums truncate" dir="ltr">
                        {doc.referenceNumber}
                      </span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          doc.security === SecurityLevel.SECRET || doc.security === SecurityLevel.TOP_SECRET
                            ? 'bg-red-50 text-red-600'
                            : doc.priority === 'urgent'
                            ? 'bg-orange-50 text-orange-600'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {doc.priority === 'urgent' ? 'عاجل' : doc.security}
                      </span>
                    </div>

                    <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
                      <button
                        onClick={() => onViewDoc(doc)}
                        className="p-1.5 rounded-lg bg-slate-50 text-slate-600"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => onReplyDoc(doc)}
                        className="p-1.5 rounded-lg bg-emerald-50 text-emerald-600"
                      >
                        <Reply className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => onForwardDoc(doc)}
                        className="p-1.5 rounded-lg bg-blue-50 text-blue-600"
                      >
                        <Forward className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Unit Filter Bottom Sheet */}
      {showFilterSheet && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 flex items-end">
          <div className="w-full bg-white rounded-t-3xl p-5 safe-bottom animate-slide-up max-h-[70vh] flex flex-col">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h4 className="text-sm font-bold text-slate-900">تصفية حسب الجهات الإدارية</h4>
              <button onClick={() => setShowFilterSheet(false)} className="p-1.5 rounded-full bg-slate-100">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto py-3 space-y-2">
              {units.map((u) => {
                const checked = selectedUnits.includes(u.name);
                return (
                  <label
                    key={u.id}
                    className={`flex items-center justify-between p-3 rounded-xl border cursor-pointer ${
                      checked ? 'bg-[#E8EDF5] border-[#1B355A]' : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <span className="text-xs font-bold text-slate-800">{u.name}</span>
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() =>
                        setSelectedUnits((prev) =>
                          prev.includes(u.name) ? prev.filter((x) => x !== u.name) : [...prev, u.name]
                        )
                      }
                      className="w-4 h-4 accent-[#1B355A]"
                    />
                  </label>
                );
              })}
            </div>
            <div className="flex gap-2 pt-3 border-t border-slate-100">
              <button
                onClick={() => setSelectedUnits([])}
                className="flex-1 py-2.5 bg-slate-100 text-slate-700 rounded-xl text-xs font-bold"
              >
                مسح الكل
              </button>
              <button
                onClick={() => setShowFilterSheet(false)}
                className="flex-1 py-2.5 bg-[#1B355A] text-white rounded-xl text-xs font-bold"
              >
                تطبيق ({selectedUnits.length})
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
