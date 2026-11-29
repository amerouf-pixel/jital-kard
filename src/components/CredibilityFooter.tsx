import React from 'react';
import { Lock } from 'lucide-react';
import type { Translations } from '../i18n/translations';

interface CredibilityFooterProps {
  t: Translations;
  onOpenAdmin: () => void;
  isAdminActive?: boolean;
}

export const CredibilityFooter: React.FC<CredibilityFooterProps> = ({
  t,
  onOpenAdmin,
  isAdminActive = false,
}) => {
  const techItems: Array<{ key: string; label: string; icon: React.ReactNode }> = [
    {
      key: 'nfc',
      label: t.footer.nfc,
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className="w-4 h-4">
          <path strokeLinecap="round" d="M6 8.5a7 7 0 0 1 0 7M9.5 6a10.5 10.5 0 0 1 0 12M13 3.5a14 14 0 0 1 0 17" />
          <rect x="17" y="7" width="4" height="10" rx="1" />
        </svg>
      ),
    },
    {
      key: 'ios',
      label: t.footer.ios,
      icon: (
        <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
          <path d="M16.37 12.68c-.02-2.06 1.68-3.05 1.76-3.1-.96-1.4-2.45-1.59-2.98-1.61-1.27-.13-2.48.75-3.12.75-.64 0-1.63-.73-2.69-.71-1.38.02-2.66.8-3.37 2.04-1.44 2.5-.37 6.2 1.03 8.23.69.99 1.5 2.11 2.58 2.07 1.04-.04 1.43-.67 2.68-.67 1.25 0 1.61.67 2.7.65 1.12-.02 1.82-1.01 2.5-2.01.79-1.15 1.11-2.26 1.13-2.32-.03-.01-2.19-.84-2.22-3.32ZM14.32 6.53c.57-.69.95-1.65.85-2.61-.82.03-1.82.55-2.41 1.24-.53.61-.99 1.59-.87 2.53.92.07 1.86-.47 2.43-1.16Z" />
        </svg>
      ),
    },
    {
      key: 'android',
      label: t.footer.android,
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className="w-4 h-4">
          <path strokeLinecap="round" d="M7.5 8.5 5.5 5.5M16.5 8.5l2-3" />
          <path d="M5 13a7 7 0 0 1 14 0v5a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-5Z" />
          <circle cx="9.5" cy="11.5" r="0.8" fill="currentColor" />
          <circle cx="14.5" cy="11.5" r="0.8" fill="currentColor" />
        </svg>
      ),
    },
    {
      key: 'whatsapp',
      label: t.footer.whatsapp,
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className="w-4 h-4">
          <path d="M20 11.5a8.5 8.5 0 0 1-12.5 7.5L4 20l1.1-3.3A8.5 8.5 0 1 1 20 11.5Z" />
          <path strokeLinecap="round" d="M9.5 9.2c.3-.5.7-.5 1 0l.7 1.3c.2.3.1.7-.2.9l-.4.4c.5 1 1.3 1.8 2.3 2.3l.4-.4c.2-.3.6-.4.9-.2l1.3.7c.5.3.5.7 0 1-.6.6-1.5.8-2.4.5-2.3-.8-4.2-2.7-5-5-.3-.9-.1-1.8.4-2.5Z" />
        </svg>
      ),
    },
    {
      key: 'gemini',
      label: t.footer.gemini,
      icon: (
        <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
          <path d="M12 2c.6 5.2 4.8 9.4 10 10-5.2.6-9.4 4.8-10 10-.6-5.2-4.8-9.4-10-10 5.2-.6 9.4-4.8 10-10Z" />
        </svg>
      ),
    },
    {
      key: 'qr',
      label: t.footer.qr,
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className="w-4 h-4">
          <rect x="3.5" y="3.5" width="6.5" height="6.5" rx="1" />
          <rect x="14" y="3.5" width="6.5" height="6.5" rx="1" />
          <rect x="3.5" y="14" width="6.5" height="6.5" rx="1" />
          <path strokeLinecap="round" d="M14 14h2.5v2.5M18 14h2.5M14 19.5h2.5M18.5 18v2.5" />
        </svg>
      ),
    },
    {
      key: 'ssl',
      label: t.footer.ssl,
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className="w-4 h-4">
          <path d="M12 3 5 6v6c0 4.5 3 7.8 7 9 4-1.2 7-4.5 7-9V6l-7-3Z" />
          <path strokeLinecap="round" strokeLinejoin="round" d="m9.5 12.2 1.7 1.7 3.5-3.6" />
        </svg>
      ),
    },
  ];

  // 4 original royalty-free minimalist Moroccan-inspired vector emblems
  const moroccoEcosystem: Array<{ key: string; label: string; icon: React.ReactNode }> = [
    {
      key: 'atlas-hub',
      label: 'ATLAS HUB',
      icon: (
        /* Moroccan pointed horseshoe arch (Bab) */
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" className="w-4 h-4">
          <path strokeLinecap="round" strokeLinejoin="round" d="M4 20h16M6 20V11c0-3.2 2.4-6.2 6-7.5 3.6 1.3 6 4.3 6 7.5v9" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M9.5 20v-6.2c0-1.9 1.1-3.3 2.5-4.1 1.4.8 2.5 2.2 2.5 4.1V20" />
        </svg>
      ),
    },
    {
      key: 'casa-digital',
      label: 'CASA DIGITAL',
      icon: (
        /* Geometric 8-pointed Zellige star */
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" className="w-4 h-4">
          <rect x="6.5" y="6.5" width="11" height="11" rx="0.8" />
          <rect x="6.5" y="6.5" width="11" height="11" rx="0.8" transform="rotate(45 12 12)" />
          <circle cx="12" cy="12" r="1.8" fill="currentColor" />
        </svg>
      ),
    },
    {
      key: 'maroc-nfc',
      label: 'MAROC NFC',
      icon: (
        /* Stylized contactless NFC chip */
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" className="w-4 h-4">
          <rect x="4" y="6" width="16" height="12" rx="2.2" />
          <path strokeLinecap="round" d="M9 10a3 3 0 0 1 0 4M12 8.5a5.2 5.2 0 0 1 0 7M15 10.2a2.8 2.8 0 0 1 0 3.6" />
        </svg>
      ),
    },
    {
      key: '10jital-studio',
      label: '10JITAL STUDIO',
      icon: (
        /* Minimalist geometric heritage shield */
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" className="w-4 h-4">
          <path strokeLinejoin="round" d="M12 3 5 6.2V12c0 4.6 3.1 7.7 7 9 3.9-1.3 7-4.4 7-9V6.2L12 3Z" />
          <path strokeLinejoin="round" d="M12 7.5 15.2 11.8 12 16 8.8 11.8 12 7.5Z" />
        </svg>
      ),
    },
  ];

  return (
    <footer className="mt-3 border-t border-white/10 bg-[#090D16]/82 backdrop-blur-md">
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 py-3 space-y-2.5">
        {/* Line 1: Compatibility & Technologies */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-2.5">
          <span className="text-[11px] font-medium tracking-wide text-slate-400 whitespace-nowrap shrink-0">
            {t.footer.line1Label}
          </span>
          <ul className="flex flex-wrap items-center gap-x-5 gap-y-2">
            {techItems.map((item) => (
              <li
                key={item.key}
                className="group flex items-center gap-1.5 text-xs font-medium text-slate-300/80 hover:text-[#D4AF37] transition-colors whitespace-nowrap"
              >
                <span
                  className="text-slate-300/75 group-hover:text-[#D4AF37] transition-colors"
                  aria-hidden="true"
                >
                  {item.icon}
                </span>
                <span>{item.label}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Hairline separator */}
        <div aria-hidden="true" className="h-px w-full bg-white/[0.06]" />

        {/* Line 2: Moroccan Ecosystem & Inspiration + Made in Morocco Badge */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-2.5">
          <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-5">
            <span className="text-[11px] font-medium tracking-wide text-slate-400 whitespace-nowrap shrink-0">
              {t.footer.line2Label}
            </span>
            <ul className="flex flex-wrap items-center gap-x-5 gap-y-2">
              {moroccoEcosystem.map((item) => (
                <li
                  key={item.key}
                  className="group flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-slate-300/80 hover:text-[#D4AF37] transition-colors whitespace-nowrap"
                >
                  <span
                    className="text-slate-300/75 group-hover:text-[#D4AF37] transition-colors"
                    aria-hidden="true"
                  >
                    {item.icon}
                  </span>
                  <span>{item.label}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex items-center gap-3 self-start lg:self-auto shrink-0">
            <span className="text-[11px] font-medium text-slate-500 whitespace-nowrap">
              {t.brandName}
            </span>
            <span aria-hidden="true" className="text-slate-700">
              ·
            </span>
            <span
              data-testid="made-in-morocco-badge"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D4AF37] whitespace-nowrap"
            >
              {t.footer.madeInMorocco}
            </span>
            <button
              type="button"
              onClick={onOpenAdmin}
              aria-label="Admin JITAL-KARD"
              title="Admin JITAL-KARD"
              className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] ${
                isAdminActive
                  ? 'border-[#D4AF37]/50 bg-[#D4AF37]/15 text-[#F5D77F]'
                  : 'border-transparent text-slate-500 hover:border-white/10 hover:bg-white/[0.05] hover:text-[#D4AF37]'
              }`}
            >
              <Lock className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
