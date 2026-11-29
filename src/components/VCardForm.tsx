import React, { useRef, useState } from 'react';
import { Camera, MapPin, RotateCcw, Trash2, Upload, User } from 'lucide-react';
import {
  BRAND_PALETTES,
  CARD_STYLES,
  type CardStyleId,
  type Language,
  type VCardData,
} from '../types/vcard';
import type { Translations } from '../i18n/translations';
import { cropImageFileToCircleBase64 } from '../utils/imageExport';
import { getInitials } from '../utils/vcard';

interface VCardFormProps {
  data: VCardData;
  language: Language;
  t: Translations;
  onChange: (patch: Partial<VCardData>) => void;
  onReset: () => void;
  highlightPhotoUpload?: boolean;
}

export const VCardForm: React.FC<VCardFormProps> = ({
  data,
  language,
  t,
  onChange,
  onReset,
  highlightPhotoUpload = false,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const handlePhotoFile = async (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setUploadError('Format PNG, JPG ou WEBP requis.');
      return;
    }
    setUploadError(null);
    try {
      const base64 = await cropImageFileToCircleBase64(file, 420);
      onChange({ photoBase64: base64 });
    } catch {
      setUploadError('Impossible de traiter cette image.');
    }
  };

  const handleSelectPalette = (paletteId: string) => {
    const preset = BRAND_PALETTES.find((p) => p.id === paletteId);
    if (!preset) return;
    onChange({
      paletteId: preset.id,
      customColors: preset.label[language],
      primaryColor: preset.primary,
      accentColor: preset.accent,
    });
  };

  const inputClass =
    'w-full min-h-[38px] rounded-xl border border-white/12 bg-[#090D16]/75 px-3 py-1.5 text-sm text-white placeholder:text-slate-500 transition-colors focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/30';
  const labelClass = 'block text-[11px] font-medium text-slate-300 mb-1';

  return (
    <section
      aria-labelledby="vcard-form-heading"
      className="rounded-2xl border border-[#D4AF37]/25 bg-[#0D1424]/72 backdrop-blur-xl p-4 sm:p-5"
    >
      {/* Header row */}
      <div className="flex items-center justify-between gap-3 pb-3 border-b border-white/10">
        <div className="min-w-0">
          <h1
            id="vcard-form-heading"
            className="font-display text-base sm:text-lg font-bold tracking-tight text-white truncate"
          >
            {t.form.sectionTitle}
          </h1>
          <p className="mt-0.5 text-xs text-slate-400 truncate">
            {t.form.sectionSubtitle}
          </p>
        </div>
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1.5 min-h-[34px] rounded-lg border border-white/10 px-2.5 py-1 text-xs font-medium text-slate-300 hover:border-white/25 hover:text-white transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>{t.form.resetDemo}</span>
        </button>
      </div>

      {/* Profile Photo Upload */}
      <div
        className={`mt-3 flex flex-wrap items-center gap-3.5 pb-3 border-b border-white/10 rounded-xl transition-colors ${
          highlightPhotoUpload ? 'ring-2 ring-[#D4AF37] p-2 -mx-2 bg-[#D4AF37]/5' : ''
        }`}
      >
        <div className="relative w-13 h-13 shrink-0">
          {data.photoBase64 ? (
            <img
              src={data.photoBase64}
              alt={`${data.firstName} ${data.lastName}`}
              referrerPolicy="no-referrer"
              className="w-13 h-13 rounded-full object-cover ring-2 ring-[#D4AF37]/70"
            />
          ) : (
            <div
              className="w-13 h-13 rounded-full flex items-center justify-center text-sm font-bold text-white ring-2 ring-white/15"
              style={{
                background: `linear-gradient(135deg, ${data.primaryColor}, #0F172A)`,
              }}
            >
              {data.firstName.trim() || data.lastName.trim() ? (
                getInitials(data.firstName, data.lastName)
              ) : t.preview.placeholderInitials ? (
                <span className="opacity-85">{t.preview.placeholderInitials}</span>
              ) : (
                <User className="w-5 h-5 text-white/80" aria-hidden="true" />
              )}
            </div>
          )}
          <span
            aria-hidden="true"
            className="absolute -bottom-0.5 -end-0.5 flex h-5 w-5 items-center justify-center rounded-full border border-[#090D16] bg-[#2563EB] text-white"
          >
            <Camera className="w-2.5 h-2.5" />
          </span>
        </div>

        <div className="flex-1 min-w-[180px]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-xs font-medium text-slate-200">{t.form.photoLabel}</div>
              <p className="text-[11px] text-slate-400">{t.form.photoHint}</p>
            </div>
            <div className="flex items-center gap-1.5">
              <input
                ref={fileInputRef}
                id="vcard-photo-input"
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={(e) => {
                  handlePhotoFile(e.target.files?.[0]);
                  e.target.value = '';
                }}
                className="sr-only"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 min-h-[36px] rounded-lg border border-[#2563EB]/50 bg-[#2563EB]/15 px-3 py-1 text-xs font-semibold text-blue-200 hover:bg-[#2563EB]/25 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>{data.photoBase64 ? t.form.photoChange : t.form.photoUpload}</span>
              </button>
              {data.photoBase64 && (
                <button
                  type="button"
                  onClick={() => onChange({ photoBase64: null })}
                  aria-label={t.form.photoRemove}
                  className="inline-flex items-center gap-1 min-h-[36px] rounded-lg border border-white/10 px-2.5 py-1 text-xs font-medium text-slate-300 hover:border-red-500/40 hover:text-red-300 transition-colors whitespace-nowrap shrink-0"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
          {uploadError && (
            <p role="alert" className="mt-1 text-xs text-rose-400">
              {uploadError}
            </p>
          )}
        </div>
      </div>

      {/* Identity Fields */}
      <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <div>
          <label htmlFor="field-firstName" className={labelClass}>
            {t.form.firstName}
          </label>
          <input
            id="field-firstName"
            type="text"
            value={data.firstName}
            onChange={(e) => onChange({ firstName: e.target.value })}
            placeholder={t.form.firstNamePlaceholder}
            maxLength={60}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="field-lastName" className={labelClass}>
            {t.form.lastName}
          </label>
          <input
            id="field-lastName"
            type="text"
            value={data.lastName}
            onChange={(e) => onChange({ lastName: e.target.value })}
            placeholder={t.form.lastNamePlaceholder}
            maxLength={60}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="field-jobTitle" className={labelClass}>
            {t.form.jobTitle}
          </label>
          <input
            id="field-jobTitle"
            type="text"
            value={data.jobTitle}
            onChange={(e) => onChange({ jobTitle: e.target.value })}
            placeholder={t.form.jobTitlePlaceholder}
            maxLength={90}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="field-company" className={labelClass}>
            {t.form.company}{' '}
            <span className="text-slate-500 font-normal">({t.form.companyOptional})</span>
          </label>
          <input
            id="field-company"
            type="text"
            value={data.company}
            onChange={(e) => onChange({ company: e.target.value })}
            placeholder={t.form.companyPlaceholder}
            maxLength={90}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="field-phone" className={labelClass}>
            {t.form.phone}
          </label>
          <input
            id="field-phone"
            type="tel"
            dir="ltr"
            value={data.phone}
            onChange={(e) => onChange({ phone: e.target.value })}
            placeholder={t.form.phonePlaceholder}
            maxLength={35}
            className={`${inputClass} font-mono text-[13px]`}
          />
        </div>
        <div>
          <label htmlFor="field-email" className={labelClass}>
            {t.form.email}
          </label>
          <input
            id="field-email"
            type="email"
            dir="ltr"
            value={data.email}
            onChange={(e) => onChange({ email: e.target.value })}
            placeholder={t.form.emailPlaceholder}
            maxLength={100}
            className={inputClass}
          />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="field-address" className={labelClass}>
            {t.form.address}
          </label>
          <input
            id="field-address"
            type="text"
            value={data.address}
            onChange={(e) => onChange({ address: e.target.value })}
            placeholder={t.form.addressPlaceholder}
            maxLength={160}
            className={inputClass}
          />
          <p className="mt-1 flex items-center gap-1.5 text-[11px] text-slate-400">
            <MapPin className="w-3 h-3 text-[#D4AF37] shrink-0" />
            <span>{t.form.mapsAutoHint}</span>
          </p>
        </div>
      </div>

      {/* Brand Colors */}
      <div className="mt-3 pt-3 border-t border-white/10">
        <label htmlFor="field-customColors" className={labelClass}>
          {t.form.brandColors}
        </label>
        <div className="flex flex-wrap gap-1.5 mb-2">
          {BRAND_PALETTES.map((palette) => {
            const active = data.paletteId === palette.id;
            return (
              <button
                key={palette.id}
                type="button"
                onClick={() => handleSelectPalette(palette.id)}
                aria-pressed={active}
                className={`inline-flex items-center gap-1.5 min-h-[30px] rounded-lg border px-2 py-1 text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] ${
                  active
                    ? 'border-[#D4AF37] bg-[#D4AF37]/15 text-white'
                    : 'border-white/10 bg-[#090D16]/60 text-slate-300 hover:border-white/25'
                }`}
              >
                <span className="flex items-center -space-x-1" aria-hidden="true">
                  <span
                    className="w-2.5 h-2.5 rounded-full border border-black/40"
                    style={{ backgroundColor: palette.primary }}
                  />
                  <span
                    className="w-2.5 h-2.5 rounded-full border border-black/40"
                    style={{ backgroundColor: palette.accent }}
                  />
                </span>
                <span>{palette.label[language]}</span>
              </button>
            );
          })}
        </div>
        <div className="flex items-center gap-2">
          <input
            id="field-customColors"
            type="text"
            value={data.customColors}
            onChange={(e) => onChange({ customColors: e.target.value, paletteId: 'custom' })}
            placeholder={t.form.customColorsPlaceholder}
            maxLength={80}
            className={inputClass}
          />
          <input
            type="color"
            aria-label="Couleur principale"
            value={data.primaryColor}
            onChange={(e) => onChange({ primaryColor: e.target.value, paletteId: 'custom' })}
            className="h-[38px] w-[38px] shrink-0 cursor-pointer rounded-xl border border-white/15 bg-[#090D16] p-1"
          />
          <input
            type="color"
            aria-label="Couleur d'accent"
            value={data.accentColor}
            onChange={(e) => onChange({ accentColor: e.target.value, paletteId: 'custom' })}
            className="h-[38px] w-[38px] shrink-0 cursor-pointer rounded-xl border border-white/15 bg-[#090D16] p-1"
          />
        </div>
      </div>

      {/* Artistic Style Selector (6 exact styles) */}
      <div className="mt-3 pt-3 border-t border-white/10">
        <div className={labelClass}>{t.form.styleLabel}</div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
          {CARD_STYLES.map((styleOpt) => {
            const active = data.style === styleOpt.id;
            return (
              <button
                key={styleOpt.id}
                type="button"
                onClick={() => onChange({ style: styleOpt.id as CardStyleId })}
                aria-pressed={active}
                className={`min-h-[36px] rounded-xl border px-2.5 py-1.5 text-xs font-medium text-start transition-colors truncate focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] ${
                  active
                    ? 'border-[#2563EB] bg-[#2563EB]/20 text-white'
                    : 'border-white/10 bg-[#090D16]/60 text-slate-300 hover:border-white/25 hover:text-white'
                }`}
              >
                {styleOpt.label[language]}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
