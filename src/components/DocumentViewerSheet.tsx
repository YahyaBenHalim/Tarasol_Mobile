import React, { useState, useEffect } from 'react';
import QRCode from 'react-qr-code';
import {
  X,
  Reply,
  Forward,
  Printer,
  Building2,
  Users,
  FileText,
  CheckCircle2,
  Paperclip,
} from 'lucide-react';
import { SecurityLevel, type DocumentData } from '../types';
import { getConfig } from '../services/tarasolStore';

interface DocumentViewerSheetProps {
  document: DocumentData | null;
  isOpen: boolean;
  initialMode?: 'view' | 'print';
  onClose: () => void;
  onReply?: (doc: DocumentData) => void;
  onForward?: (doc: DocumentData) => void;
}

export const DocumentViewerSheet: React.FC<DocumentViewerSheetProps> = ({
  document,
  isOpen,
  initialMode = 'view',
  onClose,
  onReply,
  onForward,
}) => {
  const [viewMode, setViewMode] = useState<'view' | 'print'>(initialMode);
  const [printMode, setPrintMode] = useState<'official' | 'plain'>('official');

  useEffect(() => {
    if (isOpen) setViewMode(initialMode);
  }, [isOpen, initialMode, document]);

  if (!isOpen || !document) return null;

  const globalConfig = getConfig();
  const effectivePrint = {
    ...globalConfig.defaultPrintSettings,
    ...(document.printSettings || {}),
  };

  const securityColor =
    document.security === SecurityLevel.SECRET || document.security === SecurityLevel.TOP_SECRET
      ? 'bg-red-50 text-red-700 border-red-200'
      : document.security === SecurityLevel.IMPORTANT
      ? 'bg-orange-50 text-orange-700 border-orange-200'
      : 'bg-blue-50 text-blue-700 border-blue-200';

  return (
    <div className="fixed inset-0 z-50 bg-[#F8FAFC] flex flex-col safe-top safe-bottom animate-slide-up">
      {/* Top Bar */}
      <div className="bg-[#1B355A] text-white px-4 py-3 flex items-center justify-between gap-2 shrink-0 no-print">
        <div className="flex items-center gap-2 min-w-0">
          <button
            onClick={onClose}
            className="p-2 rounded-full bg-white/10 active:bg-white/20 shrink-0"
            aria-label="إغلاق"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="min-w-0">
            <h3 className="text-sm font-bold truncate">{document.subject}</h3>
            <p className="text-[11px] text-white/75 tabular-nums truncate" dir="ltr">
              {document.referenceNumber}
            </p>
          </div>
        </div>
        {viewMode === 'print' && (
          <button
            onClick={() => window.print()}
            className="px-3 py-1.5 bg-[#B8963E] text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shrink-0"
          >
            <Printer className="w-4 h-4" />
            <span>طباعة</span>
          </button>
        )}
      </div>

      {/* Mode Switcher */}
      <div className="bg-white border-b border-slate-200 px-4 py-2.5 flex items-center justify-between gap-2 shrink-0 no-print">
        <div className="flex bg-slate-100 p-1 rounded-xl flex-1">
          <button
            onClick={() => setViewMode('view')}
            className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all ${
              viewMode === 'view' ? 'bg-white text-[#1B355A] shadow-xs' : 'text-slate-500'
            }`}
          >
            وضع القراءة
          </button>
          <button
            onClick={() => setViewMode('print')}
            className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all ${
              viewMode === 'print' ? 'bg-white text-[#1B355A] shadow-xs' : 'text-slate-500'
            }`}
          >
            معاينة الطباعة (A4)
          </button>
        </div>

        {viewMode === 'print' && (
          <div className="flex bg-slate-100 p-1 rounded-xl shrink-0">
            <button
              onClick={() => setPrintMode('official')}
              className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold ${
                printMode === 'official' ? 'bg-white text-emerald-700 shadow-xs' : 'text-slate-500'
              }`}
            >
              رسمي
            </button>
            <button
              onClick={() => setPrintMode('plain')}
              className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold ${
                printMode === 'plain' ? 'bg-white text-slate-800 shadow-xs' : 'text-slate-500'
              }`}
            >
              أبيض
            </button>
          </div>
        )}
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto p-4">
        {viewMode === 'view' ? (
          <div className="space-y-4 max-w-2xl mx-auto">
            {/* Badges Row */}
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`px-2.5 py-1 rounded-full text-[11px] font-bold border ${
                  document.type === 'incoming'
                    ? 'bg-blue-50 text-blue-700 border-blue-200'
                    : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                }`}
              >
                {document.type === 'incoming' ? 'بريد وارد' : 'بريد صادر'}
              </span>
              <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold border ${securityColor}`}>
                {document.security}
              </span>
              {document.priority === 'urgent' && (
                <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-orange-50 text-orange-700 border border-orange-200">
                  عاجل
                </span>
              )}
              {document.hasDigitalSignature && (
                <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 inline-flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  موقع رقمياً
                </span>
              )}
            </div>

            {/* Meta Cards */}
            <div className="grid grid-cols-1 gap-3">
              <div className="bg-white rounded-2xl border border-slate-200 p-3.5 flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                  <Building2 className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="text-[11px] text-slate-400 font-medium">من (الجهة الصادرة)</div>
                  <div className="text-sm font-bold text-slate-800 truncate">{document.from}</div>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 p-3.5 flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                  <Users className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="text-[11px] text-slate-400 font-medium">إلى (الجهة المستقبلة)</div>
                  <div className="text-sm font-bold text-slate-800 truncate">{document.to}</div>
                </div>
              </div>
            </div>

            {/* Letter Content */}
            <div className="bg-white rounded-2xl border border-slate-200 p-4">
              <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-100">
                <span className="text-xs font-bold text-slate-500 flex items-center gap-1.5">
                  <FileText className="w-4 h-4 text-[#1B355A]" />
                  نص الخطاب الرسمي
                </span>
                <span className="text-[11px] text-slate-400 tabular-nums">{document.date}</span>
              </div>

              {document.recipientsHeader && (
                <div className="text-sm font-bold text-[#1B355A] whitespace-pre-line mb-3">
                  {document.recipientsHeader}
                </div>
              )}

              <div
                className="text-sm text-slate-800 leading-7 space-y-2"
                dangerouslySetInnerHTML={{
                  __html: document.content || '<p class="text-slate-400">لا يوجد محتوى نصي.</p>',
                }}
              />

              {document.ccRecipients && document.ccRecipients.length > 0 && (
                <div className="mt-4 pt-3 border-t border-slate-100">
                  <div className="text-xs font-bold text-slate-500 mb-1.5">نسخة للعلم والإحاطة:</div>
                  <div className="flex flex-wrap gap-1.5">
                    {document.ccRecipients.map((cc, i) => (
                      <span
                        key={i}
                        className="text-[11px] bg-slate-100 text-slate-700 px-2.5 py-1 rounded-lg font-medium"
                      >
                        {cc}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Attachment & Keywords */}
            {(document.attachmentName || (document.keywords && document.keywords.length > 0)) && (
              <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
                {document.attachmentName && (
                  <div className="flex items-center justify-between bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                    <div className="flex items-center gap-2 min-w-0">
                      <Paperclip className="w-4 h-4 text-[#1B355A] shrink-0" />
                      <span className="text-xs font-bold text-slate-700 truncate">
                        {document.attachmentName}
                      </span>
                    </div>
                    {document.ocrText && (
                      <span className="text-[10px] bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full font-bold">
                        OCR
                      </span>
                    )}
                  </div>
                )}

                {document.keywords && document.keywords.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {document.keywords.map((k, idx) => (
                      <span
                        key={idx}
                        className="text-[11px] bg-[#E8EDF5] text-[#1B355A] px-2.5 py-1 rounded-lg font-semibold"
                      >
                        #{k}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        ) : (
          /* A4 Responsive Print Preview Sheet */
          <div className="max-w-md mx-auto bg-white rounded-xl shadow-lg border border-slate-200 overflow-hidden">
            <div className="p-5 flex flex-col justify-between min-h-[540px] relative">
              {/* Header */}
              {printMode === 'official' && (
                <div className="flex items-start justify-between border-b border-slate-200 pb-3 mb-4 gap-2">
                  <div className="flex items-center gap-2">
                    <img src="./logo.png" alt="Logo" className="w-10 h-10 object-contain" />
                    <div>
                      <div className="text-xs font-bold text-[#1B355A]">الهيئة العامة</div>
                      <div className="text-[10px] text-slate-500">الإدارة العامة • نظام تراسل</div>
                    </div>
                  </div>
                  <div className="text-left flex flex-col items-end gap-1">
                    <span className="text-[10px] font-bold text-slate-700 tabular-nums">
                      التاريخ: {document.date}
                    </span>
                    {effectivePrint.showBarcode && (
                      <div className="flex gap-[1.5px] h-6 my-0.5">
                        {[...Array(20)].map((_, i) => (
                          <div
                            key={i}
                            className={`h-full bg-slate-900 ${i % 2 === 0 ? 'w-[2px]' : 'w-[1px]'}`}
                          />
                        ))}
                      </div>
                    )}
                    <span className="text-[9px] font-bold text-slate-700 tabular-nums" dir="ltr">
                      {document.referenceNumber}
                    </span>
                  </div>
                </div>
              )}

              {/* Body */}
              <div className="flex-1 space-y-3">
                {document.recipientsHeader && (
                  <div className="text-xs font-bold text-slate-800 whitespace-pre-line">
                    {document.recipientsHeader}
                  </div>
                )}
                <div className="text-center py-1">
                  <h4 className="text-xs font-bold text-[#1B355A] underline underline-offset-4">
                    الموضوع: {document.subject}
                  </h4>
                </div>
                <div
                  className="text-xs text-slate-800 leading-6 text-justify"
                  dangerouslySetInnerHTML={{ __html: document.content || '' }}
                />
              </div>

              {/* Footer: QR + CC & Signature + Stamp */}
              <div className="mt-6 pt-4 border-t border-slate-100 flex items-end justify-between gap-3">
                <div className="space-y-1.5 max-w-[48%]">
                  {effectivePrint.showQRCode && (
                    <div className="bg-white border border-slate-800 p-1 inline-block rounded">
                      <QRCode
                        value={`TARASOL|${document.referenceNumber}|${document.date}`}
                        size={56}
                        level="M"
                      />
                    </div>
                  )}
                  {document.ccRecipients && document.ccRecipients.length > 0 && (
                    <div className="text-[9px] text-slate-500 border-r-2 border-slate-200 pr-1.5 space-y-0.5">
                      <div className="font-bold text-slate-700">نسخة للعلم:</div>
                      {document.ccRecipients.map((cc, i) => (
                        <div key={i}>- {cc}</div>
                      ))}
                    </div>
                  )}
                </div>

                {(effectivePrint.showSignature || effectivePrint.showStamp) && (
                  <div className="flex flex-col items-center text-center">
                    {effectivePrint.showSignature && effectivePrint.signatureImage && (
                      <img
                        src={effectivePrint.signatureImage}
                        alt="Signature"
                        className="h-8 object-contain mb-1"
                      />
                    )}
                    <div className="text-[11px] font-bold text-slate-900">أحمد المحمد</div>
                    <div className="text-[9px] text-slate-500">مدير قسم المحفوظات</div>
                    {effectivePrint.showStamp && (
                      <div className="mt-1.5 w-14 h-14 flex items-center justify-center">
                        {effectivePrint.stampImage ? (
                          <img
                            src={effectivePrint.stampImage}
                            alt="Stamp"
                            className="w-full h-full object-contain -rotate-12"
                          />
                        ) : (
                          <div className="w-14 h-14 rounded-full border-2 border-[#1B355A]/40 flex flex-col items-center justify-center -rotate-12 bg-[#1B355A]/5">
                            <span className="text-[8px] font-bold text-[#1B355A]">الهيئة العامة</span>
                            <span className="text-[7px] text-[#B8963E] font-bold">اعتماد رقمي</span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Action Bar */}
      <div className="bg-white border-t border-slate-200 px-4 py-3 flex items-center gap-2.5 shrink-0 no-print">
        {onReply && (
          <button
            onClick={() => onReply(document)}
            className="flex-1 py-2.5 bg-emerald-600 active:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 shadow-xs"
          >
            <Reply className="w-4 h-4" />
            <span>رد على الخطاب</span>
          </button>
        )}
        {onForward && (
          <button
            onClick={() => onForward(document)}
            className="flex-1 py-2.5 bg-blue-50 active:bg-blue-100 text-blue-700 border border-blue-200 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5"
          >
            <Forward className="w-4 h-4" />
            <span>إحالة</span>
          </button>
        )}
      </div>
    </div>
  );
};
