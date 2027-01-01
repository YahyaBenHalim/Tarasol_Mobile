import React, { useState } from 'react';
import QRCode from 'react-qr-code';
import {
  Printer,
  GitFork,
  Plus,
  Trash2,
  CheckCircle2,
  XCircle,
  Upload,
  X,
  LogOut,
} from 'lucide-react';
import type { CorrespondenceRule, TarasolConfig, UnitType } from '../types';
import {
  deleteRule,
  generateId,
  getConfig,
  getRules,
  saveConfig,
  saveRule,
} from '../services/tarasolStore';

interface SettingsScreenProps {
  onLogout: () => void;
}

export const SettingsScreen: React.FC<SettingsScreenProps> = ({ onLogout }) => {
  const [activeTab, setActiveTab] = useState<'print' | 'rules'>('print');
  const [config, setConfig] = useState<TarasolConfig>(() => getConfig());
  const [rules, setRules] = useState<CorrespondenceRule[]>(() => getRules());
  const [showRuleSheet, setShowRuleSheet] = useState(false);
  const [fromType, setFromType] = useState<UnitType>('قسم');
  const [toType, setToType] = useState<UnitType | 'All'>('إدارة');
  const [allowed, setAllowed] = useState(true);
  const [desc, setDesc] = useState('');

  const updateCfg = (next: TarasolConfig) => {
    setConfig(next);
    saveConfig(next);
  };

  const handleImageUpload = (field: 'signatureImage' | 'stampImage', file?: File) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      updateCfg({
        ...config,
        defaultPrintSettings: {
          ...config.defaultPrintSettings,
          [field]: ev.target?.result as string,
        },
      });
    };
    reader.readAsDataURL(file);
  };

  const handleAddRule = (e: React.FormEvent) => {
    e.preventDefault();
    saveRule({
      id: generateId(),
      fromType,
      toType,
      allowed,
      description: desc.trim() || `توجيه المراسلات من ${fromType} إلى ${toType === 'All' ? 'كافة الوحدات' : toType}`,
    });
    setRules(getRules());
    setDesc('');
    setShowRuleSheet(false);
  };

  const ps = config.defaultPrintSettings;

  return (
    <div className="pb-28 animate-fade-in-up">
      {/* Sub-Tabs */}
      <div className="bg-white border-b border-slate-200 px-4 pt-2 flex gap-2 sticky top-0 z-10">
        <button
          onClick={() => setActiveTab('print')}
          className={`flex-1 pb-2.5 pt-1.5 text-xs font-bold border-b-2 flex items-center justify-center gap-1.5 ${
            activeTab === 'print' ? 'border-[#1B355A] text-[#1B355A]' : 'border-transparent text-slate-500'
          }`}
        >
          <Printer className="w-4 h-4" />
          <span>خيارات الطباعة</span>
        </button>
        <button
          onClick={() => setActiveTab('rules')}
          className={`flex-1 pb-2.5 pt-1.5 text-xs font-bold border-b-2 flex items-center justify-center gap-1.5 ${
            activeTab === 'rules' ? 'border-[#1B355A] text-[#1B355A]' : 'border-transparent text-slate-500'
          }`}
        >
          <GitFork className="w-4 h-4" />
          <span>قواعد التراسل ({rules.length})</span>
        </button>
      </div>

      <div className="p-4 space-y-4">
        {activeTab === 'print' ? (
          <>
            {/* Print Toggles */}
            <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
              <h3 className="text-xs font-bold text-slate-900">عناصر الورق الرسمي</h3>
              {[
                { key: 'showBarcode' as const, label: 'الباركود الموحد (أعلى يسار)' },
                { key: 'showQRCode' as const, label: 'رمز الاستجابة السريعة QR' },
                { key: 'showSignature' as const, label: 'التوقيع الرسمي' },
                { key: 'showStamp' as const, label: 'الختم الإلكتروني' },
              ].map((item) => (
                <label key={item.key} className="flex items-center justify-between py-1 text-xs text-slate-700">
                  <span className="font-medium">{item.label}</span>
                  <input
                    type="checkbox"
                    checked={ps[item.key]}
                    onChange={() =>
                      updateCfg({
                        ...config,
                        defaultPrintSettings: { ...ps, [item.key]: !ps[item.key] },
                      })
                    }
                    className="w-4 h-4 accent-[#1B355A]"
                  />
                </label>
              ))}
            </div>

            {/* Margins */}
            <div className="bg-white rounded-2xl border border-slate-200 p-4">
              <h3 className="text-xs font-bold text-slate-900 mb-3">هوامش الطباعة (مم)</h3>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { key: 'marginTop' as const, label: 'هامش الرأس' },
                  { key: 'marginBottom' as const, label: 'هامش التذييل' },
                  { key: 'marginRight' as const, label: 'هامش أيمن' },
                  { key: 'marginLeft' as const, label: 'هامش أيسر' },
                ].map((m) => (
                  <div key={m.key}>
                    <label className="block text-[11px] font-bold text-slate-500 mb-1">{m.label}</label>
                    <input
                      type="number"
                      value={ps[m.key]}
                      onChange={(e) =>
                        updateCfg({
                          ...config,
                          defaultPrintSettings: { ...ps, [m.key]: Number(e.target.value) },
                        })
                      }
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs tabular-nums"
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Signature & Stamp Upload */}
            <div className="grid grid-cols-2 gap-3">
              {(
                [
                  { field: 'signatureImage', label: 'التوقيع (PNG)' },
                  { field: 'stampImage', label: 'الختم (PNG)' },
                ] as const
              ).map((item) => (
                <div key={item.field} className="bg-white rounded-2xl border border-slate-200 p-3 text-center">
                  <div className="text-xs font-bold text-slate-700 mb-2">{item.label}</div>
                  {ps[item.field] ? (
                    <div className="relative h-20 flex items-center justify-center bg-slate-50 rounded-xl p-2">
                      <img src={ps[item.field]} alt={item.label} className="max-h-full object-contain" />
                      <button
                        onClick={() =>
                          updateCfg({
                            ...config,
                            defaultPrintSettings: { ...ps, [item.field]: undefined },
                          })
                        }
                        className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-0.5"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ) : (
                    <label className="h-20 border-2 border-dashed border-slate-200 rounded-xl flex flex-col items-center justify-center gap-1 cursor-pointer bg-slate-50">
                      <Upload className="w-4 h-4 text-slate-400" />
                      <span className="text-[10px] text-slate-500 font-medium">رفع صورة</span>
                      <input
                        type="file"
                        accept="image/png"
                        className="hidden"
                        onChange={(e) => handleImageUpload(item.field, e.target.files?.[0])}
                      />
                    </label>
                  )}
                </div>
              ))}
            </div>

            {/* Live Mini A4 Preview */}
            <div className="bg-white rounded-2xl border border-slate-200 p-4">
              <div className="text-xs font-bold text-slate-800 mb-3">معاينة مصغرة للورقة (A4)</div>
              <div className="w-44 aspect-[210/297] mx-auto bg-white border border-slate-300 rounded shadow-md p-3 flex flex-col justify-between text-[7px]">
                <div className="flex justify-between items-start border-b border-dashed border-slate-200 pb-2">
                  <img src="./logo.png" alt="logo" className="w-5 h-5 object-contain opacity-60" />
                  {ps.showBarcode && (
                    <div className="text-left">
                      <div className="h-2 w-10 bg-slate-800 mb-0.5" />
                      <span className="text-[5px] text-slate-500">REF-2026-001</span>
                    </div>
                  )}
                </div>
                <div className="space-y-1.5 my-2">
                  <div className="h-1.5 bg-slate-100 rounded w-3/4" />
                  <div className="h-1.5 bg-slate-100 rounded w-full" />
                  <div className="h-1.5 bg-slate-100 rounded w-5/6" />
                </div>
                <div className="flex justify-between items-end pt-2 border-t border-slate-100">
                  {ps.showQRCode && <QRCode value="TARASOL" size={24} />}
                  <div className="text-center">
                    <div className="font-bold text-slate-800">أحمد المحمد</div>
                    {ps.showStamp && (
                      <div className="w-6 h-6 rounded-full border border-[#1B355A]/40 mx-auto mt-0.5" />
                    )}
                  </div>
                </div>
              </div>
            </div>
          </>
        ) : (
          <>
            {/* General Policies */}
            <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
              <h3 className="text-xs font-bold text-slate-900">السياسات العامة للتوجيه</h3>
              <label className="flex items-center justify-between text-xs text-slate-700">
                <span>التراسل الرأسي (التبعية الإدارية)</span>
                <input
                  type="checkbox"
                  checked={config.verticalCorrespondence}
                  onChange={() =>
                    updateCfg({ ...config, verticalCorrespondence: !config.verticalCorrespondence })
                  }
                  className="w-4 h-4 accent-[#1B355A]"
                />
              </label>
              <label className="flex items-center justify-between text-xs text-slate-700">
                <span>التراسل الأفقي المباشر بين الأقسام</span>
                <input
                  type="checkbox"
                  checked={config.horizontalCorrespondence}
                  onChange={() =>
                    updateCfg({ ...config, horizontalCorrespondence: !config.horizontalCorrespondence })
                  }
                  className="w-4 h-4 accent-[#1B355A]"
                />
              </label>
            </div>

            <button
              onClick={() => setShowRuleSheet(true)}
              className="w-full py-3 bg-[#1B355A] text-white rounded-2xl text-xs font-bold flex items-center justify-center gap-1.5 shadow-xs"
            >
              <Plus className="w-4 h-4" />
              <span>إضافة قاعدة توجيه جديدة</span>
            </button>

            <div className="space-y-2.5">
              {rules.map((r) => (
                <div
                  key={r.id}
                  className="bg-white rounded-2xl border border-slate-200 p-3.5 flex items-center justify-between gap-2"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <button
                      onClick={() => {
                        saveRule({ ...r, allowed: !r.allowed });
                        setRules(getRules());
                      }}
                      className={`w-8 h-8 rounded-xl text-white flex items-center justify-center shrink-0 ${
                        r.allowed ? 'bg-emerald-600' : 'bg-rose-500'
                      }`}
                    >
                      {r.allowed ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                    </button>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-800">
                        {r.fromType} ➜ {r.toType === 'All' ? 'كافة الوحدات' : r.toType}
                      </div>
                      <p className="text-[11px] text-slate-500 truncate mt-0.5">{r.description}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      deleteRule(r.id);
                      setRules(getRules());
                    }}
                    className="p-2 text-slate-400 active:text-red-600"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </>
        )}

        {/* Logout */}
        <button
          onClick={onLogout}
          className="w-full py-3 bg-red-50 active:bg-red-100 text-red-600 border border-red-200 rounded-2xl text-xs font-bold flex items-center justify-center gap-2"
        >
          <LogOut className="w-4 h-4" />
          <span>تسجيل الخروج</span>
        </button>
      </div>

      {/* Add Rule Sheet */}
      {showRuleSheet && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 flex items-end">
          <form
            onSubmit={handleAddRule}
            className="w-full bg-white rounded-t-3xl p-5 space-y-3.5 safe-bottom animate-slide-up"
          >
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h4 className="text-sm font-bold text-slate-900">إضافة قاعدة توجيه جديدة</h4>
              <button type="button" onClick={() => setShowRuleSheet(false)} className="p-1.5 bg-slate-100 rounded-full">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">الجهة المرسلة</label>
              <select
                value={fromType}
                onChange={(e) => setFromType(e.target.value as UnitType)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs"
              >
                {(['ديوان المعهد', 'إدارة', 'مكتب', 'قسم', 'وحدة', 'لجنة', 'فرع'] as UnitType[]).map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">الجهة المستقبلة</label>
              <select
                value={toType}
                onChange={(e) => setToType(e.target.value as UnitType | 'All')}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs"
              >
                <option value="All">كافة الوحدات (الجميع)</option>
                {(['ديوان المعهد', 'إدارة', 'مكتب', 'قسم', 'وحدة', 'لجنة', 'فرع'] as UnitType[]).map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">الحالة</label>
              <select
                value={allowed ? 'allowed' : 'blocked'}
                onChange={(e) => setAllowed(e.target.value === 'allowed')}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs"
              >
                <option value="allowed">مسموح بالتراسل المباشر</option>
                <option value="blocked">محظور</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">الوصف</label>
              <input
                type="text"
                value={desc}
                onChange={(e) => setDesc(e.target.value)}
                placeholder="ملاحظات القاعدة..."
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs"
              />
            </div>
            <button
              type="submit"
              className="w-full py-3 bg-[#1B355A] text-white rounded-xl text-xs font-bold"
            >
              حفظ وتثبيت القاعدة
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
