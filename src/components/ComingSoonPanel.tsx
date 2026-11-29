import React from 'react';
import { ArrowLeft, Mail, QrCode } from 'lucide-react';
import type { ToolTab } from '../types/vcard';
import type { Translations } from '../i18n/translations';
import { ZelligeStarWatermark } from './ZelligeMotif';

interface ComingSoonPanelProps {
  tool: Exclude<ToolTab, 'vcard'>;
  t: Translations;
  onBack: () => void;
}

export const ComingSoonPanel: React.FC<ComingSoonPanelProps> = ({ tool, t, onBack }) => {
  const isQr = tool === 'qrcode';
  return (
    <section className="relative overflow-hidden mx-auto max-w-2xl my-10 rounded-2xl border border-[#D4AF37]/25 bg-[#0D1424]/75 backdrop-blur-xl p-8 sm:p-10 text-center">
      <ZelligeStarWatermark className="absolute -top-12 -start-12 w-48 h-48 text-[#D4AF37]" />
      <ZelligeStarWatermark className="absolute -bottom-12 -end-12 w-48 h-48 text-[#D4AF37]" />

      <div className="relative z-10 flex flex-col items-center">
        <div className="w-14 h-14 rounded-2xl border border-[#D4AF37]/35 bg-[#D4AF37]/10 flex items-center justify-center text-[#D4AF37]">
          {isQr ? <QrCode className="w-7 h-7" /> : <Mail className="w-7 h-7" />}
        </div>

        <h1 className="mt-5 font-display text-xl sm:text-2xl font-bold text-white">
          {isQr ? t.comingSoonPanel.qrTitle : t.comingSoonPanel.sigTitle}
        </h1>
        <p className="mt-2.5 max-w-md text-sm text-slate-300 leading-relaxed">
          {isQr ? t.comingSoonPanel.qrDescription : t.comingSoonPanel.sigDescription}
        </p>

        <button
          type="button"
          onClick={onBack}
          className="mt-6 inline-flex items-center gap-2 min-h-[44px] rounded-xl bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1D4ED8] transition-colors"
        >
          <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
          <span>{t.comingSoonPanel.backToVcard}</span>
        </button>
      </div>
    </section>
  );
};
