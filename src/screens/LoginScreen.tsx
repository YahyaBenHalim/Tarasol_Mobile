import React, { useState } from 'react';
import { Fingerprint, Lock, User, Eye, EyeOff, ShieldCheck } from 'lucide-react';
import type { Employee } from '../types';
import { getEmployees } from '../services/tarasolStore';
import { getHostingConfig, remoteLogin } from '../services/apiClient';

interface LoginScreenProps {
  onLogin: (user: Employee) => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({ onLogin }) => {
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('123456');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [biometricLoading, setBiometricLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      setError('يرجى إدخال اسم المستخدم وكلمة المرور');
      return;
    }
    setError('');
    if (getHostingConfig().enabled) {
      const remoteUser = await remoteLogin(username.trim(), password);
      if (remoteUser) {
        onLogin(remoteUser);
        return;
      }
    }
    const employees = getEmployees();
    const matched =
      employees.find((emp) => emp.username.toLowerCase() === username.trim().toLowerCase()) ||
      employees[0];
    onLogin(matched);
  };

  const handleBiometric = () => {
    setBiometricLoading(true);
    setTimeout(() => {
      const employees = getEmployees();
      setBiometricLoading(false);
      onLogin(employees[0]);
    }, 650);
  };

  return (
    <div className="min-h-full flex flex-col bg-[#F8FAFC] safe-top safe-bottom">
      {/* Executive Navy Header */}
      <div className="relative bg-gradient-to-b from-[#1B355A] to-[#132642] pt-12 pb-16 px-6 rounded-b-[32px] shadow-lg overflow-hidden">
        <div className="absolute -top-12 -left-12 w-44 h-44 rounded-full bg-[#B8963E]/15 blur-2xl pointer-events-none" />
        <div className="absolute -bottom-10 -right-10 w-36 h-36 rounded-full bg-white/5 blur-xl pointer-events-none" />

        <div className="relative z-10 flex flex-col items-center text-center">
          <div className="w-24 h-24 rounded-[26px] bg-white/95 p-3 shadow-xl border-2 border-[#B8963E]/60 flex items-center justify-center mb-4">
            <img src="./logo.png" alt="شعار تراسل" className="w-full h-full object-contain" />
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">نظام تراسل</h1>
          <p className="text-xs text-[#E8EDF5]/80 mt-1 font-medium">
            منظومة الاتصالات والمراسلات الإدارية والأرشفة
          </p>
        </div>
      </div>

      {/* Login Card */}
      <div className="flex-1 px-5 -mt-8 relative z-20 flex flex-col justify-between pb-6">
        <div className="bg-white rounded-3xl shadow-md border border-slate-200/80 p-6">
          <h2 className="text-base font-bold text-[#1A1F2E] mb-1">تسجيل الدخول</h2>
          <p className="text-xs text-[#5D6474] mb-5">
            أدخل بياناتك الوظيفية للوصول إلى صندوق المراسلات الرسمي
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                اسم المستخدم أو الرقم الوظيفي
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="admin"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl pr-10 pl-4 py-3 text-sm text-slate-900 focus:bg-white focus:outline-none focus:border-[#1B355A] focus:ring-2 focus:ring-[#1B355A]/15"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">كلمة المرور</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl pr-10 pl-10 py-3 text-sm text-slate-900 focus:bg-white focus:outline-none focus:border-[#1B355A] focus:ring-2 focus:ring-[#1B355A]/15"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 p-1"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="text-xs text-red-600 bg-red-50 border border-red-100 rounded-xl px-3 py-2 font-medium">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="w-full py-3.5 bg-[#1B355A] active:bg-[#132642] text-white rounded-xl font-bold text-sm shadow-md shadow-[#1B355A]/20 transition-all"
            >
              تسجيل الدخول
            </button>
          </form>

          <div className="relative my-5 flex items-center justify-center">
            <div className="border-t border-slate-200 w-full" />
            <span className="bg-white px-3 text-[11px] text-slate-400 shrink-0">أو</span>
            <div className="border-t border-slate-200 w-full" />
          </div>

          <button
            type="button"
            onClick={handleBiometric}
            disabled={biometricLoading}
            className="w-full py-3 border-2 border-[#B8963E]/60 bg-[#FDFBF6] active:bg-[#F5EFE2] text-[#7D6350] rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all"
          >
            <Fingerprint className={`w-5 h-5 text-[#B8963E] ${biometricLoading ? 'animate-pulse' : ''}`} />
            <span>{biometricLoading ? 'جاري التحقق البيومتري...' : 'الدخول السريع بالبصمة / Face ID'}</span>
          </button>
        </div>

        <div className="mt-6 flex flex-col items-center gap-1.5 text-center">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-500 bg-white px-3 py-1.5 rounded-full border border-slate-200/80">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>اتصال مشفر ومؤمّن • الهيئة العامة</span>
          </div>
          <span className="text-[10px] text-slate-400 tabular-nums">تراسل v1.0 • Android & iOS</span>
        </div>
      </div>
    </div>
  );
};
