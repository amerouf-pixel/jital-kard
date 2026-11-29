import type { Language } from '../types/vcard';

export type Currency = 'MAD' | 'EUR';
export type PricingCategory = 'digital' | 'physical';
export type PhysicalMaterial = 'pvc-classic' | 'bamboo-atlas' | 'metal-prestige' | 'google-plaque';

/**
 * Easily editable merchant configuration for JITAL-KARD orders.
 * Replace ORDER_WHATSAPP_NUMBER with your real WhatsApp Business number,
 * and paste a Stripe Payment Link into STRIPE_CHECKOUT_URL when ready.
 */
export const ORDER_WHATSAPP_NUMBER = '+212600000000';
export const STRIPE_CHECKOUT_URL = '';

export interface LocalizedPrice {
  main: string;
  period?: string;
  altNote?: string;
}

export interface DigitalPlan {
  id: 'free' | 'pro' | 'studio' | 'business';
  name: string;
  badge?: Record<Language, string>;
  badgeTone?: 'gold' | 'majorelle';
  highlighted?: boolean;
  price: Record<Currency, Record<Language, LocalizedPrice>>;
  features: Record<Language, string[]>;
  cta: Record<Language, string>;
  action: 'generator' | 'order';
}

export interface PhysicalProduct {
  id: 'kard-classic' | 'kard-atlas' | 'kard-prestige' | 'google-plaque';
  material: PhysicalMaterial;
  name: Record<Language, string>;
  subtitle: Record<Language, string>;
  badge?: Record<Language, string>;
  highlighted?: boolean;
  price: Record<Currency, Record<Language, LocalizedPrice>>;
  features: Record<Language, string[]>;
  cta: Record<Language, string>;
}

export interface PricingCopy {
  heading: string;
  subheading: string;
  currencyMad: string;
  currencyEur: string;
  tabDigital: string;
  tabPhysical: string;
  shippingMad: string;
  shippingEur: string;
  modal: {
    title: string;
    selectedOffer: string;
    activeCurrency: string;
    whatsappCta: string;
    stripeCta: string;
    stripeSoonNote: string;
    close: string;
  };
}

export const PRICING_COPY: Record<Language, PricingCopy> = {
  fr: {
    heading: 'Tarifs & Cartes NFC',
    subheading:
      'Démarrez gratuitement ou passez aux cartes NFC physiques conçues avec précision au Maroc.',
    currencyMad: 'Maroc (MAD)',
    currencyEur: 'International (EUR)',
    tabDigital: 'Offres Digitales',
    tabPhysical: 'Cartes Physiques NFC',
    shippingMad: 'Livraison 24–48h & Paiement à la livraison au Maroc',
    shippingEur: 'Expédition internationale & Paiement sécurisé',
    modal: {
      title: 'Finaliser votre commande',
      selectedOffer: 'Offre sélectionnée',
      activeCurrency: 'Tarif',
      whatsappCta: 'Commander sur WhatsApp',
      stripeCta: 'Paiement en ligne (Bientôt / Lien Stripe)',
      stripeSoonNote:
        'Le paiement en ligne Stripe sera activé prochainement. Commandez dès maintenant en 1 clic sur WhatsApp.',
      close: 'Fermer',
    },
  },
  en: {
    heading: 'Pricing & NFC Cards',
    subheading:
      'Start free online or upgrade to precision-crafted physical NFC cards with instant sharing.',
    currencyMad: 'Morocco (MAD)',
    currencyEur: 'International (EUR)',
    tabDigital: 'Digital Plans',
    tabPhysical: 'Physical NFC Cards',
    shippingMad: '24–48h Delivery & Cash on Delivery in Morocco',
    shippingEur: 'Worldwide Shipping & Secure Checkout',
    modal: {
      title: 'Complete your order',
      selectedOffer: 'Selected offer',
      activeCurrency: 'Price',
      whatsappCta: 'Order on WhatsApp',
      stripeCta: 'Online Payment (Soon / Stripe Link)',
      stripeSoonNote:
        'Online Stripe checkout is coming soon. Place your order right now in one click via WhatsApp.',
      close: 'Close',
    },
  },
  ar: {
    heading: 'الأسعار وبطاقات NFC',
    subheading:
      'ابدأ مجاناً عبر الإنترنت أو اختر بطاقات NFC الفعلية المصممة بدقة عالية للمشاركة الفورية.',
    currencyMad: 'المغرب (MAD)',
    currencyEur: 'دولي (EUR)',
    tabDigital: 'الباقات الرقمية',
    tabPhysical: 'بطاقات NFC الفعلية',
    shippingMad: 'توصيل خلال 24–48 ساعة والدفع عند الاستلام في المغرب',
    shippingEur: 'شحن دولي سريع ودفع إلكتروني آمن',
    modal: {
      title: 'إتمام الطلب',
      selectedOffer: 'العرض المختار',
      activeCurrency: 'السعر',
      whatsappCta: 'الطلب عبر واتساب',
      stripeCta: 'الدفع الإلكتروني (قريباً / رابط Stripe)',
      stripeSoonNote:
        'الدفع الإلكتروني عبر Stripe سيتوفر قريباً. يمكنك إتمام طلبك الآن بنقرة واحدة عبر واتساب.',
      close: 'إغلاق',
    },
  },
};

export const DIGITAL_PLANS: DigitalPlan[] = [
  {
    id: 'free',
    name: 'JITAL FREE',
    price: {
      MAD: {
        fr: { main: '0 DH' },
        en: { main: '0 DH' },
        ar: { main: '0 درهم' },
      },
      EUR: {
        fr: { main: '0 €' },
        en: { main: '€0' },
        ar: { main: '0 €' },
      },
    },
    features: {
      fr: [
        '1 VCard digitale complète',
        '3 générations IA / jour',
        'Export contact .vcf (iOS & Android)',
        'QR Code dynamique inclus',
        'Bouton WhatsApp Direct',
      ],
      en: [
        '1 complete digital VCard',
        '3 AI generations / day',
        '.vcf contact export (iOS & Android)',
        'Dynamic QR Code included',
        'Direct WhatsApp button',
      ],
      ar: [
        'بطاقة VCard رقمية متكاملة',
        '3 عمليات توليد بالذكاء الاصطناعي يومياً',
        'تصدير جهة اتصال .vcf (iOS و Android)',
        'رمز QR ديناميكي مدمج',
        'زر واتساب مباشر',
      ],
    },
    cta: {
      fr: 'Utiliser gratuitement',
      en: 'Use for free',
      ar: 'استخدم مجاناً',
    },
    action: 'generator',
  },
  {
    id: 'pro',
    name: 'JITAL PRO',
    badge: {
      fr: 'Populaire',
      en: 'Popular',
      ar: 'الأكثر طلباً',
    },
    badgeTone: 'gold',
    highlighted: true,
    price: {
      MAD: {
        fr: { main: '49 DH', period: '/mois', altNote: 'ou 390 DH/an' },
        en: { main: '49 DH', period: '/mo', altNote: 'or 390 DH/year' },
        ar: { main: '49 درهم', period: '/شهر', altNote: 'أو 390 درهم/سنة' },
      },
      EUR: {
        fr: { main: '4,90 €', period: '/mois', altNote: 'ou 39 €/an' },
        en: { main: '€4.90', period: '/mo', altNote: 'or €39/year' },
        ar: { main: '4.90 €', period: '/شهر', altNote: 'أو 39 €/سنة' },
      },
    },
    features: {
      fr: [
        'Générations IA avancées',
        'Suppression du logo JITAL-KARD',
        'Lien personnalisé dédié',
        'Statistiques de scans en direct',
        'Encodage Web NFC intégré',
        'Compatible Google & Apple Wallet',
      ],
      en: [
        'Advanced AI image generations',
        'Remove JITAL-KARD branding',
        'Custom personalized link',
        'Live scan analytics',
        'Built-in Web NFC encoding',
        'Google & Apple Wallet ready',
      ],
      ar: [
        'توليد متقدم بالذكاء الاصطناعي',
        'إزالة شعار JITAL-KARD',
        'رابط مخصص باسمك',
        'إحصائيات المسح والمشاهدات',
        'برمجة Web NFC مباشرة',
        'متوافق مع Google و Apple Wallet',
      ],
    },
    cta: {
      fr: 'Passer en Pro',
      en: 'Upgrade to Pro',
      ar: 'الترقية إلى Pro',
    },
    action: 'order',
  },
  {
    id: 'studio',
    name: 'JITAL STUDIO',
    badge: {
      fr: 'Sans abonnement',
      en: 'No subscription',
      ar: 'بدون اشتراك',
    },
    badgeTone: 'majorelle',
    price: {
      MAD: {
        fr: { main: '249 DH', period: 'à vie' },
        en: { main: '249 DH', period: 'lifetime' },
        ar: { main: '249 درهم', period: 'مدى الحياة' },
      },
      EUR: {
        fr: { main: '29 €', period: 'à vie' },
        en: { main: '€29', period: 'lifetime' },
        ar: { main: '29 €', period: 'مدى الحياة' },
      },
    },
    features: {
      fr: [
        'Paiement unique, sans renouvellement',
        'Profil professionnel complet',
        '20 crédits IA inclus',
        'Lien personnalisé à vie',
        'Exports PNG & .vcf HD à vie',
      ],
      en: [
        'One-time payment, zero renewal',
        'Complete professional profile',
        '20 AI generation credits included',
        'Lifetime custom link',
        'Lifetime HD PNG & .vcf exports',
      ],
      ar: [
        'دفعة واحدة بدون تجديد',
        'ملف مهني متكامل',
        '20 رصيد ذكاء اصطناعي مشمول',
        'رابط مخصص مدى الحياة',
        'تصدير HD لملفات PNG و .vcf مدى الحياة',
      ],
    },
    cta: {
      fr: 'Acheter à vie',
      en: 'Buy lifetime',
      ar: 'شراء مدى الحياة',
    },
    action: 'order',
  },
  {
    id: 'business',
    name: 'JITAL BUSINESS',
    price: {
      MAD: {
        fr: { main: 'Dès 190 DH', period: '/mois', altNote: '5 profils inclus' },
        en: { main: 'From 190 DH', period: '/mo', altNote: '5 team profiles' },
        ar: { main: 'ابتداءً من 190 درهم', period: '/شهر', altNote: '5 ملفات للفريق' },
      },
      EUR: {
        fr: { main: 'Dès 19 €', period: '/mois', altNote: '5 profils inclus' },
        en: { main: 'From €19', period: '/mo', altNote: '5 team profiles' },
        ar: { main: 'ابتداءً من 19 €', period: '/شهر', altNote: '5 ملفات للفريق' },
      },
    },
    features: {
      fr: [
        'Dashboard équipe dédié',
        'Gestion centralisée des collaborateurs',
        'Capture automatique de prospects',
        'Export CRM (CSV / HubSpot / Salesforce)',
      ],
      en: [
        'Dedicated team dashboard',
        'Centralized employee management',
        'Lead capture form built in',
        'CRM export (CSV / HubSpot / Salesforce)',
      ],
      ar: [
        'لوحة تحكم خاصة بالفريق',
        'إدارة مركزية لبطاقات الموظفين',
        'التقاط بيانات العملاء المحتملين',
        'تصدير مباشر نحو أنظمة CRM',
      ],
    },
    cta: {
      fr: 'Demander un devis',
      en: 'Request a quote',
      ar: 'طلب عرض سعر',
    },
    action: 'order',
  },
];

export const PHYSICAL_PRODUCTS: PhysicalProduct[] = [
  {
    id: 'kard-classic',
    material: 'pvc-classic',
    name: {
      fr: 'KARD Classic',
      en: 'KARD Classic',
      ar: 'KARD Classic',
    },
    subtitle: {
      fr: 'PVC Noir Mat / Bleu Majorelle',
      en: 'Matte Black / Majorelle Blue PVC',
      ar: 'PVC أسود مطفي / أزرق ماجوريل',
    },
    price: {
      MAD: {
        fr: { main: '199 DH' },
        en: { main: '199 DH' },
        ar: { main: '199 درهم' },
      },
      EUR: {
        fr: { main: '29 €' },
        en: { main: '€29' },
        ar: { main: '29 €' },
      },
    },
    features: {
      fr: [
        'Puce NFC NTAG215 haute réactivité',
        'QR Code imprimé au dos',
        'Profil JITAL PRO inclus',
      ],
      en: [
        'High-speed NTAG215 NFC chip',
        'Backside QR Code included',
        'JITAL PRO digital profile included',
      ],
      ar: [
        'شريحة NTAG215 عالية الاستجابة',
        'رمز QR مطبوع في الخلف',
        'ملف JITAL PRO الرقمي مشمول',
      ],
    },
    cta: {
      fr: 'Commander',
      en: 'Order now',
      ar: 'اطلب الآن',
    },
  },
  {
    id: 'kard-atlas',
    material: 'bamboo-atlas',
    name: {
      fr: 'KARD Atlas',
      en: 'KARD Atlas',
      ar: 'KARD Atlas',
    },
    subtitle: {
      fr: 'Bambou gravé',
      en: 'Laser-Engraved Bamboo',
      ar: 'خشب الخيزران المحفور بالليزر',
    },
    price: {
      MAD: {
        fr: { main: '299 DH' },
        en: { main: '299 DH' },
        ar: { main: '299 درهم' },
      },
      EUR: {
        fr: { main: '39 €' },
        en: { main: '€39' },
        ar: { main: '39 €' },
      },
    },
    features: {
      fr: [
        'Bambou naturel écologique',
        'Gravure laser haute précision',
        'Puce NTAG215 & profil Pro inclus',
      ],
      en: [
        'Eco-friendly natural bamboo',
        'High-precision laser engraving',
        'NTAG215 chip & Pro profile included',
      ],
      ar: [
        'خيزران طبيعي صديق للبيئة',
        'حفر بالليزر عالي الدقة',
        'شريحة NTAG215 وملف Pro مشمول',
      ],
    },
    cta: {
      fr: 'Commander',
      en: 'Order now',
      ar: 'اطلب الآن',
    },
  },
  {
    id: 'kard-prestige',
    material: 'metal-prestige',
    name: {
      fr: 'KARD Prestige',
      en: 'KARD Prestige',
      ar: 'KARD Prestige',
    },
    subtitle: {
      fr: 'Métal Noir & Or',
      en: 'Brushed Black & Gold Metal',
      ar: 'معدن أسود مصقول وذهبي',
    },
    badge: {
      fr: 'Luxe',
      en: 'Luxury',
      ar: 'فاخرة',
    },
    highlighted: true,
    price: {
      MAD: {
        fr: { main: '499 DH' },
        en: { main: '499 DH' },
        ar: { main: '499 درهم' },
      },
      EUR: {
        fr: { main: '69 €' },
        en: { main: '€69' },
        ar: { main: '69 €' },
      },
    },
    features: {
      fr: [
        'Finition métal brossé haut de gamme',
        'Gravure laser or inaltérable',
        'Coffret cadeau & profil Pro inclus',
      ],
      en: [
        'Premium brushed metal finish',
        'Permanent gold laser engraving',
        'Gift box & Pro profile included',
      ],
      ar: [
        'معدن مصقول فاخر عالي المتانة',
        'حفر ليزر ذهبي دائم',
        'علبة فاخرة وملف Pro مشمول',
      ],
    },
    cta: {
      fr: 'Commander',
      en: 'Order now',
      ar: 'اطلب الآن',
    },
  },
  {
    id: 'google-plaque',
    material: 'google-plaque',
    name: {
      fr: 'Plaque Avis Google NFC',
      en: 'Google Reviews NFC Stand',
      ar: 'لوحة تقييمات جوجل NFC',
    },
    subtitle: {
      fr: 'Comptoir NFC & QR Code',
      en: 'Countertop NFC & QR Stand',
      ar: 'ستاند طاولة بتقنية NFC و QR',
    },
    price: {
      MAD: {
        fr: { main: '249 DH' },
        en: { main: '249 DH' },
        ar: { main: '249 درهم' },
      },
      EUR: {
        fr: { main: '35 €' },
        en: { main: '€35' },
        ar: { main: '35 €' },
      },
    },
    features: {
      fr: [
        'Idéal pour commerces, cafés, restaurants et cabinets',
        'Boost instantané de vos avis Google 5★',
        'Sans abonnement — lien direct vers votre fiche',
      ],
      en: [
        'Ideal for shops, cafés, restaurants & clinics',
        'Instant boost for 5★ Google reviews',
        'No subscription — links straight to your listing',
      ],
      ar: [
        'مثالية للمتاجر، المقاهي، المطاعم والعيادات',
        'زيادة فورية لتقييمات جوجل 5★',
        'بدون اشتراك — ربط مباشر بصفحتك',
      ],
    },
    cta: {
      fr: 'Commander',
      en: 'Order now',
      ar: 'اطلب الآن',
    },
  },
];

export function formatPriceLabel(price: LocalizedPrice): string {
  const base = price.period ? `${price.main} ${price.period}` : price.main;
  return price.altNote ? `${base} (${price.altNote})` : base;
}

export function buildOrderWhatsAppUrl(
  offerName: string,
  priceLabel: string,
  currency: Currency,
  language: Language,
  merchantPhone = ORDER_WHATSAPP_NUMBER
): string {
  const digits = merchantPhone.replace(/\D/g, '');
  const textByLang: Record<Language, string> = {
    fr: `Bonjour JITAL-KARD, je souhaite commander l'offre : ${offerName} (${priceLabel} — ${currency}).`,
    en: `Hello JITAL-KARD, I would like to order: ${offerName} (${priceLabel} — ${currency}).`,
    ar: `مرحباً JITAL-KARD، أرغب في طلب العرض التالي: ${offerName} (${priceLabel} — ${currency}).`,
  };
  return `https://wa.me/${digits}?text=${encodeURIComponent(textByLang[language])}`;
}
