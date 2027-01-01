import React, { useState, useEffect, useCallback } from 'react';
import {
  LayoutDashboard,
  Mail,
  Archive,
  BarChart3,
  Settings,
  Plus,
  Mic,
  Bell,
  CheckCircle2,
} from 'lucide-react';
import type { AppTab, DocumentData, Employee } from './types';
import {
  getDocuments,
  getSavedUser,
  initTarasolStore,
  saveUserSession,
} from './services/tarasolStore';
import { LoginScreen } from './screens/LoginScreen';
import { DashboardScreen } from './screens/DashboardScreen';
import { CorrespondenceScreen } from './screens/CorrespondenceScreen';
import { ArchiveScreen } from './screens/ArchiveScreen';
import { SupervisionScreen } from './screens/SupervisionScreen';
import { SettingsScreen } from './screens/SettingsScreen';
import { DocumentViewerSheet } from './components/DocumentViewerSheet';
import { ComposeModal } from './components/ComposeModal';
import { VoiceAssistantSheet } from './components/VoiceAssistantSheet';

const TAB_TITLES: Record<AppTab, string> = {
  dashboard: 'لوحة المعلومات',
  correspondence: 'إدارة التراسل',
  archive: 'الأرشيف الإلكتروني',
  supervision: 'الرقابة والمتابعة',
  settings: 'إعدادات التراسل',
};

export const App: React.FC = () => {
  const [user, setUser] = useState<Employee | null>(() => {
    initTarasolStore();
    return getSavedUser();
  });
  const [activeTab, setActiveTab] = useState<AppTab>('dashboard');
  const [documents, setDocuments] = useState<DocumentData[]>([]);

  // Modals State
  const [viewerDoc, setViewerDoc] = useState<DocumentData | null>(null);
  const [viewerInitialMode, setViewerInitialMode] = useState<'view' | 'print'>('view');
  const [isComposeOpen, setIsComposeOpen] = useState(false);
  const [replyToDoc, setReplyToDoc] = useState<DocumentData | null>(null);
  const [forwardDoc, setForwardDoc] = useState<DocumentData | null>(null);
  const [isVoiceOpen, setIsVoiceOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState('');

  const reloadDocs = useCallback(() => {
    setDocuments(getDocuments());
  }, []);

  useEffect(() => {
    reloadDocs();
  }, [reloadDocs]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 2600);
  };

  const handleLogin = (emp: Employee) => {
    saveUserSession(emp);
    setUser(emp);
    reloadDocs();
  };

  const handleLogout = () => {
    saveUserSession(null);
    setUser(null);
    setActiveTab('dashboard');
  };

  const openNewCompose = () => {
    setReplyToDoc(null);
    setForwardDoc(null);
    setIsComposeOpen(true);
  };

  const handleReply = (doc: DocumentData) => {
    setViewerDoc(null);
    setForwardDoc(null);
    setReplyToDoc(doc);
    setIsComposeOpen(true);
  };

  const handleForward = (doc: DocumentData) => {
    setViewerDoc(null);
    setReplyToDoc(null);
    setForwardDoc(doc);
    setIsComposeOpen(true);
  };

  const handleViewDoc = (doc: DocumentData, mode: 'view' | 'print' = 'view') => {
    setViewerInitialMode(mode);
    setViewerDoc(doc);
  };

  if (!user) {
    return <LoginScreen onLogin={handleLogin} />;
  }

  const navItems: { id: AppTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'dashboard', label: 'الرئيسية', icon: LayoutDashboard },
    { id: 'correspondence', label: 'التراسل', icon: Mail },
    { id: 'archive', label: 'الأرشيف', icon: Archive },
    { id: 'supervision', label: 'الرقابة', icon: BarChart3 },
    { id: 'settings', label: 'الإعدادات', icon: Settings },
  ];

  return (
    <div className="h-full flex flex-col bg-[#F8FAFC] overflow-hidden">
      {/* Top App Bar */}
      <header className="bg-white border-b border-slate-200/80 px-4 py-3 flex items-center justify-between shrink-0 safe-top z-20">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-xl bg-[#1B355A] p-1 flex items-center justify-center shrink-0">
            <img src="./logo.png" alt="تراسل" className="w-full h-full object-contain brightness-0 invert" />
          </div>
          <div className="min-w-0">
            <h1 className="text-sm font-bold text-[#1B355A] leading-tight truncate">
              {TAB_TITLES[activeTab]}
            </h1>
            <p className="text-[10px] text-slate-400 font-medium truncate">
              نظام تراسل • {user.department}
            </p>
          </div>
        </div>

        <button
          onClick={() => showToast('جميع المراسلات محدثة ومؤمنة')}
          className="relative p-2 rounded-xl bg-slate-50 text-slate-600 active:bg-slate-200"
          aria-label="الإشعارات"
        >
          <Bell className="w-5 h-5" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#B8963E]" />
        </button>
      </header>

      {/* Main Scrollable Screen Body */}
      <main className="flex-1 overflow-y-auto">
        {activeTab === 'dashboard' && (
          <DashboardScreen
            user={user}
            documents={documents}
            onViewDoc={(d) => handleViewDoc(d, 'view')}
            onReplyDoc={handleReply}
            onForwardDoc={handleForward}
            onOpenAllCorrespondence={() => setActiveTab('correspondence')}
          />
        )}
        {activeTab === 'correspondence' && (
          <CorrespondenceScreen
            documents={documents}
            onViewDoc={(d) => handleViewDoc(d, 'view')}
            onReplyDoc={handleReply}
            onForwardDoc={handleForward}
          />
        )}
        {activeTab === 'archive' && (
          <ArchiveScreen documents={documents} onViewDoc={(d) => handleViewDoc(d, 'view')} />
        )}
        {activeTab === 'supervision' && (
          <SupervisionScreen documents={documents} onForwardDoc={handleForward} />
        )}
        {activeTab === 'settings' && <SettingsScreen onLogout={handleLogout} />}
      </main>

      {/* Floating Action Buttons */}
      {(activeTab === 'dashboard' || activeTab === 'correspondence') && (
        <button
          onClick={openNewCompose}
          className="fixed bottom-20 left-4 z-30 bg-[#1B355A] active:bg-[#132642] text-white px-4 py-3 rounded-2xl shadow-lg shadow-[#1B355A]/30 flex items-center gap-2 font-bold text-xs"
        >
          <Plus className="w-4 h-4" />
          <span>خطاب جديد</span>
        </button>
      )}

      {/* Floating Voice Assistant Button */}
      <button
        onClick={() => setIsVoiceOpen(true)}
        className="fixed bottom-20 right-4 z-30 w-12 h-12 rounded-full bg-gradient-to-br from-[#D4AF5A] to-[#A66A24] text-white shadow-lg shadow-[#B8963E]/35 flex items-center justify-center ring-2 ring-white active:scale-95 transition-transform"
        aria-label="المساعد الصوتي المتكلم"
      >
        <Mic className="w-5 h-5" />
      </button>

      {/* Bottom Navigation Bar (Material 3 Pill Indicator) */}
      <nav className="bg-white border-t border-slate-200/90 px-2 pt-1.5 pb-1 flex items-center justify-around shrink-0 safe-bottom z-20">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className="flex flex-col items-center gap-0.5 py-1 px-2 min-w-[60px]"
            >
              <div
                className={`px-4 py-1 rounded-full transition-all ${
                  active ? 'bg-[#E8EDF5] text-[#1B355A]' : 'text-slate-400'
                }`}
              >
                <Icon className="w-5 h-5" />
              </div>
              <span
                className={`text-[10px] font-bold ${
                  active ? 'text-[#1B355A]' : 'text-slate-400'
                }`}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Toast */}
      {toastMsg && (
        <div className="fixed top-16 left-4 right-4 z-60 bg-[#1B355A] text-white text-xs font-bold px-4 py-3 rounded-2xl shadow-xl flex items-center gap-2 animate-fade-in-up">
          <CheckCircle2 className="w-4 h-4 text-[#D4AF5A] shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Modals & Sheets */}
      <DocumentViewerSheet
        document={viewerDoc}
        isOpen={viewerDoc !== null}
        initialMode={viewerInitialMode}
        onClose={() => setViewerDoc(null)}
        onReply={viewerDoc?.id === 'preview-temp' ? undefined : handleReply}
        onForward={viewerDoc?.id === 'preview-temp' ? undefined : handleForward}
      />

      <ComposeModal
        isOpen={isComposeOpen}
        user={user}
        documents={documents}
        replyToDoc={replyToDoc}
        forwardDoc={forwardDoc}
        onClose={() => setIsComposeOpen(false)}
        onSaved={() => {
          reloadDocs();
          showToast('تم اعتماد وحفظ الخطاب بنجاح');
        }}
        onPreview={(previewDoc) => handleViewDoc(previewDoc, 'print')}
      />

      <VoiceAssistantSheet isOpen={isVoiceOpen} onClose={() => setIsVoiceOpen(false)} />
    </div>
  );
};

export default App;
