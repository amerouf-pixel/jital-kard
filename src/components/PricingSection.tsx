import React, { useEffect, useState } from 'react';
import {
  Check,
  CheckCircle2,
  CreditCard,
  Globe,
  MessageCircle,
  Radio,
  Sparkles,
  Star,
  Truck,
  X,
} from 'lucide-react';
import type { Language, VCardData } from '../types/vcard';
import {
  DIGITAL_PLANS,
  formatPriceLabel,
  PHYSICAL_PRODUCTS,
  PRICING_COPY,
  STRIPE_CHECKOUT_URL,
  type Currency,
  type PhysicalMaterial,
  type PricingCategory,
} from '../data/pricing';
import {
  addOrder,
  buildInitialCustomerInput,
  buildMerchantOrderWhatsAppUrl,
  createOrderRecord,
  hasValidationErrors,
  openExternalUrlSafely,
  validateCustomerOrderInput,
  type CustomerOrderInput,
  type OrderRecord,
  type OrderValidationErrors,
} from '../utils/orders';
import { JitalKardEmblem, ZelligeBorderFrieze, ZelligeStarWatermark } from './ZelligeMotif';

interface PricingSectionProps {
  language: Language;
  vcard: VCardData;
  shareUrl: string;
  onUseFree: () => void;
}

interface SelectedOrder {
  title: string;
  subtitle?: string;
  priceLabel: string;
  currency: Currency;
}

const ORDER_FORM_COPY: Record<
  Language,
  {
    formHint: string;
    fullName: string;
    fullNamePlaceholder: string;
    whatsapp: string;
    whatsappPlaceholder: string;
    email: string;
    emailPlaceholder: string;
    address: string;
    addressPlaceholder: string;
    errName: string;
    errWhatsapp: string;
    errEmail: string;
    errAddress: string;
    savedTitle: string;
    savedSubtitle: string;
    referenceLabel: string;
    reopenWhatsApp: string;
  }
> = {
  fr: {
    formHint: 'Vos coordonnées (pré-remplies depuis votre VCard si renseignées)',
    fullName: 'Nom complet',
    fullNamePlaceholder: 'Ex. Salma Benali',
    whatsapp: 'Numéro WhatsApp',
    whatsappPlaceholder: '+212 6 00 00 00 00',
    email: 'Email',
    emailPlaceholder: 'nom@domaine.com',
    address: 'Ville / Adresse de livraison',
    addressPlaceholder: 'Ex. Maarif, Casablanca',
    errName: 'Veuillez saisir votre nom complet.',
    errWhatsapp: 'Veuillez indiquer un numéro WhatsApp valide.',
    errEmail: 'Veuillez saisir une adresse email valide.',
    errAddress: 'Veuillez indiquer votre ville ou adresse de livraison.',
    savedTitle: 'Commande enregistrée !',
    savedSubtitle: 'Votre commande a été enregistrée. Finalisez l’envoi sur WhatsApp si la fenêtre ne s’est pas ouverte.',
    referenceLabel: 'Référence',
    reopenWhatsApp: 'Ouvrir WhatsApp maintenant',
  },
  en: {
    formHint: 'Your details (auto-filled from your VCard if entered)',
    fullName: 'Full name',
    fullNamePlaceholder: 'e.g. Salma Benali',
    whatsapp: 'WhatsApp number',
    whatsappPlaceholder: '+212 6 00 00 00 00',
    email: 'Email',
    emailPlaceholder: 'name@domain.com',
    address: 'City / Delivery address',
    addressPlaceholder: 'e.g. Maarif, Casablanca',
    errName: 'Please enter your full name.',
    errWhatsapp: 'Please enter a valid WhatsApp number.',
    errEmail: 'Please enter a valid email address.',
    errAddress: 'Please enter your city or delivery address.',
    savedTitle: 'Order saved!',
    savedSubtitle: 'Your order has been recorded. Continue on WhatsApp if the tab did not open automatically.',
    referenceLabel: 'Order ID',
    reopenWhatsApp: 'Open WhatsApp now',
  },
  ar: {
    formHint: 'بياناتك الشخصية (تُملأ تلقائياً من بطاقة VCard الخاصة بك)',
    fullName: 'الاسم الكامل',
    fullNamePlaceholder: 'مثال: سلمى بنعلي',
    whatsapp: 'رقم واتساب',
    whatsappPlaceholder: '+212 6 00 00 00 00',
    email: 'البريد الإلكتروني',
    emailPlaceholder: 'name@domain.com',
    address: 'المدينة / عنوان التوصيل',
    addressPlaceholder: 'مثال: المعاريف، الدار البيضاء',
    errName: 'يرجى إدخال الاسم الكامل.',
    errWhatsapp: 'يرجى إدخال رقم واتساب صحيح.',
    errEmail: 'يرجى إدخال بريد إلكتروني صحيح.',
    errAddress: 'يرجى إدخال المدينة أو عنوان التوصيل.',
    savedTitle: 'تم تسجيل طلبك بنجاح!',
    savedSubtitle: 'تم حفظ طلبك. يمكنك متابعة الإرسال عبر واتساب إذا لم تُفتح النافذة تلقائياً.',
    referenceLabel: 'رقم الطلب',
    reopenWhatsApp: 'فتح واتساب الآن',
  },
};

/**
 * Stylized CSS/SVG physical material showcase for each NFC product.
 */
const PhysicalCardVisual: React.FC<{ material: PhysicalMaterial }> = ({ material }) => {
  if (material === 'pvc-classic') {
    return (
      <div className="relative mx-auto w-full aspect-[1.6/1] rounded-xl overflow-hidden border border-[#2563EB]/45 bg-gradient-to-br from-[#0B101D] via-[#111C38] to-[#080C15] p-3.5 shadow-xl">
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-65"
          style={{
            background:
              'radial-gradient(circle at 82% 20%, rgba(37, 99, 235, 0.42), transparent 55%), linear-gradient(125deg, rgba(255,255,255,0.06) 0%, transparent 45%)',
          }}
        />
        <ZelligeBorderFrieze className="absolute inset-x-0 top-0 text-[#2563EB] opacity-20" />
        <div className="relative z-10 flex h-full flex-col justify-between">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <JitalKardEmblem className="w-5 h-5" />
              <span className="font-display text-[11px] font-bold tracking-wider text-white">
                JITAL-KARD
              </span>
            </div>
            <Radio className="w-4 h-4 text-[#60A5FA]" />
          </div>
          <div className="flex items-end justify-between">
            <div>
              <div className="text-[10px] font-medium text-slate-400">PVC MATTE</div>
              <div className="text-xs font-semibold text-white">NTAG215 · CLASSIC</div>
            </div>
            <div className="h-5 w-7 rounded border border-[#2563EB]/50 bg-[#2563EB]/15" />
          </div>
        </div>
      </div>
    );
  }

  if (material === 'bamboo-atlas') {
    return (
      <div
        className="relative mx-auto w-full aspect-[1.6/1] rounded-xl overflow-hidden border border-amber-700/45 p-3.5 shadow-xl"
        style={{
          background:
            'repeating-linear-gradient(92deg, rgba(120, 74, 34, 0.14) 0px, rgba(120, 74, 34, 0.14) 2px, transparent 2px, transparent 9px), linear-gradient(135deg, #B5854B 0%, #9E6F3A 50%, #7C5328 100%)',
        }}
      >
        <ZelligeStarWatermark className="absolute -bottom-6 -end-6 w-24 h-24 text-[#2C1A0B] opacity-25" />
        <div className="relative z-10 flex h-full flex-col justify-between text-[#261608]">
          <div className="flex items-center justify-between">
            <span className="font-display text-[11px] font-extrabold tracking-widest uppercase">
              JITAL-KARD
            </span>
            <Radio className="w-4 h-4 text-[#2C1A0B]" />
          </div>
          <div className="flex items-end justify-between">
            <div>
              <div className="text-[10px] font-semibold opacity-75">ATLAS EDITION</div>
              <div className="text-xs font-bold">BAMBOU GRAVÉ</div>
            </div>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="w-6 h-6 opacity-80">
              <rect x="6" y="6" width="12" height="12" />
              <rect x="6" y="6" width="12" height="12" transform="rotate(45 12 12)" />
            </svg>
          </div>
        </div>
      </div>
    );
  }

  if (material === 'metal-prestige') {
    return (
      <div
        className="relative mx-auto w-full aspect-[1.6/1] rounded-xl overflow-hidden border border-[#D4AF37]/60 p-3.5 shadow-xl"
        style={{
          background:
            'repeating-linear-gradient(125deg, rgba(255,255,255,0.03) 0px, rgba(255,255,255,0.03) 1px, transparent 1px, transparent 4px), linear-gradient(135deg, #090A0F 0%, #1B1E26 48%, #0C0D12 100%)',
        }}
      >
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(115deg, transparent 28%, rgba(212, 175, 55, 0.16) 48%, transparent 64%)',
          }}
        />
        <div className="relative z-10 flex h-full flex-col justify-between">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <JitalKardEmblem className="w-5 h-5" />
              <span className="font-display text-[11px] font-bold tracking-widest text-[#F5D77F]">
                JITAL-KARD
              </span>
            </div>
            <Radio className="w-4 h-4 text-[#D4AF37]" />
          </div>
          <div className="flex items-end justify-between">
            <div>
              <div className="text-[10px] font-medium tracking-wider text-[#D4AF37]/80">
                BRUSHED METAL
              </div>
              <div className="text-xs font-bold tracking-wide text-[#F5D77F]">
                PRESTIGE · 24K GOLD
              </div>
            </div>
            <div className="h-5 w-7 rounded border border-[#D4AF37]/65 bg-gradient-to-br from-[#D4AF37]/30 to-transparent" />
          </div>
        </div>
      </div>
    );
  }

  // Google Reviews NFC Counter Stand
  return (
    <div className="relative mx-auto w-full aspect-[1.6/1] rounded-xl overflow-hidden border border-white/15 bg-gradient-to-br from-[#0F172A] via-[#131F3A] to-[#0A0F1D] p-3 flex items-center justify-center shadow-xl">
      <div className="flex items-center gap-3.5 rounded-xl border border-[#D4AF37]/35 bg-[#090D16]/85 px-4 py-2.5 shadow-lg">
        <div className="flex flex-col items-center">
          <div className="flex items-center gap-0.5 text-[#FBBF24]">
            {[0, 1, 2, 3, 4].map((i) => (
              <Star key={i} className="w-3 h-3 fill-current" />
            ))}
          </div>
          <span className="mt-1 text-[10px] font-bold tracking-wide text-white">
            GOOGLE REVIEWS
          </span>
          <span className="text-[9px] text-slate-400">TAP NFC · SCAN QR</span>
        </div>
        <div className="h-9 w-px bg-white/12" />
        <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#2563EB]/45 bg-[#2563EB]/15 text-[#60A5FA]">
          <Radio className="w-4 h-4" />
        </div>
      </div>
    </div>
  );
};

export const PricingSection: React.FC<PricingSectionProps> = ({
  language,
  vcard,
  shareUrl,
  onUseFree,
}) => {
  const [currency, setCurrency] = useState<Currency>('MAD');
  const [category, setCategory] = useState<PricingCategory>('digital');
  const [selectedOrder, setSelectedOrder] = useState<SelectedOrder | null>(null);
  const [showStripeNotice, setShowStripeNotice] = useState(false);

  const [customerInput, setCustomerInput] = useState<CustomerOrderInput>(() =>
    buildInitialCustomerInput(vcard)
  );
  const [formErrors, setFormErrors] = useState<OrderValidationErrors>({});
  const [submittedOrder, setSubmittedOrder] = useState<{
    record: OrderRecord;
    whatsappUrl: string;
  } | null>(null);

  const copy = PRICING_COPY[language];
  const formCopy = ORDER_FORM_COPY[language];

  const closeOrderModal = () => {
    setSelectedOrder(null);
    setShowStripeNotice(false);
    setFormErrors({});
    setSubmittedOrder(null);
  };

  useEffect(() => {
    if (!selectedOrder) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeOrderModal();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedOrder]);

  const openOrderModal = (title: string, priceLabel: string, subtitle?: string) => {
    setShowStripeNotice(false);
    setFormErrors({});
    setSubmittedOrder(null);
    setCustomerInput(buildInitialCustomerInput(vcard));
    setSelectedOrder({
      title,
      subtitle,
      priceLabel,
      currency,
    });
  };

  const handleCustomerFieldChange = (field: keyof CustomerOrderInput, value: string) => {
    setCustomerInput((prev) => ({ ...prev, [field]: value }));
    if (formErrors[field]) {
      setFormErrors((prev) => ({ ...prev, [field]: false }));
    }
  };

  const handleSubmitWhatsAppOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder) return;

    const errors = validateCustomerOrderInput(customerInput);
    if (hasValidationErrors(errors)) {
      setFormErrors(errors);
      return;
    }

    const record = createOrderRecord({
      customer: customerInput,
      offer_name: selectedOrder.title,
      offer_subtitle: selectedOrder.subtitle,
      price_label: selectedOrder.priceLabel,
      currency: selectedOrder.currency,
      vcard_url: shareUrl,
    });

    addOrder(typeof window !== 'undefined' ? window.localStorage : null, record);

    const whatsappUrl = buildMerchantOrderWhatsAppUrl(record, language);
    setSubmittedOrder({ record, whatsappUrl });
    openExternalUrlSafely(whatsappUrl);
  };

  const handleStripeClick = () => {
    if (STRIPE_CHECKOUT_URL) {
      window.location.href = STRIPE_CHECKOUT_URL;
      return;
    }
    setShowStripeNotice(true);
  };

  return (
    <section aria-labelledby="pricing-heading" className="w-full py-2">
      {/* Header + Dual Toggles */}
      <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4 mb-6">
        <div className="max-w-2xl">
          <h1
            id="pricing-heading"
            className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white text-balance"
          >
            {copy.heading}
          </h1>
          <p className="mt-1.5 text-sm text-slate-300">{copy.subheading}</p>
        </div>

        {/* Modern Segmented Switches: Currency (MAD / EUR) + Category (Digital / Physical) */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Category Switch */}
          <div
            role="tablist"
            aria-label="Catégorie d'offres"
            className="inline-flex items-center rounded-xl border border-[#2563EB]/35 bg-[#0D1424]/80 backdrop-blur-xl p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={category === 'digital'}
              onClick={() => setCategory('digital')}
              className={`min-h-[38px] rounded-lg px-3.5 py-1.5 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] ${
                category === 'digital'
                  ? 'bg-[#2563EB] text-white shadow-sm'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              {copy.tabDigital}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={category === 'physical'}
              onClick={() => setCategory('physical')}
              className={`min-h-[38px] rounded-lg px-3.5 py-1.5 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] ${
                category === 'physical'
                  ? 'bg-[#2563EB] text-white shadow-sm'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              {copy.tabPhysical}
            </button>
          </div>

          {/* Currency Switch */}
          <div
            role="group"
            aria-label="Devise"
            className="inline-flex items-center rounded-xl border border-[#D4AF37]/35 bg-[#0D1424]/80 backdrop-blur-xl p-1"
          >
            <button
              type="button"
              aria-pressed={currency === 'MAD'}
              onClick={() => setCurrency('MAD')}
              className={`min-h-[38px] rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] ${
                currency === 'MAD'
                  ? 'bg-[#D4AF37] text-[#090D16]'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              {copy.currencyMad}
            </button>
            <button
              type="button"
              aria-pressed={currency === 'EUR'}
              onClick={() => setCurrency('EUR')}
              className={`min-h-[38px] rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] ${
                currency === 'EUR'
                  ? 'bg-[#D4AF37] text-[#090D16]'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              {copy.currencyEur}
            </button>
          </div>
        </div>
      </div>

      {/* TAB 1: DIGITAL PLANS (4-column responsive grid) */}
      {category === 'digital' ? (
        <div
          data-testid="pricing-digital-grid"
          className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 lg:gap-5 items-stretch"
        >
          {DIGITAL_PLANS.map((plan) => {
            const p = plan.price[currency][language];
            const fullPriceLabel = formatPriceLabel(p);
            const isGold = plan.highlighted;

            return (
              <article
                key={plan.id}
                className={`relative overflow-hidden flex flex-col justify-between rounded-2xl backdrop-blur-xl p-5 sm:p-6 transition-transform duration-200 hover:-translate-y-0.5 ${
                  isGold
                    ? 'border border-[#D4AF37]/70 bg-[#10182C]/82 shadow-xl shadow-[#D4AF37]/10'
                    : 'border border-white/14 bg-[#0D1424]/74'
                }`}
              >
                {isGold && (
                  <ZelligeBorderFrieze className="absolute inset-x-0 top-0 text-[#D4AF37] opacity-15" />
                )}

                <div>
                  {/* Plan Title + Optional Highlight Label */}
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-display text-base font-bold tracking-wide text-white">
                      {plan.name}
                    </h2>
                    {plan.badge && (
                      <span
                        className={`text-[11px] font-semibold whitespace-nowrap shrink-0 ${
                          plan.badgeTone === 'gold'
                            ? 'text-[#F5D77F]'
                            : 'text-[#60A5FA]'
                        }`}
                      >
                        {plan.badgeTone === 'gold' ? '★ ' : ''}
                        {plan.badge[language]}
                      </span>
                    )}
                  </div>

                  {/* Price Block */}
                  <div className="mt-4 pb-4 border-b border-white/10">
                    <div className="flex items-baseline gap-1.5">
                      <span className="font-display text-2xl sm:text-3xl font-extrabold text-white tabular-nums">
                        {p.main}
                      </span>
                      {p.period && (
                        <span className="text-xs font-medium text-slate-400">
                          {p.period}
                        </span>
                      )}
                    </div>
                    <div className="mt-1 min-h-[18px] text-xs font-medium text-[#D4AF37]/90 tabular-nums">
                      {p.altNote ?? ''}
                    </div>
                  </div>

                  {/* Feature List */}
                  <ul className="mt-4 space-y-2.5 text-xs sm:text-[13px] text-slate-200">
                    {plan.features[language].map((feat, idx) => (
                      <li key={idx} className="flex items-start gap-2.5">
                        <Check
                          className={`w-4 h-4 shrink-0 mt-0.5 ${
                            isGold ? 'text-[#D4AF37]' : 'text-[#60A5FA]'
                          }`}
                        />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Action Button */}
                <div className="mt-6 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (plan.action === 'generator') {
                        onUseFree();
                      } else {
                        openOrderModal(plan.name, fullPriceLabel);
                      }
                    }}
                    className={`w-full min-h-[44px] rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] ${
                      isGold
                        ? 'bg-[#D4AF37] text-[#090D16] hover:bg-[#E2C256]'
                        : plan.id === 'studio'
                        ? 'bg-[#2563EB] text-white hover:bg-[#1D4ED8]'
                        : 'border border-white/18 bg-white/[0.06] text-white hover:bg-white/[0.12] hover:border-white/30'
                    }`}
                  >
                    {plan.cta[language]}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        /* TAB 2: PHYSICAL NFC CARDS (4-column responsive grid + trust shipping strip) */
        <div data-testid="pricing-physical-section">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 lg:gap-5 items-stretch">
            {PHYSICAL_PRODUCTS.map((product) => {
              const p = product.price[currency][language];
              const fullPriceLabel = formatPriceLabel(p);
              const isLuxury = product.highlighted;

              return (
                <article
                  key={product.id}
                  className={`relative overflow-hidden flex flex-col justify-between rounded-2xl backdrop-blur-xl p-5 transition-transform duration-200 hover:-translate-y-0.5 ${
                    isLuxury
                      ? 'border border-[#D4AF37]/70 bg-[#10182C]/82 shadow-xl shadow-[#D4AF37]/10'
                      : 'border border-white/14 bg-[#0D1424]/74'
                  }`}
                >
                  <div>
                    {/* CSS Stylized Physical Material Mockup */}
                    <PhysicalCardVisual material={product.material} />

                    {/* Product Header */}
                    <div className="mt-4 flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h2 className="font-display text-base font-bold text-white truncate">
                          {product.name[language]}
                        </h2>
                        <p className="text-xs text-slate-400 truncate">
                          {product.subtitle[language]}
                        </p>
                      </div>
                      {product.badge && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#F5D77F] whitespace-nowrap shrink-0">
                          <Sparkles className="w-3 h-3" />
                          {product.badge[language]}
                        </span>
                      )}
                    </div>

                    {/* Price */}
                    <div className="mt-3 pb-3 border-b border-white/10">
                      <span className="font-display text-2xl sm:text-3xl font-extrabold text-white tabular-nums">
                        {p.main}
                      </span>
                    </div>

                    {/* Features */}
                    <ul className="mt-3.5 space-y-2 text-xs sm:text-[13px] text-slate-200">
                      {product.features[language].map((feat, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <Check
                            className={`w-4 h-4 shrink-0 mt-0.5 ${
                              isLuxury ? 'text-[#D4AF37]' : 'text-[#60A5FA]'
                            }`}
                          />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Order CTA */}
                  <div className="mt-5 pt-2">
                    <button
                      type="button"
                      onClick={() =>
                        openOrderModal(
                          product.name[language],
                          fullPriceLabel,
                          product.subtitle[language]
                        )
                      }
                      className={`w-full min-h-[44px] rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] ${
                        isLuxury
                          ? 'bg-[#D4AF37] text-[#090D16] hover:bg-[#E2C256]'
                          : 'bg-[#2563EB] text-white hover:bg-[#1D4ED8]'
                      }`}
                    >
                      {product.cta[language]}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Reassuring Shipping / Delivery Banner */}
          <div
            data-testid="shipping-reassurance-banner"
            className="mt-5 flex items-center justify-center gap-2.5 rounded-2xl border border-[#D4AF37]/30 bg-[#0D1424]/75 backdrop-blur-xl px-5 py-3.5 text-center text-xs sm:text-sm font-medium text-slate-100"
          >
            {currency === 'MAD' ? (
              <Truck className="w-4 h-4 text-[#D4AF37] shrink-0" />
            ) : (
              <Globe className="w-4 h-4 text-[#60A5FA] shrink-0" />
            )}
            <span>{currency === 'MAD' ? copy.shippingMad : copy.shippingEur}</span>
          </div>
        </div>
      )}

      {/* Order Confirmation Modal with Required Customer Capture Form */}
      {selectedOrder && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="order-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 overflow-y-auto"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              closeOrderModal();
            }
          }}
        >
          <div className="my-auto w-full max-w-md rounded-2xl border border-[#D4AF37]/35 bg-[#0D1424] p-5 sm:p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <h2
                id="order-modal-title"
                className="font-display text-lg font-bold text-white"
              >
                {copy.modal.title}
              </h2>
              <button
                type="button"
                onClick={closeOrderModal}
                aria-label={copy.modal.close}
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-slate-400 hover:bg-white/10 hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Order Summary */}
            <div className="mt-3.5 rounded-xl border border-white/10 bg-[#090D16]/75 p-3.5 space-y-1.5">
              <div className="flex items-center justify-between gap-3 text-xs text-slate-400">
                <span>{copy.modal.selectedOffer}</span>
                <span>{copy.modal.activeCurrency}</span>
              </div>
              <div className="flex items-baseline justify-between gap-3">
                <div className="min-w-0">
                  <div className="font-display text-base font-bold text-white truncate">
                    {selectedOrder.title}
                  </div>
                  {selectedOrder.subtitle && (
                    <div className="text-xs text-slate-400 truncate">
                      {selectedOrder.subtitle}
                    </div>
                  )}
                </div>
                <div className="font-display text-base font-bold text-[#D4AF37] whitespace-nowrap tabular-nums">
                  {selectedOrder.priceLabel}
                </div>
              </div>
            </div>

            {submittedOrder ? (
              /* Post-submit Confirmation State */
              <div className="mt-4 space-y-4">
                <div
                  role="status"
                  className="rounded-xl border border-emerald-500/35 bg-emerald-950/45 p-4 text-sm text-emerald-100"
                >
                  <div className="flex items-center gap-2 font-display font-bold text-emerald-300">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>{formCopy.savedTitle}</span>
                  </div>
                  <p className="mt-1.5 text-xs text-emerald-100/90 leading-relaxed">
                    {formCopy.savedSubtitle}
                  </p>
                  <div className="mt-2.5 text-xs text-slate-300 font-mono tabular-nums">
                    {formCopy.referenceLabel}:{' '}
                    <span className="font-semibold text-white">{submittedOrder.record.id}</span>
                  </div>
                </div>

                <div className="flex flex-col gap-2.5">
                  <a
                    href={submittedOrder.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center gap-2 min-h-[46px] rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-500 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
                  >
                    <MessageCircle className="w-4 h-4 shrink-0" />
                    <span>{formCopy.reopenWhatsApp}</span>
                  </a>
                  <button
                    type="button"
                    onClick={closeOrderModal}
                    className="w-full min-h-[42px] rounded-xl border border-white/15 bg-white/[0.05] px-4 py-2 text-sm font-semibold text-slate-200 hover:bg-white/10 transition-colors"
                  >
                    {copy.modal.close}
                  </button>
                </div>
              </div>
            ) : (
              /* Required Client Details Mini-Form */
              <form onSubmit={handleSubmitWhatsAppOrder} noValidate className="mt-4 space-y-3">
                <p className="text-xs text-slate-400">{formCopy.formHint}</p>

                <div>
                  <label
                    htmlFor="order-customer-name"
                    className="block text-xs font-semibold text-slate-200 mb-1"
                  >
                    {formCopy.fullName} <span className="text-[#D4AF37]">*</span>
                  </label>
                  <input
                    id="order-customer-name"
                    type="text"
                    required
                    value={customerInput.customer_name}
                    onChange={(e) => handleCustomerFieldChange('customer_name', e.target.value)}
                    placeholder={formCopy.fullNamePlaceholder}
                    aria-invalid={Boolean(formErrors.customer_name)}
                    className={`w-full min-h-[40px] rounded-xl border bg-[#090D16]/80 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 ${
                      formErrors.customer_name
                        ? 'border-rose-500/70 focus:ring-rose-500/30'
                        : 'border-white/15 focus:border-[#D4AF37] focus:ring-[#D4AF37]/30'
                    }`}
                  />
                  {formErrors.customer_name && (
                    <p role="alert" className="mt-1 text-[11px] font-medium text-rose-400">
                      {formCopy.errName}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="order-customer-whatsapp"
                      className="block text-xs font-semibold text-slate-200 mb-1"
                    >
                      {formCopy.whatsapp} <span className="text-[#D4AF37]">*</span>
                    </label>
                    <input
                      id="order-customer-whatsapp"
                      type="tel"
                      required
                      dir="ltr"
                      value={customerInput.customer_whatsapp}
                      onChange={(e) =>
                        handleCustomerFieldChange('customer_whatsapp', e.target.value)
                      }
                      placeholder={formCopy.whatsappPlaceholder}
                      aria-invalid={Boolean(formErrors.customer_whatsapp)}
                      className={`w-full min-h-[40px] rounded-xl border bg-[#090D16]/80 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 ${
                        formErrors.customer_whatsapp
                          ? 'border-rose-500/70 focus:ring-rose-500/30'
                          : 'border-white/15 focus:border-[#D4AF37] focus:ring-[#D4AF37]/30'
                      }`}
                    />
                    {formErrors.customer_whatsapp && (
                      <p role="alert" className="mt-1 text-[11px] font-medium text-rose-400">
                        {formCopy.errWhatsapp}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="order-customer-email"
                      className="block text-xs font-semibold text-slate-200 mb-1"
                    >
                      {formCopy.email} <span className="text-[#D4AF37]">*</span>
                    </label>
                    <input
                      id="order-customer-email"
                      type="email"
                      required
                      dir="ltr"
                      value={customerInput.customer_email}
                      onChange={(e) => handleCustomerFieldChange('customer_email', e.target.value)}
                      placeholder={formCopy.emailPlaceholder}
                      aria-invalid={Boolean(formErrors.customer_email)}
                      className={`w-full min-h-[40px] rounded-xl border bg-[#090D16]/80 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 ${
                        formErrors.customer_email
                          ? 'border-rose-500/70 focus:ring-rose-500/30'
                          : 'border-white/15 focus:border-[#D4AF37] focus:ring-[#D4AF37]/30'
                      }`}
                    />
                    {formErrors.customer_email && (
                      <p role="alert" className="mt-1 text-[11px] font-medium text-rose-400">
                        {formCopy.errEmail}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="order-delivery-address"
                    className="block text-xs font-semibold text-slate-200 mb-1"
                  >
                    {formCopy.address} <span className="text-[#D4AF37]">*</span>
                  </label>
                  <input
                    id="order-delivery-address"
                    type="text"
                    required
                    value={customerInput.delivery_address}
                    onChange={(e) => handleCustomerFieldChange('delivery_address', e.target.value)}
                    placeholder={formCopy.addressPlaceholder}
                    aria-invalid={Boolean(formErrors.delivery_address)}
                    className={`w-full min-h-[40px] rounded-xl border bg-[#090D16]/80 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 ${
                      formErrors.delivery_address
                        ? 'border-rose-500/70 focus:ring-rose-500/30'
                        : 'border-white/15 focus:border-[#D4AF37] focus:ring-[#D4AF37]/30'
                    }`}
                  />
                  {formErrors.delivery_address && (
                    <p role="alert" className="mt-1 text-[11px] font-medium text-rose-400">
                      {formCopy.errAddress}
                    </p>
                  )}
                </div>

                {/* Actions */}
                <div className="pt-2 flex flex-col gap-2.5">
                  <button
                    type="submit"
                    className="w-full inline-flex items-center justify-center gap-2 min-h-[46px] rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-500 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
                  >
                    <MessageCircle className="w-4 h-4 shrink-0" />
                    <span>{copy.modal.whatsappCta}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleStripeClick}
                    className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] rounded-xl border border-[#2563EB]/45 bg-[#2563EB]/12 px-4 py-2.5 text-xs sm:text-sm font-semibold text-blue-200 hover:bg-[#2563EB]/22 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
                  >
                    <CreditCard className="w-4 h-4 shrink-0" />
                    <span>{copy.modal.stripeCta}</span>
                  </button>

                  {showStripeNotice && (
                    <p
                      role="status"
                      className="rounded-xl border border-[#D4AF37]/30 bg-[#D4AF37]/10 px-3.5 py-2.5 text-xs text-[#F5D77F]"
                    >
                      {copy.modal.stripeSoonNote}
                    </p>
                  )}
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </section>
  );
};
