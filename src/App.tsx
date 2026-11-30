import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ImagePlus, LocateFixed, MapPin, Save, Trash2, WifiOff } from 'lucide-react';
import {
  DEFAULT_VCARD_DATA,
  type Language,
  type ToolTab,
  type VCardData,
} from './types/vcard';
import { TRANSLATIONS } from './i18n/translations';
import {
  buildVCard40,
  decodeShareableVCardParam,
  encodeShareableVCardUrl,
  slugifyFilename,
} from './utils/vcard';
import { renderInteractiveCardToPng, triggerFileDownload } from './utils/imageExport';
import { useOnlineStatus } from './hooks/usePWAInstall';
import { TopNav } from './components/TopNav';
import { VCardForm } from './components/VCardForm';
import { VCardPreview } from './components/VCardPreview';
import { ExportActionBar } from './components/ExportActionBar';
import { QrCodeModal } from './components/QrCodeModal';
import { CredibilityFooter } from './components/CredibilityFooter';
import { ComingSoonPanel } from './components/ComingSoonPanel';
import { PricingSection } from './components/PricingSection';
import { AdminDashboard } from './components/AdminDashboard';
import { HowItWorksSection } from './components/HowItWorksSection';
import { SideVideo } from './components/SideVideo';

const SAVED_LOCATION_KEY = 'jital_kard_saved_location';

export default function App() {
  const [language, setLanguage] = useState<Language>('fr');
  const [activeTab, setActiveTab] = useState<ToolTab>('vcard');
  const [isAdminView, setIsAdminView] = useState(false);
  const [isSharedView, setIsSharedView] = useState(false);

  const [vcard, setVcard] = useState<VCardData>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const decoded = decodeShareableVCardParam(params.get('vcard'));
      if (decoded) {
        return decoded;
      }
      const savedLoc = window.localStorage.getItem(SAVED_LOCATION_KEY);
      if (savedLoc) {
        return { ...DEFAULT_VCARD_DATA, address: savedLoc };
      }
    }
    return DEFAULT_VCARD_DATA;
  });

  const [customCardBg, setCustomCardBg] = useState<string | null>(null);
  const [isLocating, setIsLocating] = useState(false);
  const [locationSavedToast, setLocationSavedToast] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);

  const [isExportingPng, setIsExportingPng] = useState(false);
  const [isQrOpen, setIsQrOpen] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);

  const bgFileInputRef = useRef<HTMLInputElement | null>(null);

  const isOnline = useOnlineStatus();
  const t = TRANSLATIONS[language];
  const isRtl = language === 'ar';

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (decodeShareableVCardParam(params.get('vcard'))) {
        setIsSharedView(true);
      }
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = isRtl ? 'rtl' : 'ltr';
  }, [language, isRtl]);

  const shareUrl = useMemo(() => {
    const base =
      typeof window !== 'undefined'
        ? `${window.location.origin}${window.location.pathname}`
        : 'https://jital-kard-projet.vercel.app/';
    return encodeShareableVCardUrl(base, vcard);
  }, [vcard]);

  const mapsUrl = useMemo(() => {
    const loc = vcard.address.trim();
    if (!loc) return null;
    if (/^https?:\/\//i.test(loc)) return loc;
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(loc)}`;
  }, [vcard.address]);

  const handleFormChange = (patch: Partial<VCardData>) => {
    setVcard((prev) => ({ ...prev, ...patch }));
  };

  const handleCustomBgUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        setCustomCardBg(reader.result);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleGetGpsLocation = () => {
    if (!navigator.geolocation) {
      setLocationError("La géolocalisation n'est pas supportée sur cet appareil.");
      return;
    }
    setIsLocating(true);
    setLocationError(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = `${pos.coords.latitude.toFixed(6)}, ${pos.coords.longitude.toFixed(6)}`;
        setVcard((prev) => ({ ...prev, address: coords }));
        window.localStorage.setItem(SAVED_LOCATION_KEY, coords);
        setIsLocating(false);
        setLocationSavedToast(true);
        setTimeout(() => setLocationSavedToast(false), 2500);
      },
      () => {
        setLocationError("Impossible d'accéder au GPS. Autorise la localisation ou saisis ton adresse.");
        setIsLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleSaveLocation = () => {
    const loc = vcard.address.trim();
    if (!loc) {
      setLocationError("Saisis d'abord une adresse ou utilise le bouton GPS.");
      return;
    }
    window.localStorage.setItem(SAVED_LOCATION_KEY, loc);
    setLocationError(null);
    setLocationSavedToast(true);
    setTimeout(() => setLocationSavedToast(false), 2500);
  };

  const handleReset = () => {
    const savedLoc = typeof window !== 'undefined' ? window.localStorage.getItem(SAVED_LOCATION_KEY) : null;
    setVcard(savedLoc ? { ...DEFAULT_VCARD_DATA, address: savedLoc } : DEFAULT_VCARD_DATA);
    setCustomCardBg(null);
    setIsSharedView(false);
    setLocationError(null);
    if (typeof window !== 'undefined' && window.location.search.includes('vcard=')) {
      window.history.replaceState({}, '', window.location.pathname);
    }
  };

  const handleDownloadPng = async () => {
    setIsExportingPng(true);
    try {
      const slug = slugifyFilename(vcard.firstName, vcard.lastName);
      const pngDataUrl = await renderInteractiveCardToPng(vcard, customCardBg, isRtl);
      triggerFileDownload(pngDataUrl, `vcard-${slug}.png`);
    } finally {
      setIsExportingPng(false);
    }
  };

  const handleDownloadVcf = () => {
    const vcfString = buildVCard40(vcard, { includePhoto: true });
    const blob = new Blob([vcfString], { type: 'text/vcard;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const slug = slugifyFilename(vcard.firstName, vcard.lastName);
    triggerFileDownload(url, `${slug}.vcf`);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <div className="relative min-h-dvh flex flex-col text-slate-100 overflow-x-hidden">
      {/* Fixed Fullscreen Video Background (Sans voile) */}
      <div aria-hidden="true" className="fixed inset-0 -z-10 overflow-hidden bg-[#090D16]">
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 18% 15%, rgba(37, 99, 235, 0.24), transparent 46%), radial-gradient(circle at 82% 82%, rgba(212, 175, 55, 0.16), transparent 44%), linear-gradient(155deg, #060911 0%, #0B1224 52%, #090D16 100%)',
          }}
        />
        <video
          src="/bg-video.webm"
          autoPlay
          loop
          muted
          playsInline
          onError={() => setVideoFailed(true)}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-300 ${
            videoFailed ? 'opacity-0' : 'opacity-100'
          }`}
        />
      </div>

      <SideVideo />

      {/* Top Hub Navigation */}
      <TopNav
        activeTab={activeTab}
        onTabChange={(tab) => {
          setIsAdminView(false);
          setActiveTab(tab);
        }}
        language={language}
        onLanguageChange={setLanguage}
        t={t}
      />

      {/* Shared VCard Banner when opened via NFC / Share link */}
      {isSharedView && !isAdminView && activeTab === 'vcard' && (
        <div className="border-b border-[#D4AF37]/25 bg-[#D4AF37]/10 backdrop-blur-md">
          <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-2 text-xs">
            <span className="font-medium text-[#F5D77F]">{t.preview.sharedBannerTitle}</span>
            <button
              type="button"
              onClick={handleReset}
              className="rounded-lg border border-[#D4AF37]/40 px-3 py-1 font-semibold text-white hover:bg-[#D4AF37]/20 transition-colors"
            >
              {t.preview.sharedBannerAction}
            </button>
          </div>
        </div>
      )}

      {/* Main Workspace */}
      <main className="relative z-10 flex-1 mx-auto xl:ml-[1.5vw] w-full xl:w-[60vw] max-w-[1400px] px-4 sm:px-6 py-3.5 sm:py-4 lg:translate-x-8">
        {isAdminView ? (
          <AdminDashboard
            language={language}
            onExit={() => setIsAdminView(false)}
            onGoToPricing={() => {
              setIsAdminView(false);
              setActiveTab('pricing');
            }}
          />
        ) : activeTab === 'vcard' ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-5 items-start">
            {/* Left Column: VCard Creator Form */}
            <div className="lg:col-span-5">
              <VCardForm
                data={vcard}
                language={language}
                t={t}
                onChange={handleFormChange}
                onReset={handleReset}
                highlightPhotoUpload={false}
              />
            </div>

            {/* Right Column: Live Preview + Photo Fond + Localisation Maps + Exports */}
            <div className="lg:col-span-7 flex flex-col gap-4 lg:sticky lg:top-16">
              <VCardPreview
                data={vcard}
                t={t}
                previewMode="interactive"
                onPreviewModeChange={() => {}}
                activeAiBackground={customCardBg}
                onResetAiBackground={() => setCustomCardBg(null)}
                futuristicCardUrl={null}
              />

              {/* 1. Photo de fond de la carte */}
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/15 bg-[#0D1424]/75 backdrop-blur-xl px-4 py-3">
                <div className="text-xs text-slate-300">
                  <span className="font-semibold text-white">Photo de fond de la carte</span>
                  <span className="hidden sm:inline text-slate-400"> · Image affichée à l&apos;intérieur de la VCard</span>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    ref={bgFileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleCustomBgUpload}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => bgFileInputRef.current?.click()}
                    className="inline-flex items-center gap-2 rounded-xl border border-[#2563EB]/60 bg-[#2563EB]/20 px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#2563EB]/35 transition-colors"
                  >
                    <ImagePlus className="w-4 h-4 shrink-0" />
                    <span>{customCardBg ? 'Changer le fond' : 'Importer une photo de fond'}</span>
                  </button>
                  {customCardBg && (
                    <button
                      type="button"
                      onClick={() => setCustomCardBg(null)}
                      title="Retirer la photo de fond"
                      className="inline-flex items-center justify-center rounded-xl border border-rose-500/40 bg-rose-500/15 p-2 text-rose-300 hover:bg-rose-500/25 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              {/* 2. Localisation & Redirection Google Maps */}
              <section className="rounded-2xl border border-emerald-500/25 bg-[#0D1424]/75 backdrop-blur-xl p-4">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-emerald-400" />
                    <h2 className="font-display text-sm font-semibold text-white">
                      Localisation &amp; Google Maps
                    </h2>
                  </div>
                  {locationSavedToast && (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-400">
                      <Check className="w-3.5 h-3.5" />
                      Localisation enregistrée
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <button
                    type="button"
                    onClick={handleGetGpsLocation}
                    disabled={isLocating}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-3 py-2.5 text-xs font-semibold text-slate-200 hover:bg-white/10 disabled:opacity-50 transition-colors"
                  >
                    <LocateFixed className="w-4 h-4 text-sky-400 shrink-0" />
                    <span>{isLocating ? 'Localisation...' : 'Ma position GPS'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleSaveLocation}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#D4AF37]/40 bg-[#D4AF37]/15 px-3 py-2.5 text-xs font-semibold text-[#F6DC86] hover:bg-[#D4AF37]/25 transition-colors"
                  >
                    <Save className="w-4 h-4 shrink-0" />
                    <span>Enregistrer ma position</span>
                  </button>

                  {mapsUrl ? (
                    <a
                      href={mapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-3 py-2.5 text-xs font-semibold text-white hover:bg-emerald-500 transition-colors"
                    >
                      <MapPin className="w-4 h-4 shrink-0" />
                      <span>Ouvrir sur Maps</span>
                    </a>
                  ) : (
                    <button
                      type="button"
                      disabled
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600/30 px-3 py-2.5 text-xs font-semibold text-white/50 cursor-not-allowed"
                    >
                      <MapPin className="w-4 h-4 shrink-0" />
                      <span>Ouvrir sur Maps</span>
                    </button>
                  )}
                </div>

                {locationError && (
                  <p className="mt-2.5 text-xs text-rose-300">{locationError}</p>
                )}
              </section>

              <ExportActionBar
                t={t}
                shareUrl={shareUrl}
                isExportingPng={isExportingPng}
                onDownloadPng={handleDownloadPng}
                onDownloadVcf={handleDownloadVcf}
                onOpenQr={() => setIsQrOpen(true)}
              />
            </div>
          </div>
        ) : activeTab === 'how-it-works' ? (
          <HowItWorksSection
            language={language}
            onCreateCard={() => setActiveTab('vcard')}
          />
        ) : activeTab === 'pricing' ? (
          <PricingSection
            language={language}
            vcard={vcard}
            shareUrl={shareUrl}
            onUseFree={() => setActiveTab('vcard')}
          />
        ) : (
          <ComingSoonPanel
            tool={activeTab}
            t={t}
            onBack={() => setActiveTab('vcard')}
          />
        )}
      </main>

      {/* Credibility Strip Footer */}
      <CredibilityFooter
        t={t}
        isAdminActive={isAdminView}
        onOpenAdmin={() => setIsAdminView(true)}
      />

      {/* Dynamic QR Code Modal */}
      <QrCodeModal
        isOpen={isQrOpen}
        onClose={() => setIsQrOpen(false)}
        data={vcard}
        shareUrl={shareUrl}
        t={t}
      />

      {/* Offline PWA Banner */}
      {!isOnline && (
        <div
          role="status"
          className="fixed bottom-4 start-4 z-50 flex items-center gap-2 rounded-xl border border-amber-400/40 bg-amber-950/90 px-3.5 py-2 text-xs font-medium text-amber-100 shadow-lg backdrop-blur-md"
        >
          <WifiOff className="w-3.5 h-3.5 text-amber-400 shrink-0" />
          <span>{t.pwa.offlineBanner}</span>
        </div>
      )}
    </div>
  );
}