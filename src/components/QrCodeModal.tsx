import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Download, X } from 'lucide-react';
import type { VCardData } from '../types/vcard';
import type { Translations } from '../i18n/translations';
import { buildVCard40, slugifyFilename } from '../utils/vcard';
import { triggerFileDownload } from '../utils/imageExport';

interface QrCodeModalProps {
  isOpen: boolean;
  onClose: () => void;
  data: VCardData;
  shareUrl: string;
  t: Translations;
}

export const QrCodeModal: React.FC<QrCodeModalProps> = ({
  isOpen,
  onClose,
  data,
  shareUrl,
  t,
}) => {
  const [mode, setMode] = useState<'vcard' | 'link'>('vcard');
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [qrError, setQrError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    const payload =
      mode === 'vcard'
        ? buildVCard40(data, { includePhoto: false })
        : shareUrl;

    QRCode.toDataURL(payload, {
      width: 560,
      margin: 2,
      errorCorrectionLevel: 'M',
      color: {
        dark: '#090D16',
        light: '#FFFFFF',
      },
    })
      .then((url) => {
        if (active) {
          setQrDataUrl(url);
          setQrError(null);
        }
      })
      .catch(() => {
        if (active) {
          setQrError('Impossible de générer le QR Code.');
        }
      });

    return () => {
      active = false;
    };
  }, [isOpen, mode, data, shareUrl]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleDownloadQr = () => {
    if (!qrDataUrl) return;
    const slug = slugifyFilename(data.firstName, data.lastName);
    triggerFileDownload(qrDataUrl, `qr-${mode}-${slug}.png`);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="qr-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-md rounded-2xl border border-[#D4AF37]/30 bg-[#0D1424] p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="qr-modal-title" className="font-display text-lg font-bold text-white">
              {t.qrModal.title}
            </h2>
            <p className="mt-1 text-xs text-slate-400">{t.qrModal.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.qrModal.close}
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-slate-400 hover:bg-white/10 hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Mode Tabs */}
        <div
          role="tablist"
          className="mt-4 grid grid-cols-2 rounded-xl border border-white/12 bg-[#090D16]/70 p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'vcard'}
            onClick={() => setMode('vcard')}
            className={`min-h-[36px] rounded-lg px-3 text-xs font-semibold transition-colors ${
              mode === 'vcard'
                ? 'bg-[#2563EB] text-white'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            {t.qrModal.tabVcard}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'link'}
            onClick={() => setMode('link')}
            className={`min-h-[36px] rounded-lg px-3 text-xs font-semibold transition-colors ${
              mode === 'link'
                ? 'bg-[#2563EB] text-white'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            {t.qrModal.tabLink}
          </button>
        </div>

        {/* QR Display */}
        <div className="mt-5 flex justify-center">
          <div className="rounded-2xl bg-white p-3.5 shadow-lg">
            {qrError ? (
              <div className="w-56 h-56 flex items-center justify-center text-xs text-rose-600 text-center px-4">
                {qrError}
              </div>
            ) : qrDataUrl ? (
              <img
                src={qrDataUrl}
                alt={t.qrModal.title}
                referrerPolicy="no-referrer"
                className="w-56 h-56 block"
              />
            ) : (
              <div className="w-56 h-56 bg-slate-100 animate-pulse rounded-lg" />
            )}
          </div>
        </div>

        <div className="mt-5 flex items-center gap-3">
          <button
            type="button"
            onClick={handleDownloadQr}
            disabled={!qrDataUrl}
            className="flex-1 inline-flex items-center justify-center gap-2 min-h-[44px] rounded-xl bg-[#D4AF37] px-4 py-2.5 text-sm font-semibold text-[#090D16] hover:bg-[#E2C256] disabled:opacity-50 transition-colors"
          >
            <Download className="w-4 h-4" />
            <span>{t.qrModal.downloadQr}</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] rounded-xl border border-white/15 px-4 py-2.5 text-sm font-medium text-slate-300 hover:bg-white/10 hover:text-white transition-colors"
          >
            {t.qrModal.close}
          </button>
        </div>
      </div>
    </div>
  );
};
