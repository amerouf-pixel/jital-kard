import React from 'react';
import { Building2, Mail, MapPin, MessageCircle, Phone, RotateCcw, User } from 'lucide-react';
import { CARD_STYLES, type PreviewMode, type VCardData } from '../types/vcard';
import type { Translations } from '../i18n/translations';
import { buildGoogleMapsUrl, buildWhatsAppUrl, getInitials } from '../utils/vcard';
import { ZelligeBorderFrieze, ZelligeStarWatermark } from './ZelligeMotif';

interface VCardPreviewProps {
  data: VCardData;
  t: Translations;
  previewMode: PreviewMode;
  onPreviewModeChange: (mode: PreviewMode) => void;
  activeAiBackground: string | null;
  onResetAiBackground: () => void;
  futuristicCardUrl: string | null;
}

export const VCardPreview: React.FC<VCardPreviewProps> = ({
  data,
  t,
  previewMode,
  onPreviewModeChange,
  activeAiBackground,
  onResetAiBackground,
  futuristicCardUrl,
}) => {
  const typedFullName = [data.firstName.trim(), data.lastName.trim()].filter(Boolean).join(' ');
  const hasName = typedFullName.length > 0;
  const fullName = hasName ? typedFullName : t.preview.placeholderFullName;

  const hasJobTitle = data.jobTitle.trim().length > 0;
  const hasCompany = data.company.trim().length > 0;
  const hasAnyContact = Boolean(data.phone.trim() || data.email.trim() || data.address.trim());

  const whatsappUrl = buildWhatsAppUrl(data.phone, fullName);
  const mapsUrl = buildGoogleMapsUrl(data.address);
  const styleDef = CARD_STYLES.find((s) => s.id === data.style) ?? CARD_STYLES[0];

  const showFuturistic = previewMode === 'futuristic' && Boolean(futuristicCardUrl);

  return (
    <div className="relative overflow-hidden rounded-2xl border border-[#2563EB]/30 bg-[#0D1424]/72 backdrop-blur-xl p-4 sm:p-5">
      {/* Subtle 5% opacity Moroccan 8-pointed Zellige star watermarks in corners */}
      <ZelligeStarWatermark className="absolute -top-10 -start-10 w-44 h-44 text-[#D4AF37]" />
      <ZelligeStarWatermark className="absolute -bottom-10 -end-10 w-48 h-48 text-[#D4AF37]" />

      {/* Preview Toolbar */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 mb-3">
        <div className="flex items-center gap-3">
          <h2 className="font-display text-sm sm:text-base font-semibold text-white">
            {t.preview.heading}
          </h2>
          {activeAiBackground && !showFuturistic && (
            <button
              type="button"
              onClick={onResetAiBackground}
              className="inline-flex items-center gap-1 text-xs font-medium text-slate-400 hover:text-[#D4AF37] transition-colors whitespace-nowrap"
            >
              <RotateCcw className="w-3 h-3" />
              <span>{t.preview.resetAiBg}</span>
            </button>
          )}
        </div>

        {/* Mode Switcher (visible when Mode 2 futuristic card has been generated) */}
        {futuristicCardUrl && (
          <div
            role="tablist"
            aria-label="Mode d'aperçu"
            className="flex items-center rounded-lg border border-white/12 bg-[#090D16]/70 p-0.5"
          >
            <button
              type="button"
              role="tab"
              aria-selected={previewMode === 'interactive'}
              onClick={() => onPreviewModeChange('interactive')}
              className={`min-h-[32px] rounded-md px-2.5 text-xs font-medium transition-colors whitespace-nowrap ${
                previewMode === 'interactive'
                  ? 'bg-[#2563EB] text-white'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              {t.preview.modeInteractive}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={previewMode === 'futuristic'}
              onClick={() => onPreviewModeChange('futuristic')}
              className={`min-h-[32px] rounded-md px-2.5 text-xs font-medium transition-colors whitespace-nowrap ${
                previewMode === 'futuristic'
                  ? 'bg-[#D4AF37] text-[#090D16] font-semibold'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              {t.preview.modeFuturistic}
            </button>
          </div>
        )}
      </div>

      {/* Live 16:9 VCard Frame */}
      <div
        data-testid="vcard-live-preview"
        className="relative z-10 w-full aspect-[16/9] min-h-[220px] rounded-2xl overflow-hidden shadow-2xl shadow-black/50 transition-all duration-200"
        style={{
          border: `1px solid ${data.accentColor}55`,
          background: styleDef.gradientCss,
        }}
      >
        {showFuturistic && futuristicCardUrl ? (
          /* Mode 2: Full AI Futuristic Holographic Card */
          <div className="relative w-full h-full">
            <img
              src={futuristicCardUrl}
              alt={`${fullName} — ${data.jobTitle}`}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            {whatsappUrl && (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="absolute bottom-3 end-3 inline-flex items-center gap-1.5 min-h-[38px] rounded-xl bg-emerald-600/95 px-3.5 py-2 text-xs font-semibold text-white shadow-lg hover:bg-emerald-500 transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>{t.preview.whatsappDirect}</span>
              </a>
            )}
          </div>
        ) : (
          /* Mode 1: Interactive VCard with AI or CSS style backdrop */
          <>
            {activeAiBackground ? (
              <img
                src={activeAiBackground}
                alt=""
                aria-hidden="true"
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover"
              />
            ) : (
              <>
                <div
                  aria-hidden="true"
                  className="absolute inset-0"
                  style={{ backgroundImage: styleDef.accentOverlayCss }}
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 opacity-60"
                  style={{
                    background: `radial-gradient(circle at 86% 18%, ${data.accentColor}38, transparent 48%), radial-gradient(circle at 12% 88%, ${data.primaryColor}40, transparent 52%)`,
                  }}
                />
              </>
            )}

            {/* Measured dark contrast scrim ensuring >= 4.5:1 text legibility */}
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-br from-[#090D16]/80 via-[#090D16]/58 to-[#090D16]/84"
            />

            {/* Refined Moroccan Zellige frieze along top edge (9% opacity) + corner filigree */}
            <ZelligeBorderFrieze className="absolute inset-x-0 top-0 z-10 text-[#D4AF37]" />
            <ZelligeStarWatermark className="absolute -top-6 -end-6 w-32 h-32 text-[#D4AF37]" />
            <ZelligeStarWatermark className="absolute -bottom-8 -start-8 w-28 h-28 text-[#D4AF37]" />

            {/* Balanced Two-Column Editorial Card Layout */}
            <div className="relative z-10 flex h-full items-center gap-4 sm:gap-7 p-4 sm:p-7">
              {/* Portrait Zone */}
              <div className="flex flex-col items-center justify-center shrink-0">
                <div
                  className="w-20 h-20 sm:w-32 sm:h-32 rounded-full p-[2.5px] shadow-2xl"
                  style={{
                    background: `linear-gradient(135deg, ${data.accentColor}, ${data.primaryColor})`,
                  }}
                >
                  {data.photoBase64 ? (
                    <img
                      src={data.photoBase64}
                      alt={fullName}
                      referrerPolicy="no-referrer"
                      className="w-full h-full rounded-full object-cover bg-[#090D16]"
                    />
                  ) : (
                    <div
                      className="w-full h-full rounded-full flex items-center justify-center font-display text-xl sm:text-3xl font-bold text-white"
                      style={{
                        background: `linear-gradient(135deg, ${data.primaryColor}, #0B1224)`,
                      }}
                    >
                      {hasName ? (
                        getInitials(data.firstName, data.lastName)
                      ) : t.preview.placeholderInitials ? (
                        <span className="opacity-85">{t.preview.placeholderInitials}</span>
                      ) : (
                        <User className="w-8 h-8 sm:w-12 sm:h-12 text-white/80" aria-hidden="true" />
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Vertical Hairline Separator (sm+) */}
              <div
                aria-hidden="true"
                className="hidden sm:block w-px self-stretch my-2 opacity-30"
                style={{
                  background: `linear-gradient(to bottom, transparent, ${data.accentColor}, transparent)`,
                }}
              />

              {/* Identity + Contacts + Direct WhatsApp Column */}
              <div className="min-w-0 flex-1 flex flex-col justify-center h-full">
                <div className="min-w-0">
                  <h3
                    className={`font-display text-lg sm:text-2xl xl:text-[28px] font-bold tracking-tight truncate leading-tight ${
                      hasName ? 'text-white' : 'text-white/80'
                    }`}
                  >
                    {fullName}
                  </h3>
                  <p
                    className={`mt-1 text-xs sm:text-sm font-semibold truncate ${
                      hasJobTitle ? '' : 'opacity-70'
                    }`}
                    style={{ color: data.accentColor }}
                  >
                    {hasJobTitle ? data.jobTitle : t.form.jobTitlePlaceholder}
                  </p>
                  <p
                    className={`mt-1 flex items-center gap-1.5 text-[11px] sm:text-xs truncate ${
                      hasCompany ? 'text-slate-300' : 'text-slate-400/80'
                    }`}
                  >
                    <Building2 className="w-3.5 h-3.5 shrink-0 text-slate-400" />
                    <span className="truncate">
                      {hasCompany ? data.company : t.form.companyPlaceholder}
                    </span>
                  </p>
                </div>

                {/* Hairline Divider */}
                <div
                  aria-hidden="true"
                  className="my-2.5 sm:my-3.5 h-px w-full max-w-md opacity-30"
                  style={{
                    background: `linear-gradient(to right, ${data.accentColor}, transparent)`,
                  }}
                />

                {/* Contact Info + WhatsApp Direct CTA */}
                <div className="flex flex-wrap items-end justify-between gap-2.5">
                  <div className="min-w-0 flex-1 space-y-1.5 text-[11px] sm:text-xs text-slate-200">
                    {hasAnyContact ? (
                      <>
                        {data.phone.trim() && (
                          <div className="flex items-center gap-2 truncate">
                            <Phone className="w-3.5 h-3.5 shrink-0 text-slate-400" />
                            <span dir="ltr" className="font-mono truncate">
                              {data.phone}
                            </span>
                          </div>
                        )}
                        {data.email.trim() && (
                          <div className="flex items-center gap-2 truncate">
                            <Mail className="w-3.5 h-3.5 shrink-0 text-slate-400" />
                            <a
                              href={`mailto:${data.email.trim()}`}
                              dir="ltr"
                              className="truncate hover:text-white underline-offset-2 hover:underline"
                            >
                              {data.email}
                            </a>
                          </div>
                        )}
                        {mapsUrl && (
                          <div className="flex items-center gap-2 truncate">
                            <MapPin
                              className="w-3.5 h-3.5 shrink-0"
                              style={{ color: data.accentColor }}
                            />
                            <a
                              href={mapsUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              title={t.preview.openMaps}
                              className="truncate text-slate-200 hover:text-[#F5D77F] underline decoration-white/25 underline-offset-2 transition-colors"
                            >
                              {data.address}
                            </a>
                          </div>
                        )}
                      </>
                    ) : (
                      <>
                        <div className="flex items-center gap-2 truncate text-slate-400/75">
                          <Phone className="w-3.5 h-3.5 shrink-0 text-slate-500" />
                          <span dir="ltr" className="font-mono truncate">
                            {t.form.phonePlaceholder}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 truncate text-slate-400/75">
                          <Mail className="w-3.5 h-3.5 shrink-0 text-slate-500" />
                          <span dir="ltr" className="truncate">
                            {t.form.emailPlaceholder}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 truncate text-slate-400/75">
                          <MapPin className="w-3.5 h-3.5 shrink-0 text-slate-500" />
                          <span className="truncate">{t.form.addressPlaceholder}</span>
                        </div>
                      </>
                    )}
                  </div>

                  {whatsappUrl && (
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 min-h-[36px] rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white shadow-md shadow-emerald-950/50 hover:bg-emerald-500 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
                    >
                      <MessageCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>{t.preview.whatsappDirect}</span>
                    </a>
                  )}
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
