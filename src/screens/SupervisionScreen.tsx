import React, { useState, useMemo } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import {
  ShieldAlert,
  Forward,
  CheckCircle2,
  Eye,
  Reply,
  Paperclip,
  BarChart3,
  UserCheck,
  Activity,
} from 'lucide-react';
import type { DocumentData } from '../types';
import { getEmployees, getUnits } from '../services/tarasolStore';

interface SupervisionScreenProps {
  documents: DocumentData[];
  onForwardDoc: (doc: DocumentData) => void;
}

export const SupervisionScreen: React.FC<SupervisionScreenProps> = ({ documents, onForwardDoc }) => {
  const [activeTab, setActiveTab] = useState<'statistics' | 'audit' | 'tracking'>('statistics');
  const [selectedEmpId, setSelectedEmpId] = useState('');
  const [selectedTrackedId, setSelectedTrackedId] = useState<string>(
    () => documents.find((d) => d.isTracked)?.id || ''
  );

  const employees = useMemo(() => getEmployees(), []);
  const units = useMemo(() => getUnits(), []);

  const docsByUnit = useMemo(
    () =>
      units
        .map((u) => ({
          name: u.name.split(' ').slice(0, 2).join(' '),
          incoming: documents.filter((d) => d.to.includes(u.name)).length,
          outgoing: documents.filter((d) => d.from === u.name).length,
        }))
        .filter((x) => x.incoming > 0 || x.outgoing > 0),
    [documents, units]
  );

  const typeDist = useMemo(
    () => [
      { name: 'وارد', value: documents.filter((d) => d.type === 'incoming').length },
      { name: 'صادر', value: documents.filter((d) => d.type === 'outgoing').length },
    ],
    [documents]
  );

  const auditDocs = useMemo(() => {
    if (!selectedEmpId) return [];
    const emp = employees.find((e) => e.id === selectedEmpId);
    if (!emp) return [];
    return documents.filter((d) => d.from === emp.department || d.to.includes(emp.department));
  }, [selectedEmpId, employees, documents]);

  const trackedDocs = useMemo(() => documents.filter((d) => d.isTracked), [documents]);
  const selectedTracked = trackedDocs.find((d) => d.id === selectedTrackedId) || trackedDocs[0];

  return (
    <div className="min-h-full bg-[#FDFBF6] pb-28 animate-fade-in-up">
      {/* Sub-Tabs */}
      <div className="bg-white border-b border-slate-200 px-3 pt-2 flex gap-1 sticky top-0 z-10">
        {[
          { id: 'statistics' as const, label: 'الإحصائيات', icon: BarChart3 },
          { id: 'audit' as const, label: 'التدقيق', icon: UserCheck },
          { id: 'tracking' as const, label: 'التتبع', icon: Activity },
        ].map((t) => {
          const Icon = t.icon;
          const active = activeTab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={`flex-1 pb-2.5 pt-1.5 text-xs font-bold border-b-2 flex items-center justify-center gap-1.5 transition-colors ${
                active ? 'border-[#B8963E] text-[#1B355A]' : 'border-transparent text-slate-500'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      <div className="p-4 space-y-4">
        {activeTab === 'statistics' && (
          <>
            <div className="grid grid-cols-3 gap-2.5">
              <div className="bg-white rounded-2xl border border-slate-200 p-3 text-center">
                <div className="text-xl font-bold text-slate-900 tabular-nums">{documents.length}</div>
                <div className="text-[10px] text-slate-500 font-medium mt-0.5">الإجمالي</div>
              </div>
              <div className="bg-white rounded-2xl border border-slate-200 p-3 text-center">
                <div className="text-xl font-bold text-[#1B355A] tabular-nums">
                  {documents.filter((d) => d.type === 'outgoing').length}
                </div>
                <div className="text-[10px] text-slate-500 font-medium mt-0.5">الصادر</div>
              </div>
              <div className="bg-white rounded-2xl border border-slate-200 p-3 text-center">
                <div className="text-xl font-bold text-[#B8963E] tabular-nums">
                  {documents.filter((d) => d.type === 'incoming').length}
                </div>
                <div className="text-[10px] text-slate-500 font-medium mt-0.5">الوارد</div>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-4">
              <h3 className="text-xs font-bold text-slate-900 mb-3">نشاط الوحدات الإدارية</h3>
              <div className="h-56 w-full" dir="ltr">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={docsByUnit}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                    <XAxis dataKey="name" tick={{ fill: '#64748B', fontSize: 10 }} />
                    <YAxis tick={{ fill: '#64748B', fontSize: 10 }} allowDecimals={false} />
                    <Tooltip />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                    <Bar dataKey="outgoing" name="صادر" fill="#1B355A" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="incoming" name="وارد" fill="#B8963E" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-4">
              <h3 className="text-xs font-bold text-slate-900 mb-2">توزيع أنواع المعاملات</h3>
              <div className="h-52 w-full" dir="ltr">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={typeDist}
                      cx="50%"
                      cy="50%"
                      innerRadius={45}
                      outerRadius={75}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      <Cell fill="#2563EB" />
                      <Cell fill="#059669" />
                    </Pie>
                    <Tooltip />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </>
        )}

        {activeTab === 'audit' && (
          <div className="space-y-4">
            <div className="bg-[#E8EDF5] border border-[#1B355A]/20 rounded-2xl p-3.5 flex items-start gap-2.5">
              <ShieldAlert className="w-5 h-5 text-[#1B355A] shrink-0 mt-0.5" />
              <div>
                <h4 className="text-xs font-bold text-[#1B355A]">وضع الرقابة الإدارية (Audit)</h4>
                <p className="text-[11px] text-slate-600 mt-0.5 leading-relaxed">
                  يتيح الاطلاع على صناديق المراسلات للموظفين التابعين. يتم تسجيل جميع عمليات الدخول لأغراض التدقيق.
                </p>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-4">
              <label className="block text-xs font-bold text-slate-700 mb-2">اختر الموظف للمعاينة:</label>
              <select
                value={selectedEmpId}
                onChange={(e) => setSelectedEmpId(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs font-bold text-slate-800 focus:outline-none focus:border-[#1B355A]"
              >
                <option value="">-- اختر من القائمة --</option>
                {employees.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.name} — {e.department}
                  </option>
                ))}
              </select>
            </div>

            {selectedEmpId && (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between px-1">
                  <span className="text-xs font-bold text-slate-700">مراسلات الموظف ({auditDocs.length})</span>
                  <span className="text-[10px] font-bold bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full">
                    متصل الآن كمراقب
                  </span>
                </div>
                {auditDocs.map((doc) => (
                  <div
                    key={doc.id}
                    className="bg-white rounded-2xl border border-slate-200 p-3.5 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-900 truncate">{doc.subject}</div>
                      <div className="text-[10px] text-slate-400 mt-1 tabular-nums">
                        {doc.referenceNumber} • {doc.date}
                      </div>
                    </div>
                    <button
                      onClick={() => onForwardDoc(doc)}
                      className="px-2.5 py-1.5 bg-[#E8EDF5] text-[#1B355A] rounded-xl text-[11px] font-bold flex items-center gap-1 shrink-0"
                    >
                      <Forward className="w-3.5 h-3.5" />
                      إحالة
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'tracking' && (
          <div className="space-y-4">
            {/* Horizontal Tracked Document Selector */}
            <div className="flex gap-2 overflow-x-auto pb-1">
              {trackedDocs.map((doc) => {
                const active = selectedTracked?.id === doc.id;
                return (
                  <button
                    key={doc.id}
                    onClick={() => setSelectedTrackedId(doc.id)}
                    className={`min-w-[200px] text-right p-3 rounded-2xl border shrink-0 transition-all ${
                      active
                        ? 'bg-[#1B355A] text-white border-[#1B355A] shadow-sm'
                        : 'bg-white text-slate-700 border-slate-200'
                    }`}
                  >
                    <div className={`text-[10px] tabular-nums ${active ? 'text-[#D4AF5A]' : 'text-slate-400'}`}>
                      {doc.referenceNumber}
                    </div>
                    <div className="text-xs font-bold line-clamp-2 mt-1">{doc.subject}</div>
                  </button>
                );
              })}
            </div>

            {selectedTracked && (
              <div className="bg-white rounded-2xl border border-slate-200 p-4">
                <div className="pb-3 mb-4 border-b border-slate-100">
                  <h4 className="text-sm font-bold text-slate-900">{selectedTracked.subject}</h4>
                  <p className="text-[11px] text-slate-500 mt-1">
                    من: {selectedTracked.from} ← إلى: {selectedTracked.to}
                  </p>
                </div>

                <h5 className="text-xs font-bold text-[#1B355A] mb-4">سجل التحديثات والإجراءات</h5>
                <div className="space-y-5 relative">
                  {(selectedTracked.trackingHistory || []).map((upd, idx, arr) => (
                    <div key={upd.id} className="relative flex gap-3">
                      {idx < arr.length - 1 && (
                        <div className="absolute top-8 right-[15px] bottom-[-20px] w-0.5 bg-slate-200" />
                      )}
                      <div className="w-8 h-8 rounded-full bg-[#E8EDF5] text-[#1B355A] border-2 border-[#1B355A] flex items-center justify-center shrink-0 relative z-10">
                        {upd.action === 'reply' && <Reply className="w-3.5 h-3.5" />}
                        {upd.action === 'attachment' && <Paperclip className="w-3.5 h-3.5" />}
                        {upd.action === 'view' && <Eye className="w-3.5 h-3.5" />}
                        {upd.action === 'status_change' && <CheckCircle2 className="w-3.5 h-3.5" />}
                      </div>
                      <div className="flex-1 pt-0.5">
                        <div className="text-xs font-bold text-slate-900">{upd.details}</div>
                        <div className="flex items-center justify-between mt-1">
                          <span className="text-[11px] font-medium text-[#1B355A]">بواسطة: {upd.user}</span>
                          <span className="text-[10px] text-slate-400 tabular-nums" dir="ltr">
                            {upd.date}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
