import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ImagePlus, Trash2, WifiOff } from 'lucide-react';
import {
  BRAND_PALETTES,
  DEFAULT_VCARD_DATA,
  type Language,
  type PreviewMode,
  type ToolTab,
  type VCardData,
} from './types/vcard';
import { TRANSLATIONS } from './i18n/translations';
import {
  buildVCard40,
  consumeDailyCredit,
  decodeShareableVCardParam,
  encodeShareableVCardUrl,
  getDailyCreditsState,
  slugifyFilename,
  type DailyCreditsState,
} from './utils/vcard';
import { renderInteractiveCardToPng, triggerFileDownload } from './utils/imageExport';
import { useOnlineStatus } from './hooks/usePWAInstall';
import { TopNav } from './components/TopNav';
import { VCardForm } from './components/VCardForm';
import { VCardPreview } from './components/VCardPreview';
import { AiDualEngine } from './components/AiDualEngine';
import { ExportActionBar } from './components/ExportActionBar';
import { QrCodeModal } from './components/QrCodeModal';
import { CredibilityFooter } from './components/CredibilityFooter';
import { ComingSoonPanel } from './components/ComingSoonPanel';
import { PricingSection } from './components/PricingSection';
import { AdminDashboard } from './components/AdminDashboard';
import { HowItWorksSection } from './components/HowItWorksSection';
import { PhoneHero } from './components/PhoneHero';

async function generatePollinationsImage(prompt: string, seed: number): Promise<string> {
  const url = `https://image.pollinations.ai/prompt/${encodeURIComponent(
    prompt
  )}?width=1280&height=720&seed=${seed}&nologo=true&model=flux`;
  try {
    const res = await fetch(url);
    if (!res.ok) return url;
    const blob = await res.blob();
    return await new Promise<string>((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(typeof reader.result === 'string' ? reader.result : url);
      reader.onerror = () => resolve(url);
      reader.readAsDataURL(blob);
    });
  } catch {
    return url;
  }
}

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
    }
    return DEFAULT_VCARD_DATA;
  });

  const [credits, setCredits] = useState<DailyCreditsState>(() =>
    getDailyCreditsState(typeof window !== 'undefined' ? window.localStorage : null)
  );

  const [previewMode, setPreviewMode] = useState<PreviewMode>('interactive');
  const [aiVariants, setAiVariants] = useState<string[]>([]);
  const [selectedVariantIndex, setSelectedVariantIndex] = useState<number | null>(null);
  const [customCardBg, setCustomCardBg] = useState<string | null>(null);
  const [futuristicCardUrl, setFuturisticCardUrl] = useState<string | null>(null);

  const [loadingEngine, setLoadingEngine] = useState<'backgrounds' | 'futuristic' | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);
  const [highlightPhotoUpload, setHighlightPhotoUpload] = useState(false);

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

  const activeAiBackground =
    customCardBg ?? (selectedVariantIndex !== null ? aiVariants[selectedVariantIndex] ?? null : null);

  const shareUrl = useMemo(() => {
    const base =
      typeof window !== 'undefined'
        ? `${window.location.origin}${window.location.pathname}`
        : 'https://jital-kard.ma/';
    return encodeShareableVCardUrl(base, vcard);
  }, [vcard]);

  const resolvedPromptColors = useMemo(() => {
    const preset = BRAND_PALETTES.find((p) => p.id === vcard.paletteId);
    if (preset) return preset.promptColors;
    return vcard.customColors.trim() || `${vcard.primaryColor} and ${vcard.accentColor}`;
  }, [vcard.paletteId, vcard.customColors, vcard.primaryColor, vcard.accentColor]);

  const handleFormChange = (patch: Partial<VCardData>) => {
    setVcard((prev) => ({ ...prev, ...patch }));
    if (patch.photoBase64) {
      setHighlightPhotoUpload(false);
      setAiError(null);
    }
  };

  const handleCustomBgUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        setCustomCardBg(reader.result);
        setSelectedVariantIndex(null);
        setPreviewMode('interactive');
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleReset = () => {
    setVcard(DEFAULT_VCARD_DATA);
    setAiVariants([]);
    setSelectedVariantIndex(null);
    setCustomCardBg(null);
    setFuturisticCardUrl(null);
    setPreviewMode('interactive');
    setAiError(null);
    setHighlightPhotoUpload(false);
    setIsSharedView(false);
    if (typeof window !== 'undefined' && window.location.search.includes('vcard=')) {
      window.history.replaceState({}, '', window.location.pathname);
    }
  };

  const handleGenerateBackgrounds = async () => {
    const currentCredits = getDailyCreditsState(window.localStorage);
    setCredits(currentCredits);
    if (currentCredits.remaining <= 0) {
      setAiError(t.ai.creditsExhausted);
      return;
    }

    setAiError(null);
    setHighlightPhotoUpload(false);
    setLoadingEngine('backgrounds');

    try {
      const basePrompt = `Luxury abstract business card background, ${vcard.style} aesthetic, colors ${resolvedPromptColors}, inspired by ${
        vcard.jobTitle || 'modern executive'
      }, sleek subtle textures, high contrast dark edges for text readability, no text, no letters, no watermark, ultra clean 4k`;
      const seed1 = Math.floor(Math.random() * 1000000);
      const seed2 = seed1 + 137;

      const [v1, v2] = await Promise.all([
        generatePollinationsImage(basePrompt, seed1),
        generatePollinationsImage(`${basePrompt}, dynamic lighting variation`, seed2),
      ]);

      setCustomCardBg(null);
      setAiVariants([v1, v2]);
      setSelectedVariantIndex(0);
      setPreviewMode('interactive');
      setCredits(consumeDailyCredit(window.localStorage));
    } catch {
      setAiError(t.ai.networkError);
    } finally {
      setLoadingEngine(null);
    }
  };

  const handleGenerateFuturistic = async () => {
    const currentCredits = getDailyCreditsState(window.localStorage);
    setCredits(currentCredits);
    if (currentCredits.remaining <= 0) {
      setAiError(t.ai.creditsExhausted);
      return;
    }

    if (!vcard.photoBase64) {
      setAiError(t.ai.photoRequiredError);
      setHighlightPhotoUpload(true);
      document.getElementById('vcard-photo-input')?.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
      return;
    }

    if (!vcard.firstName.trim() && !vcard.lastName.trim()) {
      setAiError(t.ai.nameRequiredError);
      return;
    }

    setAiError(null);
    setHighlightPhotoUpload(false);
    setLoadingEngine('futuristic');

    try {
      const prompt = `Futuristic holographic VIP digital business card backdrop, neon ${resolvedPromptColors} accents, ${vcard.style} sci-fi luxury geometry, dark obsidian glass sheen, theme ${
        vcard.jobTitle || 'tech innovator'
      }, no text, no words, ultra crisp 4k`;
      const seed = Math.floor(Math.random() * 1000000);
      const bgDataUrl = await generatePollinationsImage(prompt, seed);
      const composedCard = await renderInteractiveCardToPng(vcard, bgDataUrl, isRtl);

      setFuturisticCardUrl(composedCard);
      setPreviewMode('futuristic');
      setCredits(consumeDailyCredit(window.localStorage));
    } catch {
      setAiError(t.ai.networkError);
    } finally {
      setLoadingEngine(null);
    }
  };

  const handleDownloadPng = async () => {
    setIsExportingPng(true);
    try {
      const slug = slugifyFilename(vcard.firstName, vcard.lastName);
      if (previewMode === 'futuristic' && futuristicCardUrl) {
        triggerFileDownload(futuristicCardUrl, `vcard-ia-${slug}.png`);
      } else {
        const pngDataUrl = await renderInteractiveCardToPng(vcard, activeAiBackground, isRtl);
        triggerFileDownload(pngDataUrl, `vcard-${slug}.png`);
      }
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
    <div className="isolate relative min-h-dvh flex flex-col text-slate-100 overflow-x-hidden">
      {/* Fond vidéo plein écran, sans voile ni dégradé par-dessus */}
      <div aria-hidden="true" className="fixed inset-0 -z-10 overflow-hidden bg-[#090D16]">
        <video
          src="/bg-video.mp4"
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
      <main className="flex-1 mx-auto w-full max-w-[1400px] px-4 sm:px-6 py-3.5 sm:py-4">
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
          <>
            {/* Téléphone en haut de l'application ; le reste défile dessous */}
            <PhoneHero language={language} />

            <div
              id="vcard-form"
              className="scroll-mt-20 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-5 items-start"
            >
              {/* Left Column: VCard Creator Form */}
              <div className="lg:col-span-5">
                <VCardForm
                  data={vcard}
                  language={language}
                  t={t}
                  onChange={handleFormChange}
                  onReset={handleReset}
                  highlightPhotoUpload={highlightPhotoUpload}
                />
              </div>

              {/* Right Column: Live Preview + Custom Card Bg + Dual AI Engine + Exports & NFC */}
              <div className="lg:col-span-7 flex flex-col gap-4 lg:sticky lg:top-16">
                <VCardPreview
                  data={vcard}
                  t={t}
                  previewMode={previewMode}
                  onPreviewModeChange={setPreviewMode}
                  activeAiBackground={activeAiBackground}
                  onResetAiBackground={() => {
                    setSelectedVariantIndex(null);
                    setCustomCardBg(null);
                  }}
                  futuristicCardUrl={futuristicCardUrl}
                />

                {/* Bouton Photo de fond de carte personnalisée */}
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/15 bg-[#0D1424]/72 backdrop-blur-xl px-4 py-3">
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

                <AiDualEngine
                  t={t}
                  credits={credits}
                  loadingEngine={loadingEngine}
                  errorMessage={aiError}
                  variants={aiVariants}
                  selectedVariantIndex={selectedVariantIndex}
                  onGenerateBackgrounds={handleGenerateBackgrounds}
                  onSelectVariant={(idx) => {
                    setCustomCardBg(null);
                    setSelectedVariantIndex(idx);
                    setPreviewMode('interactive');
                  }}
                  onGenerateFuturistic={handleGenerateFuturistic}
                />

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
          </>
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