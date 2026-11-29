import React, { useState } from 'react';
import { Download, X } from 'lucide-react';
import type { Language, ToolTab } from '../types/vcard';
import type { Translations } from '../i18n/translations';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { JitalKardEmblem } from './ZelligeMotif';

interface TopNavProps {
  activeTab: ToolTab;
  onTabChange: (tab: ToolTab) => void;
  language: Language;
  onLanguageChange: (lang: Language) => void;
  t: Translations;
}

const LANGUAGES: Array<{ code: Language; label: string }> = [
  { code: 'fr', label: 'FR' },
  { code: 'en', label: 'EN' },
  { code: 'ar', label: 'AR' },
];

export const TopNav: React.FC<TopNavProps> = ({
  activeTab,
  onTabChange,
  language,
  onLanguageChange,
  t,
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIosGuide, setShowIosGuide] = useState(false);
  const [iconError, setIconError] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-40 h-14 sm:h-16 border-b border-[#D4AF37]/20 bg-[#090D16]/85 backdrop-blur-xl">
        <div className="mx-auto flex h-full max-w-[1400px] items-center justify-between gap-3 sm:gap-8 px-4 sm:px-6">
          {/* Zone 1: Brand Wordmark */}
          <button
            type="button"
            onClick={() => onTabChange('vcard')}
            className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] rounded-lg py-1"
          >
            {iconError ? (
              <JitalKardEmblem className="w-9 h-9 shrink-0" />
            ) : (
              <img
                src="/icon-512.png"
                alt="JITAL-KARD"
                width={36}
                height={36}
                referrerPolicy="no-referrer"
                onError={() => setIconError(true)}
                className="w-9 h-9 rounded-lg object-cover shrink-0"
              />
            )}
            <span className="font-display text-base sm:text-lg font-bold tracking-tight text-white">
              {t.brandName}
            </span>
          </button>

          {/* Zone 2: Hub Tool Tabs (Desktop) */}
          <nav
            aria-label="Outils"
            className="hidden md:flex items-center gap-5 lg:gap-7"
          >
            <button
              type="button"
              onClick={() => onTabChange('vcard')}
              aria-current={activeTab === 'vcard' ? 'page' : undefined}
              className={`relative py-1.5 text-sm font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] rounded ${
                activeTab === 'vcard'
                  ? 'text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {t.nav.vcard}
              {activeTab === 'vcard' && (
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 -bottom-[17px] h-[2px] bg-gradient-to-r from-[#2563EB] via-[#D4AF37] to-[#2563EB]"
                />
              )}
            </button>

            <button
              type="button"
              onClick={() => onTabChange('how-it-works')}
              aria-current={activeTab === 'how-it-works' ? 'page' : undefined}
              className={`relative py-1.5 text-sm font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] rounded ${
                activeTab === 'how-it-works'
                  ? 'text-white'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              {t.nav.howItWorks}
              {activeTab === 'how-it-works' && (
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 -bottom-[17px] h-[2px] bg-gradient-to-r from-[#2563EB] via-[#D4AF37] to-[#2563EB]"
                />
              )}
            </button>

            <button
              type="button"
              onClick={() => onTabChange('pricing')}
              aria-current={activeTab === 'pricing' ? 'page' : undefined}
              className={`relative py-1.5 text-sm font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] rounded ${
                activeTab === 'pricing'
                  ? 'text-white'
                  : 'text-slate-300 hover:text-[#F5D77F]'
              }`}
            >
              {t.nav.pricing}
              {activeTab === 'pricing' && (
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 -bottom-[17px] h-[2px] bg-gradient-to-r from-[#2563EB] via-[#D4AF37] to-[#2563EB]"
                />
              )}
            </button>

            <button
              type="button"
              onClick={() => onTabChange('qrcode')}
              aria-current={activeTab === 'qrcode' ? 'page' : undefined}
              className={`relative flex items-center gap-2 py-1.5 text-sm font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] rounded ${
                activeTab === 'qrcode'
                  ? 'text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <span>{t.nav.qrcodePro}</span>
              <span className="text-[11px] font-medium text-[#D4AF37]/85">
                · {t.nav.comingSoon}
              </span>
              {activeTab === 'qrcode' && (
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 -bottom-[17px] h-[2px] bg-[#D4AF37]"
                />
              )}
            </button>

            <button
              type="button"
              onClick={() => onTabChange('signature')}
              aria-current={activeTab === 'signature' ? 'page' : undefined}
              className={`relative flex items-center gap-2 py-1.5 text-sm font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] rounded ${
                activeTab === 'signature'
                  ? 'text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <span>{t.nav.emailSignature}</span>
              <span className="text-[11px] font-medium text-[#D4AF37]/85">
                · {t.nav.comingSoon}
              </span>
              {activeTab === 'signature' && (
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 -bottom-[17px] h-[2px] bg-[#D4AF37]"
                />
              )}
            </button>
          </nav>

          {/* Zone 3: Language Switcher + PWA Install Action */}
          <div className="flex items-center gap-2.5 shrink-0">
            {!isInstalled && isInstallable && (
              <button
                type="button"
                onClick={install}
                className="inline-flex items-center gap-1.5 min-h-[36px] rounded-lg border border-[#D4AF37]/40 bg-[#D4AF37]/10 px-3 py-1.5 text-xs font-semibold text-[#F5D77F] hover:bg-[#D4AF37]/20 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{t.pwa.installApp}</span>
              </button>
            )}

            {!isInstalled && !isInstallable && isIOS && (
              <button
                type="button"
                onClick={() => setShowIosGuide(true)}
                className="inline-flex items-center gap-1.5 min-h-[36px] rounded-lg border border-[#D4AF37]/40 bg-[#D4AF37]/10 px-3 py-1.5 text-xs font-semibold text-[#F5D77F] hover:bg-[#D4AF37]/20 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
              >
                <Download className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{t.pwa.installIos}</span>
              </button>
            )}

            <div
              role="group"
              aria-label="Language"
              className="flex items-center rounded-lg border border-white/12 bg-white/[0.04] p-0.5"
            >
              {LANGUAGES.map((item) => {
                const active = language === item.code;
                return (
                  <button
                    key={item.code}
                    type="button"
                    onClick={() => onLanguageChange(item.code)}
                    aria-pressed={active}
                    className={`min-h-[32px] min-w-[34px] rounded-md px-2 text-xs font-semibold tracking-wide transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] ${
                      active
                        ? 'bg-[#2563EB] text-white'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Compact Tool Strip (non-sticky so sticky height stays <= 15%) */}
      <div className="md:hidden border-b border-white/10 bg-[#090D16]/75 px-3 py-1.5">
        <div className="grid grid-cols-3 gap-1.5">
          <button
            type="button"
            onClick={() => onTabChange('vcard')}
            className={`min-h-[36px] flex items-center justify-center rounded-lg px-2 py-1 text-[11px] font-semibold leading-tight transition-colors ${
              activeTab === 'vcard'
                ? 'bg-[#2563EB]/20 text-white border border-[#D4AF37]/40'
                : 'text-slate-300 bg-white/[0.03]'
            }`}
          >
            <span className="truncate max-w-full">{t.nav.vcard}</span>
          </button>
          <button
            type="button"
            onClick={() => onTabChange('how-it-works')}
            className={`min-h-[36px] flex items-center justify-center rounded-lg px-2 py-1 text-[11px] font-semibold leading-tight transition-colors ${
              activeTab === 'how-it-works'
                ? 'bg-[#2563EB]/20 text-white border border-[#D4AF37]/40'
                : 'text-slate-300 bg-white/[0.03]'
            }`}
          >
            <span className="truncate max-w-full">{t.nav.howItWorks}</span>
          </button>
          <button
            type="button"
            onClick={() => onTabChange('pricing')}
            className={`min-h-[36px] flex items-center justify-center rounded-lg px-2 py-1 text-[11px] font-semibold leading-tight transition-colors ${
              activeTab === 'pricing'
                ? 'bg-[#D4AF37]/20 text-[#F5D77F] border border-[#D4AF37]/50'
                : 'text-slate-300 bg-white/[0.03]'
            }`}
          >
            <span className="truncate max-w-full">{t.nav.pricing}</span>
          </button>
        </div>
        <div className="mt-1.5 grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={() => onTabChange('qrcode')}
            className={`min-h-[32px] flex items-center justify-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium leading-tight transition-colors ${
              activeTab === 'qrcode'
                ? 'bg-[#2563EB]/20 text-white border border-[#D4AF37]/40'
                : 'text-slate-400'
            }`}
          >
            <span className="truncate">{t.nav.qrcodePro}</span>
            <span className="text-[10px] text-[#D4AF37]/85 shrink-0">· {t.nav.comingSoon}</span>
          </button>
          <button
            type="button"
            onClick={() => onTabChange('signature')}
            className={`min-h-[32px] flex items-center justify-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium leading-tight transition-colors ${
              activeTab === 'signature'
                ? 'bg-[#2563EB]/20 text-white border border-[#D4AF37]/40'
                : 'text-slate-400'
            }`}
          >
            <span className="truncate">{t.nav.emailSignature}</span>
            <span className="text-[10px] text-[#D4AF37]/85 shrink-0">· {t.nav.comingSoon}</span>
          </button>
        </div>
      </div>

      {/* iOS Install Guide Modal */}
      {showIosGuide && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="ios-install-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
        >
          <div className="w-full max-w-sm rounded-2xl border border-[#D4AF37]/30 bg-[#0D1323] p-6 shadow-2xl">
            <div className="flex items-center justify-between gap-4">
              <h2 id="ios-install-title" className="font-display text-base font-bold text-white">
                {t.pwa.iosModalTitle}
              </h2>
              <button
                type="button"
                onClick={() => setShowIosGuide(false)}
                aria-label={t.pwa.close}
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-slate-400 hover:bg-white/10 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <ol className="mt-4 space-y-2.5 text-sm text-slate-300 list-decimal list-inside">
              <li>{t.pwa.iosStep1}</li>
              <li>{t.pwa.iosStep2}</li>
            </ol>
            <button
              type="button"
              onClick={() => setShowIosGuide(false)}
              className="mt-5 w-full min-h-[44px] rounded-xl bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1D4ED8] transition-colors"
            >
              {t.pwa.close}
            </button>
          </div>
        </div>
      )}
    </>
  );
};
