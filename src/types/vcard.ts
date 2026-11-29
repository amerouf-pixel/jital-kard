export type Language = 'fr' | 'en' | 'ar';

export type ToolTab = 'vcard' | 'how-it-works' | 'pricing' | 'qrcode' | 'signature';

export type PreviewMode = 'interactive' | 'futuristic';

export type CardStyleId =
  | 'luxe-maroc'
  | 'minimaliste'
  | 'degrade-moderne'
  | 'geometrique'
  | 'neon-cyberpunk'
  | 'nature';

export interface BrandPalettePreset {
  id: string;
  label: Record<Language, string>;
  promptColors: string;
  primary: string;
  accent: string;
  surface: string;
}

export interface CardStyleOption {
  id: CardStyleId;
  label: Record<Language, string>;
  gradientCss: string;
  accentOverlayCss: string;
}

export interface VCardData {
  firstName: string;
  lastName: string;
  jobTitle: string;
  company: string;
  phone: string;
  email: string;
  address: string;
  photoBase64: string | null;
  paletteId: string;
  customColors: string;
  primaryColor: string;
  accentColor: string;
  style: CardStyleId;
}

export const BRAND_PALETTES: BrandPalettePreset[] = [
  {
    id: 'majorelle-gold',
    label: {
      fr: 'Bleu Majorelle & Or',
      en: 'Majorelle Blue & Gold',
      ar: 'أزرق ماجوريل وذهبي',
    },
    promptColors: 'Majorelle Blue (#2563EB) and 24k Atlas Gold (#D4AF37)',
    primary: '#2563EB',
    accent: '#D4AF37',
    surface: '#0B132B',
  },
  {
    id: 'obsidian-emerald',
    label: {
      fr: 'Noir & Émeraude',
      en: 'Obsidian & Emerald',
      ar: 'أسود وزمردي',
    },
    promptColors: 'Deep Obsidian Black (#090D16) and Imperial Emerald (#10B981)',
    primary: '#10B981',
    accent: '#D4AF37',
    surface: '#071715',
  },
  {
    id: 'atlas-copper',
    label: {
      fr: 'Nuit Atlas & Cuivre',
      en: 'Atlas Night & Copper',
      ar: 'ليل الأطلس ونحاسي',
    },
    promptColors: 'Deep Indigo Night (#1E1B4B) and Warm Burnished Copper Gold (#F59E0B)',
    primary: '#C2410C',
    accent: '#F59E0B',
    surface: '#160E12',
  },
  {
    id: 'sapphire-platinum',
    label: {
      fr: 'Saphir & Platine',
      en: 'Sapphire & Platinum',
      ar: 'ياقوتي وبلاتيني',
    },
    promptColors: 'Royal Sapphire Blue (#1D4ED8) and Brushed Platinum Silver (#CBD5E1)',
    primary: '#3B82F6',
    accent: '#E2E8F0',
    surface: '#0A1224',
  },
  {
    id: 'royal-burgundy',
    label: {
      fr: 'Grenat Royal & Or',
      en: 'Royal Garnet & Gold',
      ar: 'عنابي ملكي وذهبي',
    },
    promptColors: 'Deep Moroccan Garnet (#881337) and Champagne Gold (#E5C158)',
    primary: '#BE123C',
    accent: '#E5C158',
    surface: '#170910',
  },
];

export const CARD_STYLES: CardStyleOption[] = [
  {
    id: 'luxe-maroc',
    label: {
      fr: 'Luxe Maroc / Atlas',
      en: 'Moroccan Luxury / Atlas',
      ar: 'فخامة مغربية / أطلس',
    },
    gradientCss: 'linear-gradient(135deg, #090D16 0%, #101A35 55%, #1A1410 100%)',
    accentOverlayCss:
      'radial-gradient(circle at 88% 18%, rgba(212, 175, 55, 0.24), transparent 48%), radial-gradient(circle at 12% 88%, rgba(37, 99, 235, 0.28), transparent 52%)',
  },
  {
    id: 'minimaliste',
    label: {
      fr: 'Minimaliste',
      en: 'Minimalist',
      ar: 'بسيط وعصري',
    },
    gradientCss: 'linear-gradient(145deg, #0B0F19 0%, #121826 100%)',
    accentOverlayCss:
      'radial-gradient(circle at 85% 20%, rgba(255, 255, 255, 0.08), transparent 45%)',
  },
  {
    id: 'degrade-moderne',
    label: {
      fr: 'Dégradé Moderne',
      en: 'Modern Gradient',
      ar: 'تدرج حديث',
    },
    gradientCss: 'linear-gradient(125deg, #0A1024 0%, #162447 48%, #1E1B3A 100%)',
    accentOverlayCss:
      'radial-gradient(ellipse at 20% 20%, rgba(37, 99, 235, 0.34), transparent 55%), radial-gradient(ellipse at 85% 80%, rgba(212, 175, 55, 0.22), transparent 50%)',
  },
  {
    id: 'geometrique',
    label: {
      fr: 'Géométrique',
      en: 'Geometric',
      ar: 'هندسي',
    },
    gradientCss: 'linear-gradient(135deg, #0A0F1D 0%, #131D33 50%, #090E18 100%)',
    accentOverlayCss:
      'repeating-linear-gradient(45deg, rgba(212, 175, 55, 0.04) 0px, rgba(212, 175, 55, 0.04) 1px, transparent 1px, transparent 22px)',
  },
  {
    id: 'neon-cyberpunk',
    label: {
      fr: 'Néon Cyberpunk',
      en: 'Neon Cyberpunk',
      ar: 'نيون مستقبلي',
    },
    gradientCss: 'linear-gradient(135deg, #070914 0%, #11112B 52%, #081526 100%)',
    accentOverlayCss:
      'radial-gradient(circle at 90% 15%, rgba(56, 189, 248, 0.28), transparent 42%), radial-gradient(circle at 10% 85%, rgba(168, 85, 247, 0.22), transparent 48%)',
  },
  {
    id: 'nature',
    label: {
      fr: 'Nature',
      en: 'Nature',
      ar: 'طبيعي',
    },
    gradientCss: 'linear-gradient(135deg, #071311 0%, #0F231E 54%, #171A12 100%)',
    accentOverlayCss:
      'radial-gradient(circle at 82% 22%, rgba(16, 185, 129, 0.24), transparent 48%), radial-gradient(circle at 18% 82%, rgba(212, 175, 55, 0.16), transparent 52%)',
  },
];

export const DEFAULT_VCARD_DATA: VCardData = {
  firstName: '',
  lastName: '',
  jobTitle: '',
  company: '',
  phone: '',
  email: '',
  address: '',
  photoBase64: null,
  paletteId: 'majorelle-gold',
  customColors: 'Bleu Majorelle & Or',
  primaryColor: '#2563EB',
  accentColor: '#D4AF37',
  style: 'luxe-maroc',
};
