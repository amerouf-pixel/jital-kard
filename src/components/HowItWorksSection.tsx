import React from 'react';
import { ArrowRight, Radio, Share2, Sparkles, UserPen } from 'lucide-react';
import type { Language } from '../types/vcard';
import { ZelligeBorderFrieze, ZelligeStarWatermark } from './ZelligeMotif';

interface HowItWorksSectionProps {
  language: Language;
  onCreateCard: () => void;
}

interface StepItem {
  number: string;
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string; 'aria-hidden'?: boolean }>;
}

interface HowItWorksCopy {
  heading: string;
  subheading: string;
  cta: string;
  steps: StepItem[];
}

const HOW_IT_WORKS_COPY: Record<Language, HowItWorksCopy> = {
  fr: {
    heading: 'Comment ça marche',
    subheading:
      'Créez, personnalisez par IA et partagez votre carte de visite digitale ou NFC en quatre étapes simples.',
    cta: 'Créer ma carte maintenant',
    steps: [
      {
        number: '01',
        title: '1. Créez votre profil',
        description:
          "Renseignez vos coordonnées, réseaux sociaux et photo en moins d'une minute.",
        icon: UserPen,
      },
      {
        number: '02',
        title: "2. Sublimez avec l'IA",
        description:
          'Générez un arrière-plan unique ou une carte futuriste grâce à notre moteur IA Gemini.',
        icon: Sparkles,
      },
      {
        number: '03',
        title: '3. Partagez instantanément',
        description:
          'Exportez votre carte (PNG, vCard .vcf), générez votre QR Code ou liez votre carte physique NFC.',
        icon: Share2,
      },
      {
        number: '04',
        title: '4. Passez au niveau Pro / NFC',
        description:
          'Commandez votre carte NFC physique (paiement à la livraison ou virement) et recevez votre lien prêt à l’emploi sur WhatsApp.',
        icon: Radio,
      },
    ],
  },
  en: {
    heading: 'How it works',
    subheading:
      'Build, elevate with Gemini AI, and share your digital or physical NFC business card in four effortless steps.',
    cta: 'Create my card now',
    steps: [
      {
        number: '01',
        title: '1. Create your profile',
        description:
          'Enter your contact details, social links, and photo in under a minute.',
        icon: UserPen,
      },
      {
        number: '02',
        title: '2. Enhance with AI',
        description:
          'Generate a unique background or futuristic card powered by our Gemini AI engine.',
        icon: Sparkles,
      },
      {
        number: '03',
        title: '3. Share instantly',
        description:
          'Export your card (PNG, .vcf vCard), generate your QR Code, or link your physical NFC card.',
        icon: Share2,
      },
      {
        number: '04',
        title: '4. Upgrade to Pro / NFC',
        description:
          'Order your physical NFC card (cash on delivery or bank transfer) and receive your ready-to-use link on WhatsApp.',
        icon: Radio,
      },
    ],
  },
  ar: {
    heading: 'كيف يعمل',
    subheading:
      'أنشئ بطاقتك الرقمية، طوّر تصميمها بالذكاء الاصطناعي وشاركها فوراً عبر QR أو NFC في أربع خطوات بسيطة.',
    cta: 'أنشئ بطاقتي الآن',
    steps: [
      {
        number: '01',
        title: '1. أنشئ ملفك الشخصي',
        description:
          'أدخل معلومات الاتصال الخاصة بك، روابطك وصورتك في أقل من دقيقة.',
        icon: UserPen,
      },
      {
        number: '02',
        title: '2. حسّن التصميم بالذكاء الاصطناعي',
        description:
          'أنشئ خلفية فريدة أو بطاقة مستقبلية بفضل محرك الذكاء الاصطناعي Gemini.',
        icon: Sparkles,
      },
      {
        number: '03',
        title: '3. شارك فوراً',
        description:
          'صدّر بطاقتك (PNG أو .vcf)، أنشئ رمز QR أو اربطها ببطاقة NFC الفعلية.',
        icon: Share2,
      },
      {
        number: '04',
        title: '4. ارتقِ إلى النسخة الاحترافية / NFC',
        description:
          'اطلب بطاقة NFC الفعلية (الدفع عند الاستلام أو تحويل بنكي) واستلم رابطك الجاهز عبر واتساب.',
        icon: Radio,
      },
    ],
  },
};

export const HowItWorksSection: React.FC<HowItWorksSectionProps> = ({
  language,
  onCreateCard,
}) => {
  const copy = HOW_IT_WORKS_COPY[language];
  const isRtl = language === 'ar';

  return (
    <section
      aria-labelledby="how-it-works-heading"
      className="relative w-full py-3 sm:py-5"
    >
      {/* Section Header */}
      <div className="mx-auto max-w-2xl text-center mb-7 sm:mb-9">
        <h1
          id="how-it-works-heading"
          className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white text-balance"
        >
          {copy.heading}
        </h1>
        <p className="mt-2 text-sm sm:text-base text-slate-300 leading-relaxed">
          {copy.subheading}
        </p>
      </div>

      {/* 4 Visual Step Cards in Responsive Glassmorphism Grid */}
      <ol
        data-testid="how-it-works-grid"
        className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 lg:gap-5 items-stretch"
      >
        {copy.steps.map((step, index) => {
          const Icon = step.icon;
          const isHighlight = index === 1 || index === 3;

          return (
            <li
              key={step.number}
              className={`relative overflow-hidden flex flex-col justify-between rounded-2xl backdrop-blur-xl p-5 sm:p-6 transition-transform duration-200 hover:-translate-y-0.5 ${
                isHighlight
                  ? 'border border-[#D4AF37]/40 bg-[#10182C]/80'
                  : 'border border-[#2563EB]/30 bg-[#0D1424]/76'
              }`}
            >
              <ZelligeBorderFrieze className="absolute inset-x-0 top-0 text-[#D4AF37] opacity-15" />
              <ZelligeStarWatermark className="absolute -bottom-8 -end-8 w-28 h-28 text-[#D4AF37]" />

              <div className="relative z-10">
                {/* Step Number in Gold + Lucide Icon */}
                <div className="flex items-center justify-between gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#2563EB]/40 bg-[#2563EB]/15 text-[#60A5FA]">
                    <Icon className="w-5 h-5" aria-hidden={true} />
                  </div>
                  <span className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#D4AF37] tabular-nums">
                    {step.number}
                  </span>
                </div>

                {/* Hairline divider */}
                <div
                  aria-hidden="true"
                  className="my-4 h-px w-full bg-gradient-to-r from-[#D4AF37]/30 via-white/10 to-transparent"
                />

                {/* Title & Description */}
                <h2 className="font-display text-base sm:text-lg font-bold text-white leading-snug">
                  {step.title}
                </h2>
                <p className="mt-2.5 text-xs sm:text-sm text-slate-300 leading-relaxed">
                  {step.description}
                </p>
              </div>
            </li>
          );
        })}
      </ol>

      {/* Bottom Primary Majorelle Blue CTA */}
      <div className="mt-8 sm:mt-10 flex justify-center">
        <button
          type="button"
          onClick={onCreateCard}
          className="inline-flex items-center justify-center gap-2.5 min-h-[48px] rounded-xl bg-[#2563EB] px-7 py-3 text-sm sm:text-base font-semibold text-white shadow-lg shadow-[#2563EB]/25 hover:bg-[#1D4ED8] transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
        >
          <span>{copy.cta}</span>
          <ArrowRight
            className={`w-4 h-4 shrink-0 ${isRtl ? 'rotate-180' : ''}`}
            aria-hidden="true"
          />
        </button>
      </div>
    </section>
  );
};
