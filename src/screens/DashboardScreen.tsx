import React from 'react';
import {
  Inbox,
  Send,
  AlertTriangle,
  Lock,
  Eye,
  Reply,
  Forward,
  Calendar,
  ChevronLeft,
  PenSquare,
} from 'lucide-react';
import { SecurityLevel, type DocumentData, type Employee } from '../types';

interface DashboardScreenProps {
  user: Employee;
  documents: DocumentData[];
  onNewCompose: () => void;
  onViewDoc: (doc: DocumentData) => void;
  onReplyDoc: (doc: DocumentData) => void;
  onForwardDoc: (doc: DocumentData) => void;
  onOpenAllCorrespondence: () => void;
}

export const DashboardScreen: React.FC<DashboardScreenProps> = ({
  user,
  documents,
  onNewCompose,
  onViewDoc,
  onReplyDoc,
  onForwardDoc,
  onOpenAllCorrespondence,
}) => {
  const incomingDocs = documents.filter((d) => d.type === 'incoming');
  const outgoingDocs = documents.filter((d) => d.type === 'outgoing');
  const urgentCount = documents.filter((d) => d.priority === 'urgent').length;
  const secretCount = documents.filter(
    (d) => d.security === SecurityLevel.SECRET || d.security === SecurityLevel.TOP_SECRET
  ).length;

  const formattedDate = new Date().toLocaleDateString('ar-LY', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div className="p-4 pb-8 space-y-5 animate-fade-in-up">
      {/* Executive Welcome Banner with Integrated New Letter Action */}
      <div className="bg-gradient-to-l from-[#1B355A] to-[#254B7C] rounded-2xl p-4 text-white shadow-sm relative overflow-hidden">
        <div className="absolute -left-8 -bottom-8 w-28 h-28 rounded-full bg-[#B8963E]/20 blur-xl pointer-events-none" />
        <div className="relative z-10 flex items-center justify-between gap-3">
          <div>
            <p className="text-[11px] text-white/75 font-medium">مرحباً بك في نظام تراسل</p>
            <h2 className="text-lg font-bold mt-0.5">{user.name}</h2>
            <span className="inline-block mt-1 text-[11px] bg-white/15 px-2.5 py-0.5 rounded-full font-medium">
              {user.roleTitle}
            </span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-white/95 p-1.5 shadow-md border border-[#B8963E]/50 shrink-0">
            <img src="./logo.png" alt="تراسل" className="w-full h-full object-contain" />
          </div>
        </div>
        <div className="relative z-10 mt-3.5 pt-3 border-t border-white/15 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-[11px] text-white/80 min-w-0">
            <Calendar className="w-3.5 h-3.5 text-[#D4AF5A] shrink-0" />
            <span className="truncate">{formattedDate}</span>
          </div>
          <button
            onClick={onNewCompose}
            className="px-3.5 py-2 bg-[#B8963E] active:bg-[#A66A24] text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm shrink-0"
          >
            <PenSquare className="w-3.5 h-3.5" />
            <span>خطاب جديد</span>
          </button>
        </div>
      </div>

      {/* 2x2 KPI Stats Grid */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-2xs flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
            <Inbox className="w-5 h-5" />
          </div>
          <div>
            <div className="text-2xl font-bold text-slate-900 tabular-nums">{incomingDocs.length}</div>
            <div className="text-xs text-slate-500 font-medium">بريد وارد</div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-2xs flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <Send className="w-5 h-5" />
          </div>
          <div>
            <div className="text-2xl font-bold text-slate-900 tabular-nums">{outgoingDocs.length}</div>
            <div className="text-xs text-slate-500 font-medium">بريد صادر</div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-2xs flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center shrink-0">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <div className="text-2xl font-bold text-slate-900 tabular-nums">{urgentCount}</div>
            <div className="text-xs text-slate-500 font-medium">معاملات عاجلة</div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-2xs flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-red-50 text-red-600 flex items-center justify-center shrink-0">
            <Lock className="w-5 h-5" />
          </div>
          <div>
            <div className="text-2xl font-bold text-slate-900 tabular-nums">{secretCount}</div>
            <div className="text-xs text-slate-500 font-medium">معاملات سرية</div>
          </div>
        </div>
      </div>

      {/* Recent Incoming Correspondence */}
      <div className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <h3 className="text-sm font-bold text-slate-900">أحدث المراسلات الواردة</h3>
          <button
            onClick={onOpenAllCorrespondence}
            className="text-xs font-bold text-[#1B355A] flex items-center gap-0.5"
          >
            <span>عرض الكل</span>
            <ChevronLeft className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-2.5">
          {incomingDocs.slice(0, 5).map((doc) => (
            <div
              key={doc.id}
              onClick={() => onViewDoc(doc)}
              className="bg-white rounded-2xl border border-slate-200/90 p-3.5 shadow-2xs relative overflow-hidden active:scale-[0.99] transition-transform"
            >
              <div className="absolute top-0 right-0 w-1 h-full bg-blue-500" />
              <div className="pr-2.5">
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="text-[11px] font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-lg truncate">
                    من: {doc.from}
                  </span>
                  <span className="text-[10px] text-slate-400 tabular-nums shrink-0">{doc.date}</span>
                </div>

                <h4 className="text-sm font-bold text-slate-900 leading-snug line-clamp-2 mb-2">
                  {doc.subject}
                </h4>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="text-[10px] font-medium text-slate-500 bg-slate-100 px-2 py-0.5 rounded tabular-nums truncate" dir="ltr">
                      {doc.referenceNumber}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        doc.security === SecurityLevel.SECRET || doc.security === SecurityLevel.TOP_SECRET
                          ? 'bg-red-50 text-red-600'
                          : doc.priority === 'urgent'
                          ? 'bg-orange-50 text-orange-600'
                          : 'bg-blue-50 text-blue-600'
                      }`}
                    >
                      {doc.priority === 'urgent' ? 'عاجل' : doc.security}
                    </span>
                  </div>

                  <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
                    <button
                      onClick={() => onViewDoc(doc)}
                      className="p-1.5 rounded-lg bg-slate-50 text-slate-600 active:bg-slate-200"
                      title="عرض"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => onReplyDoc(doc)}
                      className="p-1.5 rounded-lg bg-emerald-50 text-emerald-600 active:bg-emerald-100"
                      title="رد"
                    >
                      <Reply className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => onForwardDoc(doc)}
                      className="p-1.5 rounded-lg bg-blue-50 text-blue-600 active:bg-blue-100"
                      title="إحالة"
                    >
                      <Forward className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
