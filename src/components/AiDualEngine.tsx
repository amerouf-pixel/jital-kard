import React from 'react';
import { AlertCircle, Check, Image as ImageIcon, Loader2, Sparkles } from 'lucide-react';
import type { Translations } from '../i18n/translations';
import type { DailyCreditsState } from '../utils/vcard';

interface AiDualEngineProps {
  t: Translations;
  credits: DailyCreditsState;
  loadingEngine: 'backgrounds' | 'futuristic' | null;
  errorMessage: string | null;
  variants: string[];
  selectedVariantIndex: number | null;
  onGenerateBackgrounds: () => void;
  onSelectVariant: (index: number) => void;
  onGenerateFuturistic: () => void;
}

export const AiDualEngine: React.FC<AiDualEngineProps> = ({
  t,
  credits,
  loadingEngine,
  errorMessage,
  variants,
  selectedVariantIndex,
  onGenerateBackgrounds,
  onSelectVariant,
  onGenerateFuturistic,
}) => {
  const isBusy = loadingEngine !== null;
  const noCredits = credits.remaining <= 0;

  return (
    <section
      aria-labelledby="ai-engine-heading"
      className="rounded-2xl border border-[#D4AF37]/25 bg-[#0D1424]/72 backdrop-blur-xl p-4"
    >
      {/* Header & Daily Credit Counter */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <h2
          id="ai-engine-heading"
          className="font-display text-sm sm:text-base font-semibold text-white"
        >
          {t.ai.sectionTitle}
        </h2>
        <div
          data-testid="ai-credits-counter"
          className="flex items-center gap-1.5 text-xs text-slate-300"
        >
          <span>{t.ai.creditsLabel}</span>
          <span aria-hidden="true" className="text-slate-600">
            ·
          </span>
          <span
            className={`font-mono font-semibold tabular-nums ${
              noCredits ? 'text-amber-400' : 'text-[#D4AF37]'
            }`}
          >
            {credits.remaining}/{credits.limit}
          </span>
          <span className="text-slate-400">{t.ai.creditsPerDay}</span>
        </div>
      </div>

      {/* Two AI Engine Action Buttons */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button
          type="button"
          onClick={onGenerateBackgrounds}
          disabled={isBusy || noCredits}
          className="inline-flex items-center justify-center gap-2 min-h-[46px] rounded-xl bg-[#2563EB] px-4 py-2.5 text-xs sm:text-sm font-semibold text-white hover:bg-[#1D4ED8] disabled:opacity-50 disabled:cursor-not-allowed transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:ring-offset-2 focus-visible:ring-offset-[#090D16]"
        >
          {loadingEngine === 'backgrounds' ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin shrink-0" />
              <span className="truncate">{t.ai.btnBackgroundsLoading}</span>
            </>
          ) : (
            <>
              <ImageIcon className="w-4 h-4 shrink-0" />
              <span className="truncate">{t.ai.btnBackgrounds}</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={onGenerateFuturistic}
          disabled={isBusy || noCredits}
          className="inline-flex items-center justify-center gap-2 min-h-[46px] rounded-xl border border-[#D4AF37]/60 bg-[#D4AF37]/15 px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#F6DC86] hover:bg-[#D4AF37]/25 disabled:opacity-50 disabled:cursor-not-allowed transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] focus-visible:ring-offset-2 focus-visible:ring-offset-[#090D16]"
        >
          {loadingEngine === 'futuristic' ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin shrink-0" />
              <span className="truncate">{t.ai.btnFuturisticLoading}</span>
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4 shrink-0" />
              <span className="truncate">{t.ai.btnFuturistic}</span>
            </>
          )}
        </button>
      </div>

      {/* Daily limit reached notice */}
      {noCredits && !errorMessage && (
        <div
          role="status"
          className="mt-3 flex items-start gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-200"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" />
          <span>{t.ai.creditsExhausted}</span>
        </div>
      )}

      {/* Validation / API Error Alert */}
      {errorMessage && (
        <div
          role="alert"
          className="mt-3 flex items-start gap-2 rounded-xl border border-rose-500/35 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-200"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* 2 Generated Background Variants Picker */}
      {variants.length > 0 && (
        <div className="mt-4 pt-4 border-t border-white/10">
          <p className="text-xs font-medium text-slate-300 mb-2.5">{t.ai.variantsTitle}</p>
          <div className="grid grid-cols-2 gap-3">
            {variants.map((imgUrl, idx) => {
              const isSelected = selectedVariantIndex === idx;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => onSelectVariant(idx)}
                  aria-pressed={isSelected}
                  className={`group relative aspect-[16/9] overflow-hidden rounded-xl border-2 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] ${
                    isSelected
                      ? 'border-[#D4AF37] shadow-lg shadow-[#D4AF37]/15'
                      : 'border-white/15 hover:border-white/40'
                  }`}
                >
                  <img
                    src={imgUrl}
                    alt={`${t.ai.variantLabel} ${idx + 1}`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-black/85 via-black/45 to-transparent px-2.5 py-1.5 text-[11px] font-medium text-white">
                    <span>
                      {t.ai.variantLabel} {idx + 1}
                    </span>
                    {isSelected && (
                      <span className="inline-flex items-center gap-1 text-[#F5D77F]">
                        <Check className="w-3 h-3" />
                        {t.ai.activeLabel}
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
};
