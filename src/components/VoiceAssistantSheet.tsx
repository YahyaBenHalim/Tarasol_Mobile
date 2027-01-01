import React, { useState } from 'react';
import { Mic, Square, X, Sparkles, MessageSquare } from 'lucide-react';
import { MANUAL_FAQ } from '../services/tarasolStore';

interface VoiceAssistantSheetProps {
  isOpen: boolean;
  onClose: () => void;
}

export const VoiceAssistantSheet: React.FC<VoiceAssistantSheetProps> = ({ isOpen, onClose }) => {
  const [isListening, setIsListening] = useState(false);
  const [selectedFaq, setSelectedFaq] = useState<number | null>(null);

  if (!isOpen) return null;

  const toggleListening = () => {
    setIsListening((prev) => !prev);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/60 backdrop-blur-xs">
      <div className="w-full max-w-lg bg-gradient-to-b from-[#1B355A] to-[#12243E] text-white rounded-t-[28px] p-5 pb-7 shadow-2xl safe-bottom animate-slide-up border-t border-[#B8963E]/40">
        {/* Drag Handle */}
        <div className="w-10 h-1 bg-white/25 rounded-full mx-auto mb-4" />

        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#B8963E]/20 border border-[#B8963E]/50 flex items-center justify-center text-[#D4AF5A]">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold">المساعد الصوتي — المتكلم</h3>
              <p className="text-[11px] text-white/65">دليل الإجراءات الموحد للتراسل والأرشفة</p>
            </div>
          </div>
          <button
            onClick={() => {
              setIsListening(false);
              onClose();
            }}
            className="p-2 rounded-full bg-white/10 active:bg-white/20"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Waveform + Mic */}
        <div className="flex flex-col items-center py-4">
          <div className="relative flex items-center justify-center mb-4">
            {isListening && (
              <span className="absolute w-24 h-24 rounded-full bg-[#B8963E]/25 animate-ping" />
            )}
            <button
              onClick={toggleListening}
              className={`relative z-10 w-18 h-18 rounded-full flex items-center justify-center shadow-xl transition-all ${
                isListening
                  ? 'bg-red-500 ring-4 ring-red-400/30'
                  : 'bg-gradient-to-br from-[#D4AF5A] to-[#A66A24] ring-4 ring-[#B8963E]/25'
              }`}
            >
              {isListening ? <Square className="w-7 h-7 fill-white" /> : <Mic className="w-7 h-7" />}
            </button>
          </div>

          {isListening ? (
            <div className="flex items-center gap-1.5 h-6 mb-1">
              {[0, 120, 240, 80, 180].map((delay, i) => (
                <span
                  key={i}
                  className="w-1 h-5 bg-[#D4AF5A] rounded-full voice-bar"
                  style={{ animationDelay: `${delay}ms` }}
                />
              ))}
            </div>
          ) : null}

          <p className="text-xs font-medium text-white/85">
            {isListening ? 'متصل — استمع لاستفسارك الآن...' : 'اضغط على الميكروفون أو اختر سؤالاً شائعاً'}
          </p>
        </div>

        {/* Quick Procedure Guide Questions */}
        <div className="mt-3 space-y-2 max-h-56 overflow-y-auto">
          <div className="text-[11px] font-bold text-[#D4AF5A] flex items-center gap-1.5 mb-1">
            <MessageSquare className="w-3.5 h-3.5" />
            <span>استفسارات سريعة من دليل الإجراءات:</span>
          </div>
          {MANUAL_FAQ.map((item, idx) => (
            <div
              key={idx}
              onClick={() => setSelectedFaq(selectedFaq === idx ? null : idx)}
              className="bg-white/10 active:bg-white/15 border border-white/10 rounded-2xl p-3 cursor-pointer transition-all"
            >
              <div className="text-xs font-bold text-white">{item.q}</div>
              {selectedFaq === idx && (
                <p className="text-[11px] text-white/80 leading-relaxed mt-2 pt-2 border-t border-white/10">
                  {item.a}
                </p>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
