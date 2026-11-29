import React, { useEffect, useState } from 'react';
import {
  Check,
  Contact,
  Copy,
  Download,
  HelpCircle,
  Loader2,
  QrCode,
  Radio,
  X,
} from 'lucide-react';
import type { Translations } from '../i18n/translations';

interface NDEFReaderLike {
  write: (message: {
    records: Array<{ recordType: string; data: string }>;
  }) => Promise<void>;
}

declare global {
  interface Window {
    NDEFReader?: new () => NDEFReaderLike;
  }
}

interface ExportActionBarProps {
  t: Translations;
  shareUrl: string;
  isExportingPng: boolean;
  onDownloadPng: () => void;
  onDownloadVcf: () => void;
  onOpenQr: () => void;
}

export const ExportActionBar: React.FC<ExportActionBarProps> = ({
  t,
  shareUrl,
  isExportingPng,
  onDownloadPng,
  onDownloadVcf,
  onOpenQr,
}) => {
  const [hasWebNfc, setHasWebNfc] = useState(false);
  const [nfcState, setNfcState] = useState<'idle' | 'writing' | 'success' | 'error'>('idle');
  const [nfcStatusMessage, setNfcStatusMessage] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const [showNfcGuide, setShowNfcGuide] = useState(false);

  useEffect(() => {
    setHasWebNfc(typeof window !== 'undefined' && 'NDEFReader' in window);
  }, []);

  const handleEncodeNfc = async () => {
    if (!window.NDEFReader) return;
    setNfcState('writing');
    setNfcStatusMessage(t.exports.nfcReadyPrompt);
    try {
      const ndef = new window.NDEFReader();
      await ndef.write({
        records: [{ recordType: 'url', data: shareUrl }],
      });
      setNfcState('success');
      setNfcStatusMessage(t.exports.nfcSuccess);
    } catch {
      setNfcState('error');
      setNfcStatusMessage(t.exports.nfcError);
    }
  };

  const handleCopyNfcLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2600);
    } catch {
      // Fallback copy via temporary input for restrictive iframe contexts
      const el = document.createElement('textarea');
      el.value = shareUrl;
      el.setAttribute('readonly', '');
      el.style.position = 'absolute';
      el.style.left = '-9999px';
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2600);
    }
  };

  return (
    <section
      aria-label="Exports & NFC"
      className="rounded-2xl border border-white/12 bg-[#0D1424]/72 backdrop-blur-xl p-4"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {/* 1. Download PNG */}
        <button
          type="button"
          onClick={onDownloadPng}
          disabled={isExportingPng}
          className="inline-flex items-center justify-center gap-2 min-h-[44px] rounded-xl border border-white/15 bg-white/[0.06] px-4 py-2.5 text-xs sm:text-sm font-semibold text-white hover:bg-white/[0.12] hover:border-white/25 disabled:opacity-60 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
        >
          {isExportingPng ? (
            <Loader2 className="w-4 h-4 animate-spin shrink-0" />
          ) : (
            <Download className="w-4 h-4 shrink-0 text-[#D4AF37]" />
          )}
          <span className="truncate">
            {isExportingPng ? t.exports.downloadingPng : t.exports.downloadPng}
          </span>
        </button>

        {/* 2. Save Contact (.vcf 4.0) */}
        <button
          type="button"
          onClick={onDownloadVcf}
          className="inline-flex items-center justify-center gap-2 min-h-[44px] rounded-xl border border-white/15 bg-white/[0.06] px-4 py-2.5 text-xs sm:text-sm font-semibold text-white hover:bg-white/[0.12] hover:border-white/25 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
        >
          <Contact className="w-4 h-4 shrink-0 text-[#60A5FA]" />
          <span className="truncate">{t.exports.saveVcf}</span>
        </button>

        {/* 3. Dynamic QR Code */}
        <button
          type="button"
          onClick={onOpenQr}
          className="inline-flex items-center justify-center gap-2 min-h-[44px] rounded-xl border border-white/15 bg-white/[0.06] px-4 py-2.5 text-xs sm:text-sm font-semibold text-white hover:bg-white/[0.12] hover:border-white/25 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
        >
          <QrCode className="w-4 h-4 shrink-0 text-[#D4AF37]" />
          <span className="truncate">{t.exports.qrCode}</span>
        </button>

        {/* 4. Web NFC or Copy NFC Link + NFC Tools Tooltip */}
        <div className="relative flex items-center gap-1.5">
          {hasWebNfc ? (
            <button
              type="button"
              onClick={handleEncodeNfc}
              disabled={nfcState === 'writing'}
              className="flex-1 inline-flex items-center justify-center gap-2 min-h-[44px] rounded-xl border border-[#2563EB]/60 bg-[#2563EB]/20 px-4 py-2.5 text-xs sm:text-sm font-semibold text-blue-100 hover:bg-[#2563EB]/30 disabled:opacity-60 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
            >
              {nfcState === 'writing' ? (
                <Loader2 className="w-4 h-4 animate-spin shrink-0" />
              ) : (
                <Radio className="w-4 h-4 shrink-0 text-[#60A5FA]" />
              )}
              <span className="truncate">
                {nfcState === 'writing' ? t.exports.encodingNfc : t.exports.encodeNfc}
              </span>
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={handleCopyNfcLink}
                className="flex-1 inline-flex items-center justify-center gap-2 min-h-[44px] rounded-xl border border-[#2563EB]/55 bg-[#2563EB]/18 px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-blue-100 hover:bg-[#2563EB]/28 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
              >
                {copiedLink ? (
                  <Check className="w-4 h-4 shrink-0 text-emerald-400" />
                ) : (
                  <Copy className="w-4 h-4 shrink-0 text-[#60A5FA]" />
                )}
                <span className="truncate">
                  {copiedLink ? t.exports.copiedNfcLink : t.exports.copyNfcLink}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setShowNfcGuide((prev) => !prev)}
                aria-expanded={showNfcGuide}
                aria-label={t.exports.nfcHelpTrigger}
                title={t.exports.nfcHelpTrigger}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-white/12 bg-white/[0.05] text-slate-300 hover:text-[#D4AF37] hover:border-[#D4AF37]/40 transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
              >
                <HelpCircle className="w-4 h-4" />
              </button>
            </>
          )}
        </div>
      </div>

      {/* Web NFC live status message */}
      {nfcStatusMessage && (
        <div
          role={nfcState === 'error' ? 'alert' : 'status'}
          className={`mt-3 rounded-xl border px-3.5 py-2.5 text-xs ${
            nfcState === 'success'
              ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-200'
              : nfcState === 'error'
              ? 'border-rose-500/35 bg-rose-500/10 text-rose-200'
              : 'border-blue-500/35 bg-blue-500/10 text-blue-200'
          }`}
        >
          {nfcStatusMessage}
        </div>
      )}

      {/* NFC Tools Info Tooltip / Guide Panel */}
      {showNfcGuide && (
        <div
          role="region"
          aria-label={t.exports.nfcHelpTitle}
          className="mt-3 rounded-xl border border-[#D4AF37]/30 bg-[#090D16]/90 p-4 text-xs text-slate-300"
        >
          <div className="flex items-start justify-between gap-3">
            <p className="font-semibold text-[#F5D77F]">{t.exports.nfcHelpTitle}</p>
            <button
              type="button"
              onClick={() => setShowNfcGuide(false)}
              aria-label={t.qrModal.close}
              className="text-slate-400 hover:text-white p-0.5 rounded"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <p className="mt-1.5 text-slate-400">{t.exports.nfcHelpBody}</p>
          <ol className="mt-2 space-y-1 list-decimal list-inside text-slate-200">
            <li>{t.exports.nfcStep1}</li>
            <li>{t.exports.nfcStep2}</li>
            <li>{t.exports.nfcStep3}</li>
          </ol>
        </div>
      )}
    </section>
  );
};
