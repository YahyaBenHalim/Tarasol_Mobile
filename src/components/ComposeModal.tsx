import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  X,
  Link2,
  CheckCircle2,
  Eye,
  Paperclip,
  Bold,
  Italic,
  Underline,
  AlignRight,
  AlignCenter,
  AlignJustify,
  Table,
  Plus,
  Search,
  Printer,
  Trash2,
} from 'lucide-react';
import {
  SecurityLevel,
  type AdminUnit,
  type DocumentData,
  type Employee,
  type PrintSettings,
  type PriorityLevel,
} from '../types';
import {
  generateId,
  generateReferenceNumber,
  getConfig,
  getCurrentDateISO,
  getFormalTitle,
  getUnits,
  saveDocument,
} from '../services/tarasolStore';

interface ComposeModalProps {
  isOpen: boolean;
  user: Employee;
  documents: DocumentData[];
  replyToDoc: DocumentData | null;
  forwardDoc: DocumentData | null;
  onClose: () => void;
  onSaved: () => void;
  onPreview: (doc: DocumentData) => void;
}

export const ComposeModal: React.FC<ComposeModalProps> = ({
  isOpen,
  user,
  documents,
  replyToDoc,
  forwardDoc,
  onClose,
  onSaved,
  onPreview,
}) => {
  const units = useMemo<AdminUnit[]>(() => getUnits(), []);
  const editorRef = useRef<HTMLDivElement>(null);

  const [subject, setSubject] = useState('');
  const [security, setSecurity] = useState<SecurityLevel>(SecurityLevel.NORMAL);
  const [priority, setPriority] = useState<PriorityLevel>('normal');
  const [toIds, setToIds] = useState<string[]>([]);
  const [ccIds, setCcIds] = useState<string[]>([]);
  const [keywords, setKeywords] = useState<string[]>([]);
  const [keywordInput, setKeywordInput] = useState('');
  const [htmlContent, setHtmlContent] = useState('');
  const [relatedDoc, setRelatedDoc] = useState<DocumentData | null>(null);
  const [showLinkPicker, setShowLinkPicker] = useState(false);
  const [linkSearch, setLinkSearch] = useState('');
  const [attachmentName, setAttachmentName] = useState('');
  const [ocrText, setOcrText] = useState('');
  const [isOcrRunning, setIsOcrRunning] = useState(false);
  const [isTracked, setIsTracked] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [printSettings, setPrintSettings] = useState<PrintSettings>(() => getConfig().defaultPrintSettings);

  useEffect(() => {
    if (!isOpen) return;
    setErrorMsg('');
    setPrintSettings(getConfig().defaultPrintSettings);

    if (replyToDoc) {
      setSubject(`رد على: ${replyToDoc.subject}`);
      const senderUnit = units.find((u) => u.name === replyToDoc.from);
      setToIds(senderUnit ? [senderUnit.id] : []);
      setRelatedDoc(replyToDoc);
      const html = `<p>بالإشارة إلى خطابكم ذي الرقم الإشاري (${replyToDoc.referenceNumber}) بشأن: ${replyToDoc.subject}، نفيدكم بالتالي:</p><p><br/></p>`;
      setHtmlContent(html);
      if (editorRef.current) editorRef.current.innerHTML = html;
    } else if (forwardDoc) {
      setSubject(`إحالة: ${forwardDoc.subject}`);
      setToIds([]);
      setRelatedDoc(forwardDoc);
      const html = `<p>نحيل إليكم الخطاب المرفق للاطلاع واتخاذ ما يلزم:</p><blockquote><strong>الموضوع الأصلي:</strong> ${forwardDoc.subject}<br/><strong>الإشاري:</strong> ${forwardDoc.referenceNumber}</blockquote><p><br/></p>`;
      setHtmlContent(html);
      if (editorRef.current) editorRef.current.innerHTML = html;
    } else {
      setSubject('');
      setSecurity(SecurityLevel.NORMAL);
      setPriority('normal');
      setToIds([]);
      setCcIds([]);
      setKeywords([]);
      setRelatedDoc(null);
      setAttachmentName('');
      setOcrText('');
      setHtmlContent('');
      if (editorRef.current) editorRef.current.innerHTML = '';
    }
  }, [isOpen, replyToDoc, forwardDoc, units]);

  const previewRefNumber = useMemo(() => {
    const destCode = toIds.length > 0 ? units.find((u) => u.id === toIds[0])?.code || '000' : '000';
    return generateReferenceNumber('104', destCode, false);
  }, [toIds, units]);

  const formalHeader = useMemo(() => {
    if (toIds.length === 0) return '';
    return (
      toIds
        .map((id) => {
          const u = units.find((item) => item.id === id);
          return u ? getFormalTitle(u) : '';
        })
        .filter(Boolean)
        .join('\n') + '\nالمحترمون'
    );
  }, [toIds, units]);

  if (!isOpen) return null;

  const toggleUnit = (id: string, list: string[], setter: (v: string[]) => void) => {
    if (list.includes(id)) setter(list.filter((item) => item !== id));
    else setter([...list, id]);
  };

  const addKeyword = () => {
    const clean = keywordInput.trim();
    if (clean && !keywords.includes(clean)) {
      setKeywords([...keywords, clean]);
    }
    setKeywordInput('');
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAttachmentName(file.name);
    if (file.type.startsWith('image/')) {
      setIsOcrRunning(true);
      setTimeout(() => {
        setOcrText(`نص مستخرج تلقائياً (OCR) من المرفق: ${file.name}`);
        setIsOcrRunning(false);
      }, 900);
    }
  };

  const execCmd = (cmd: string, val?: string) => {
    document.execCommand(cmd, false, val);
    if (editorRef.current) setHtmlContent(editorRef.current.innerHTML);
  };

  const insertTable = () => {
    execCmd(
      'insertHTML',
      '<table style="width:100%;border-collapse:collapse;margin:8px 0;font-size:12px;"><tr><th style="border:1px solid #cbd5e1;padding:6px;background:#f8fafc;">البند</th><th style="border:1px solid #cbd5e1;padding:6px;background:#f8fafc;">البيان</th></tr><tr><td style="border:1px solid #cbd5e1;padding:6px;">1</td><td style="border:1px solid #cbd5e1;padding:6px;">...</td></tr></table><p><br/></p>'
    );
  };

  const buildDocument = (incrementCounter: boolean): DocumentData | null => {
    if (!subject.trim()) {
      setErrorMsg('يرجى إدخال موضوع الخطاب');
      return null;
    }
    if (toIds.length === 0) {
      setErrorMsg('يرجى اختيار جهة توجيه واحدة على الأقل');
      return null;
    }
    const targetUnits = units.filter((u) => toIds.includes(u.id));
    if (targetUnits.some((u) => u.name === user.department)) {
      setErrorMsg(`لا يمكن توجيه أو إحالة المعاملة لنفس الجهة (${user.department})`);
      return null;
    }
    const bodyHtml = editorRef.current?.innerHTML || htmlContent;
    if (!bodyHtml.replace(/<[^>]*>/g, '').trim()) {
      setErrorMsg('يرجى كتابة نص الخطاب');
      return null;
    }

    setErrorMsg('');
    const destCode = targetUnits[0]?.code || '000';
    return {
      id: incrementCounter ? generateId() : 'preview-temp',
      referenceNumber: generateReferenceNumber('104', destCode, incrementCounter),
      subject: subject.trim(),
      date: getCurrentDateISO(),
      from: user.department,
      to: targetUnits.map((u) => u.name).join('، '),
      type: 'outgoing',
      security,
      priority,
      status: 'active',
      hasDigitalSignature: true,
      isTracked,
      keywords,
      content: bodyHtml,
      ccRecipients: ccIds.map((id) => units.find((u) => u.id === id)?.name || id),
      ocrText: ocrText || undefined,
      attachmentName: attachmentName || undefined,
      attachmentCount: attachmentName ? 1 : 0,
      relatedDocumentId: relatedDoc?.id,
      recipientsHeader: formalHeader,
      printSettings,
      trackingHistory: [
        {
          id: generateId(),
          date: `${getCurrentDateISO()} ${new Date().toTimeString().slice(0, 5)}`,
          action: 'status_change',
          user: user.name,
          details: 'إنشاء الخطاب واعتماده إلكترونياً عبر تطبيق تراسل',
        },
      ],
    };
  };

  const handleSave = () => {
    const doc = buildDocument(true);
    if (!doc) return;
    saveDocument(doc);
    onSaved();
    onClose();
  };

  const handlePreview = () => {
    const doc = buildDocument(false);
    if (!doc) return;
    onPreview(doc);
  };

  const filteredLinks = documents.filter(
    (d) =>
      d.subject.toLowerCase().includes(linkSearch.toLowerCase()) ||
      d.referenceNumber.toLowerCase().includes(linkSearch.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 bg-[#F8FAFC] flex flex-col safe-top safe-bottom animate-slide-up">
      {/* Header */}
      <div className="bg-gradient-to-l from-[#1B355A] to-[#254B7C] text-white px-4 py-3.5 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2.5">
          <button onClick={onClose} className="p-2 rounded-full bg-white/10 active:bg-white/20">
            <X className="w-5 h-5" />
          </button>
          <div>
            <h3 className="text-sm font-bold">
              {replyToDoc ? 'الرد على خطاب' : forwardDoc ? 'إحالة خطاب' : 'إنشاء خطاب جديد'}
            </h3>
            <div className="text-[10px] text-[#D4AF5A] font-semibold tabular-nums" dir="ltr">
              {previewRefNumber}
            </div>
          </div>
        </div>
        <button
          onClick={handlePreview}
          className="px-3 py-1.5 bg-white/15 active:bg-white/25 rounded-xl text-xs font-bold flex items-center gap-1"
        >
          <Eye className="w-3.5 h-3.5" />
          <span>معاينة</span>
        </button>
      </div>

      {/* Scrollable Form */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {errorMsg && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-xs font-bold p-3 rounded-xl">
            {errorMsg}
          </div>
        )}

        {/* Subject & Classification */}
        <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3.5">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">موضوع الخطاب *</label>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="مثال: تقرير المراجعة الربع سنوي..."
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:bg-white focus:outline-none focus:border-[#1B355A]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">درجة السرية</label>
            <div className="grid grid-cols-4 gap-1.5">
              {Object.values(SecurityLevel).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setSecurity(lvl)}
                  className={`py-2 rounded-xl text-[11px] font-bold border transition-all ${
                    security === lvl
                      ? 'bg-[#1B355A] text-white border-[#1B355A]'
                      : 'bg-slate-50 text-slate-600 border-slate-200'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between pt-1">
            <span className="text-xs font-bold text-slate-700">أولوية عاجلة</span>
            <button
              type="button"
              onClick={() => setPriority(priority === 'urgent' ? 'normal' : 'urgent')}
              className={`px-3 py-1.5 rounded-full text-[11px] font-bold border ${
                priority === 'urgent'
                  ? 'bg-orange-500 text-white border-orange-500'
                  : 'bg-slate-50 text-slate-600 border-slate-200'
              }`}
            >
              {priority === 'urgent' ? 'معاملة عاجلة ✓' : 'عادي'}
            </button>
          </div>
        </div>

        {/* Link Previous Document */}
        <div className="bg-[#FDFBF6] rounded-2xl border border-[#B8963E]/35 p-3.5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-[#1B355A] flex items-center gap-1.5">
              <Link2 className="w-4 h-4 text-[#B8963E]" />
              الربط بخطاب سابق
            </span>
            {!relatedDoc && (
              <button
                type="button"
                onClick={() => setShowLinkPicker(true)}
                className="text-[11px] font-bold bg-[#B8963E] text-white px-2.5 py-1 rounded-lg"
              >
                + اختيار خطاب
              </button>
            )}
          </div>
          {relatedDoc ? (
            <div className="bg-white rounded-xl border border-slate-200 p-2.5 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="text-xs font-bold text-slate-800 truncate">{relatedDoc.subject}</div>
                <div className="text-[10px] text-slate-400 tabular-nums">{relatedDoc.referenceNumber}</div>
              </div>
              <button
                type="button"
                onClick={() => setRelatedDoc(null)}
                className="p-1.5 text-red-500 bg-red-50 rounded-lg shrink-0"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <p className="text-[11px] text-slate-400">لا يوجد خطاب مرتبط حالياً (اختياري)</p>
          )}
        </div>

        {/* Recipients (TO) */}
        <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
          <label className="block text-xs font-bold text-slate-700">إلى (جهات التوجيه والاختصاص) *</label>
          <div className="flex flex-wrap gap-1.5">
            {units
              .filter((u) => u.name !== user.department)
              .map((u) => {
                const active = toIds.includes(u.id);
                return (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => toggleUnit(u.id, toIds, setToIds)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                      active
                        ? 'bg-[#1B355A] text-white border-[#1B355A]'
                        : 'bg-slate-50 text-slate-600 border-slate-200'
                    }`}
                  >
                    {u.name}
                  </button>
                );
              })}
          </div>
          {formalHeader && (
            <div className="bg-emerald-50/70 border border-emerald-200/70 rounded-xl p-2.5 text-[11px] text-emerald-900 whitespace-pre-line">
              <span className="font-bold">الصيغة الرسمية: </span>
              {formalHeader}
            </div>
          )}

          {/* CC */}
          <div className="pt-2 border-t border-slate-100">
            <label className="block text-xs font-bold text-slate-500 mb-1.5">نسخة للعلم (CC)</label>
            <div className="flex flex-wrap gap-1.5">
              {units.map((u) => {
                const active = ccIds.includes(u.id);
                return (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => toggleUnit(u.id, ccIds, setCcIds)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border ${
                      active
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : 'bg-slate-50 text-slate-500 border-slate-200'
                    }`}
                  >
                    {u.name}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Rich Text Editor */}
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <div className="bg-slate-50 border-b border-slate-200 p-2 flex items-center gap-1 overflow-x-auto">
            <button type="button" onMouseDown={(e) => { e.preventDefault(); execCmd('bold'); }} className="p-2 rounded-lg text-slate-600 active:bg-slate-200"><Bold className="w-4 h-4" /></button>
            <button type="button" onMouseDown={(e) => { e.preventDefault(); execCmd('italic'); }} className="p-2 rounded-lg text-slate-600 active:bg-slate-200"><Italic className="w-4 h-4" /></button>
            <button type="button" onMouseDown={(e) => { e.preventDefault(); execCmd('underline'); }} className="p-2 rounded-lg text-slate-600 active:bg-slate-200"><Underline className="w-4 h-4" /></button>
            <div className="w-px h-5 bg-slate-300 mx-1" />
            <button type="button" onMouseDown={(e) => { e.preventDefault(); execCmd('justifyRight'); }} className="p-2 rounded-lg text-slate-600 active:bg-slate-200"><AlignRight className="w-4 h-4" /></button>
            <button type="button" onMouseDown={(e) => { e.preventDefault(); execCmd('justifyCenter'); }} className="p-2 rounded-lg text-slate-600 active:bg-slate-200"><AlignCenter className="w-4 h-4" /></button>
            <button type="button" onMouseDown={(e) => { e.preventDefault(); execCmd('justifyFull'); }} className="p-2 rounded-lg text-slate-600 active:bg-slate-200"><AlignJustify className="w-4 h-4" /></button>
            <div className="w-px h-5 bg-slate-300 mx-1" />
            <button type="button" onMouseDown={(e) => { e.preventDefault(); insertTable(); }} className="p-2 rounded-lg text-slate-600 active:bg-slate-200"><Table className="w-4 h-4" /></button>
          </div>
          <div
            ref={editorRef}
            contentEditable
            onInput={(e) => setHtmlContent(e.currentTarget.innerHTML)}
            className="min-h-[160px] p-4 text-sm text-slate-800 leading-7 outline-none"
            dir="rtl"
          />
        </div>

        {/* Keywords */}
        <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-2.5">
          <label className="block text-xs font-bold text-slate-700">الكلمات المفتاحية للأرشفة</label>
          <div className="flex gap-2">
            <input
              type="text"
              value={keywordInput}
              onChange={(e) => setKeywordInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addKeyword();
                }
              }}
              placeholder="أضف كلمة مفتاحية..."
              className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-[#1B355A]"
            />
            <button
              type="button"
              onClick={addKeyword}
              className="px-3 py-2 bg-[#1B355A] text-white rounded-xl text-xs font-bold flex items-center gap-1"
            >
              <Plus className="w-4 h-4" />
              إضافة
            </button>
          </div>
          {keywords.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {keywords.map((k) => (
                <span
                  key={k}
                  className="bg-[#E8EDF5] text-[#1B355A] text-xs font-bold px-2.5 py-1 rounded-lg inline-flex items-center gap-1"
                >
                  #{k}
                  <button type="button" onClick={() => setKeywords(keywords.filter((x) => x !== k))}>
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Attachment + OCR & Print Options */}
        <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
              <Paperclip className="w-4 h-4 text-[#1B355A]" />
              المرفقات والمسح الضوئي (OCR)
            </span>
          </div>
          <label className="block border-2 border-dashed border-slate-300 rounded-xl p-4 text-center bg-slate-50 cursor-pointer">
            <input type="file" className="hidden" accept="image/*,.pdf" onChange={handleFileChange} />
            <p className="text-xs font-bold text-slate-600">
              {isOcrRunning ? 'جاري استخراج النص عبر OCR...' : 'اضغط لرفع ملف أو التقاط صورة مرفق'}
            </p>
            <p className="text-[10px] text-slate-400 mt-1">يدعم PDF والصور مع فهرسة النص تلقائياً</p>
          </label>
          {attachmentName && (
            <div className="flex items-center justify-between bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2">
              <span className="text-xs font-bold text-emerald-800 truncate">{attachmentName}</span>
              <button
                type="button"
                onClick={() => {
                  setAttachmentName('');
                  setOcrText('');
                }}
                className="text-red-500 p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Print & Tracking Toggles */}
          <div className="pt-3 border-t border-slate-100 space-y-2.5">
            <div className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
              <Printer className="w-4 h-4 text-[#1B355A]" />
              خيارات الطباعة والتتبع
            </div>
            {[
              { label: 'الباركود الموحد', key: 'showBarcode' as const },
              { label: 'رمز الاستجابة السريعة QR', key: 'showQRCode' as const },
              { label: 'التوقيع والختم الإلكتروني', key: 'showStamp' as const },
            ].map((item) => (
              <label key={item.key} className="flex items-center justify-between text-xs text-slate-700">
                <span>{item.label}</span>
                <input
                  type="checkbox"
                  checked={printSettings[item.key]}
                  onChange={() =>
                    setPrintSettings((prev) => ({ ...prev, [item.key]: !prev[item.key] }))
                  }
                  className="w-4 h-4 accent-[#1B355A]"
                />
              </label>
            ))}
            <label className="flex items-center justify-between text-xs text-slate-700">
              <span>تفعيل التتبع الفوري للمعاملة</span>
              <input
                type="checkbox"
                checked={isTracked}
                onChange={() => setIsTracked(!isTracked)}
                className="w-4 h-4 accent-[#1B355A]"
              />
            </label>
          </div>
        </div>
      </div>

      {/* Sticky Footer Actions */}
      <div className="bg-white border-t border-slate-200 px-4 py-3 flex items-center gap-2.5 shrink-0">
        <button
          type="button"
          onClick={handleSave}
          className="flex-1 py-3 bg-emerald-600 active:bg-emerald-700 text-white rounded-xl text-sm font-bold flex items-center justify-center gap-2 shadow-sm"
        >
          <CheckCircle2 className="w-4 h-4" />
          <span>اعتماد وحفظ</span>
        </button>
        <button
          type="button"
          onClick={handlePreview}
          className="px-4 py-3 bg-slate-100 active:bg-slate-200 text-[#1B355A] rounded-xl text-xs font-bold"
        >
          معاينة A4
        </button>
      </div>

      {/* Document Link Picker Bottom Sheet */}
      {showLinkPicker && (
        <div className="fixed inset-0 z-60 bg-slate-950/50 flex items-end">
          <div className="w-full bg-white rounded-t-3xl max-h-[75vh] flex flex-col p-4 safe-bottom animate-slide-up">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h4 className="text-sm font-bold text-slate-900">اختيار خطاب سابق للربط</h4>
              <button onClick={() => setShowLinkPicker(false)} className="p-1.5 rounded-full bg-slate-100">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="relative my-3">
              <Search className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={linkSearch}
                onChange={(e) => setLinkSearch(e.target.value)}
                placeholder="بحث بالموضوع أو الرقم الإشاري..."
                className="w-full bg-slate-50 border border-slate-200 rounded-xl pr-9 pl-3 py-2 text-xs"
              />
            </div>
            <div className="flex-1 overflow-y-auto space-y-2">
              {filteredLinks.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => {
                    setRelatedDoc(d);
                    if (!subject) setSubject(`إحالة: ${d.subject}`);
                    setShowLinkPicker(false);
                  }}
                  className="w-full text-right bg-slate-50 active:bg-[#E8EDF5] border border-slate-200 rounded-xl p-3"
                >
                  <div className="text-xs font-bold text-slate-800">{d.subject}</div>
                  <div className="text-[10px] text-slate-400 mt-1 tabular-nums">
                    {d.referenceNumber} • {d.date}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
