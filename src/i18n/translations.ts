import type { Language } from '../types/vcard';

export interface Translations {
  brandName: string;
  nav: {
    vcard: string;
    howItWorks: string;
    pricing: string;
    qrcodePro: string;
    emailSignature: string;
    comingSoon: string;
  };
  pwa: {
    installApp: string;
    installIos: string;
    iosModalTitle: string;
    iosStep1: string;
    iosStep2: string;
    close: string;
    offlineBanner: string;
  };
  form: {
    sectionTitle: string;
    sectionSubtitle: string;
    photoLabel: string;
    photoUpload: string;
    photoChange: string;
    photoRemove: string;
    photoHint: string;
    firstName: string;
    firstNamePlaceholder: string;
    lastName: string;
    lastNamePlaceholder: string;
    jobTitle: string;
    jobTitlePlaceholder: string;
    company: string;
    companyOptional: string;
    companyPlaceholder: string;
    phone: string;
    phonePlaceholder: string;
    email: string;
    emailPlaceholder: string;
    address: string;
    addressPlaceholder: string;
    mapsAutoHint: string;
    brandColors: string;
    customColorsPlaceholder: string;
    styleLabel: string;
    resetDemo: string;
  };
  preview: {
    heading: string;
    modeInteractive: string;
    modeFuturistic: string;
    whatsappDirect: string;
    openMaps: string;
    resetAiBg: string;
    sharedBannerTitle: string;
    sharedBannerAction: string;
    placeholderFullName: string;
    placeholderInitials: string;
  };
  ai: {
    sectionTitle: string;
    creditsLabel: string;
    creditsPerDay: string;
    creditsExhausted: string;
    btnBackgrounds: string;
    btnBackgroundsLoading: string;
    btnFuturistic: string;
    btnFuturisticLoading: string;
    variantsTitle: string;
    variantLabel: string;
    activeLabel: string;
    photoRequiredError: string;
    nameRequiredError: string;
    networkError: string;
  };
  exports: {
    downloadPng: string;
    downloadingPng: string;
    saveVcf: string;
    qrCode: string;
    encodeNfc: string;
    encodingNfc: string;
    copyNfcLink: string;
    copiedNfcLink: string;
    nfcSuccess: string;
    nfcReadyPrompt: string;
    nfcError: string;
    nfcHelpTrigger: string;
    nfcHelpTitle: string;
    nfcHelpBody: string;
    nfcStep1: string;
    nfcStep2: string;
    nfcStep3: string;
  };
  qrModal: {
    title: string;
    subtitle: string;
    tabVcard: string;
    tabLink: string;
    downloadQr: string;
    close: string;
  };
  comingSoonPanel: {
    qrTitle: string;
    qrDescription: string;
    sigTitle: string;
    sigDescription: string;
    backToVcard: string;
  };
  footer: {
    line1Label: string;
    line2Label: string;
    madeInMorocco: string;
    nfc: string;
    ios: string;
    android: string;
    whatsapp: string;
    gemini: string;
    qr: string;
    ssl: string;
  };
}

export const TRANSLATIONS: Record<Language, Translations> = {
  fr: {
    brandName: 'JITAL-KARD',
    nav: {
      vcard: 'Générateur VCard',
      howItWorks: 'Comment ça marche',
      pricing: 'Tarifs & Cartes NFC',
      qrcodePro: 'QR Code Pro',
      emailSignature: 'Signature Mail',
      comingSoon: 'Bientôt',
    },
    pwa: {
      installApp: 'Installer',
      installIos: 'Installer sur iOS',
      iosModalTitle: 'Installer sur iPhone / iPad',
      iosStep1: 'Touchez le bouton Partager dans la barre Safari.',
      iosStep2: 'Sélectionnez « Sur l’écran d’accueil ».',
      close: 'Fermer',
      offlineBanner: 'Mode hors ligne — les outils locaux restent actifs.',
    },
    form: {
      sectionTitle: 'Identité & Design de la VCard',
      sectionSubtitle: 'Aperçu instantané, lien Google Maps et WhatsApp générés automatiquement.',
      photoLabel: 'Photo de profil',
      photoUpload: 'Importer une photo',
      photoChange: 'Remplacer',
      photoRemove: 'Retirer',
      photoHint: 'Recadrage circulaire automatique (PNG / JPG)',
      firstName: 'Prénom',
      firstNamePlaceholder: 'Prénom',
      lastName: 'Nom',
      lastNamePlaceholder: 'Nom',
      jobTitle: 'Métier / Titre',
      jobTitlePlaceholder: 'Votre fonction / métier',
      company: 'Entreprise',
      companyOptional: 'optionnel',
      companyPlaceholder: 'Votre entreprise',
      phone: 'Téléphone / WhatsApp',
      phonePlaceholder: '+212 6 00 00 00 00',
      email: 'Email',
      emailPlaceholder: 'contact@votre-domaine.com',
      address: 'Adresse postale',
      addressPlaceholder: 'Votre ville / adresse',
      mapsAutoHint: 'Génère un lien cliquable Google Maps sur la carte',
      brandColors: 'Couleurs de marque',
      customColorsPlaceholder: 'Ex. Bleu Majorelle & Or, Noir & Émeraude...',
      styleLabel: 'Direction artistique',
      resetDemo: 'Réinitialiser',
    },
    preview: {
      heading: 'Aperçu temps réel',
      modeInteractive: 'Mode 1 · Carte Interactive',
      modeFuturistic: 'Mode 2 · Carte Futuriste IA',
      whatsappDirect: 'WhatsApp Direct',
      openMaps: 'Google Maps',
      resetAiBg: 'Fond d’origine',
      sharedBannerTitle: 'Vous consultez une VCard partagée via JITAL-KARD',
      sharedBannerAction: 'Créer ma VCard',
      placeholderFullName: 'Prénom Nom',
      placeholderInitials: 'PN',
    },
    ai: {
      sectionTitle: 'Double Moteur IA Gemini',
      creditsLabel: 'Crédits aujourd’hui',
      creditsPerDay: 'gratuits / jour',
      creditsExhausted: 'Vos 5 générations gratuites du jour sont épuisées. Revenez demain !',
      btnBackgrounds: 'Générer le fond IA (2 variantes)',
      btnBackgroundsLoading: 'Création des 2 variantes IA…',
      btnFuturistic: 'Carte Futuriste (Photo incrustée par IA)',
      btnFuturisticLoading: 'Incrustation holographique IA…',
      variantsTitle: 'Choisissez votre variante de fond',
      variantLabel: 'Variante',
      activeLabel: 'Appliquée',
      photoRequiredError:
        'Importez d’abord une photo de profil dans le formulaire pour utiliser la Carte Futuriste IA.',
      nameRequiredError: 'Veuillez renseigner au moins un prénom ou un nom.',
      networkError: 'Impossible de contacter le moteur IA. Vérifiez votre connexion et réessayez.',
    },
    exports: {
      downloadPng: 'Télécharger la carte (PNG)',
      downloadingPng: 'Export PNG…',
      saveVcf: 'Enregistrer le contact (.vcf)',
      qrCode: 'QR Code',
      encodeNfc: 'Encoder sur une carte NFC',
      encodingNfc: 'Approchez votre carte NFC…',
      copyNfcLink: 'Copier le lien pour NFC',
      copiedNfcLink: 'Lien NFC copié',
      nfcSuccess: 'Lien VCard encodé avec succès sur la puce NFC !',
      nfcReadyPrompt: 'Approchez votre carte ou tag NFC au dos de votre téléphone.',
      nfcError: 'Échec de l’écriture NFC. Vérifiez que le NFC est activé et réessayez.',
      nfcHelpTrigger: 'Comment encoder avec NFC Tools ?',
      nfcHelpTitle: 'Encoder sur iPhone ou PC avec NFC Tools',
      nfcHelpBody:
        'Web NFC est exclusif à Android Chrome. Sur iPhone ou ordinateur, utilisez l’application gratuite NFC Tools :',
      nfcStep1: 'Cliquez sur « Copier le lien pour NFC ».',
      nfcStep2: 'Ouvrez NFC Tools → Écrire → Ajouter un enregistrement → URL / URI.',
      nfcStep3: 'Collez le lien, appuyez sur Écrire et approchez votre carte NFC.',
    },
    qrModal: {
      title: 'QR Code Dynamique',
      subtitle: 'Scannez directement avec iOS ou Android pour ajouter le contact.',
      tabVcard: 'Contact vCard 4.0',
      tabLink: 'Lien Web / NFC',
      downloadQr: 'Télécharger le QR (PNG)',
      close: 'Fermer',
    },
    comingSoonPanel: {
      qrTitle: 'QR Code Pro — Bientôt disponible',
      qrDescription:
        'Créez des QR Codes vectoriels haute précision avec logo central, couleurs de marque et suivi dynamique.',
      sigTitle: 'Signature Mail — Bientôt disponible',
      sigDescription:
        'Générez des signatures HTML professionnelles compatibles Gmail, Outlook et Apple Mail en un clic.',
      backToVcard: 'Retour au Générateur VCard',
    },
    footer: {
      line1Label: 'Compatibilité & Technologies',
      line2Label: 'Écosystème & Inspiration Maroc',
      madeInMorocco: 'Conçu au Maroc ★',
      nfc: 'NFC Sans Contact',
      ios: 'Apple iOS',
      android: 'Android',
      whatsapp: 'WhatsApp',
      gemini: 'Google Gemini AI',
      qr: 'QR Code',
      ssl: 'SSL',
    },
  },

  en: {
    brandName: 'JITAL-KARD',
    nav: {
      vcard: 'VCard Generator',
      howItWorks: 'How it works',
      pricing: 'Pricing & NFC Cards',
      qrcodePro: 'QR Code Pro',
      emailSignature: 'Email Signature',
      comingSoon: 'Soon',
    },
    pwa: {
      installApp: 'Install App',
      installIos: 'Install on iOS',
      iosModalTitle: 'Install on iPhone / iPad',
      iosStep1: 'Tap the Share button in the Safari toolbar.',
      iosStep2: 'Scroll down and tap "Add to Home Screen".',
      close: 'Close',
      offlineBanner: 'Offline mode — local export tools remain active.',
    },
    form: {
      sectionTitle: 'VCard Identity & Design',
      sectionSubtitle: 'Live preview with automatic Google Maps and WhatsApp links.',
      photoLabel: 'Profile photo',
      photoUpload: 'Upload photo',
      photoChange: 'Replace',
      photoRemove: 'Remove',
      photoHint: 'Auto circular crop (PNG / JPG)',
      firstName: 'First name',
      firstNamePlaceholder: 'First Name',
      lastName: 'Last name',
      lastNamePlaceholder: 'Last Name',
      jobTitle: 'Role / Title',
      jobTitlePlaceholder: 'Your role / job title',
      company: 'Company',
      companyOptional: 'optional',
      companyPlaceholder: 'Your company',
      phone: 'Phone / WhatsApp',
      phonePlaceholder: '+212 6 00 00 00 00',
      email: 'Email',
      emailPlaceholder: 'contact@your-domain.com',
      address: 'Postal address',
      addressPlaceholder: 'Your city / address',
      mapsAutoHint: 'Automatically creates a clickable Google Maps link',
      brandColors: 'Brand colors',
      customColorsPlaceholder: 'e.g. Majorelle Blue & Gold, Obsidian & Emerald...',
      styleLabel: 'Visual style',
      resetDemo: 'Reset',
    },
    preview: {
      heading: 'Live preview',
      modeInteractive: 'Mode 1 · Interactive Card',
      modeFuturistic: 'Mode 2 · AI Futuristic Card',
      whatsappDirect: 'WhatsApp Direct',
      openMaps: 'Google Maps',
      resetAiBg: 'Default backdrop',
      sharedBannerTitle: 'Viewing a shared JITAL-KARD digital VCard',
      sharedBannerAction: 'Create my VCard',
      placeholderFullName: 'First Name Last Name',
      placeholderInitials: 'FL',
    },
    ai: {
      sectionTitle: 'Gemini Dual AI Engine',
      creditsLabel: 'Credits today',
      creditsPerDay: 'free / day',
      creditsExhausted: 'All 5 daily free AI generations have been used. Come back tomorrow!',
      btnBackgrounds: 'Generate AI Backdrop (2 variants)',
      btnBackgroundsLoading: 'Generating 2 AI variants…',
      btnFuturistic: 'Futuristic Card (AI Embedded Photo)',
      btnFuturisticLoading: 'Crafting holographic AI card…',
      variantsTitle: 'Select your preferred AI backdrop',
      variantLabel: 'Variant',
      activeLabel: 'Active',
      photoRequiredError:
        'Please upload a profile photo first to generate the AI Futuristic Card.',
      nameRequiredError: 'Please enter at least a first or last name.',
      networkError: 'Could not reach the AI engine. Please check your connection and try again.',
    },
    exports: {
      downloadPng: 'Download card (PNG)',
      downloadingPng: 'Exporting PNG…',
      saveVcf: 'Save contact (.vcf)',
      qrCode: 'QR Code',
      encodeNfc: 'Encode onto NFC card',
      encodingNfc: 'Hold your NFC card near the phone…',
      copyNfcLink: 'Copy link for NFC',
      copiedNfcLink: 'NFC link copied',
      nfcSuccess: 'VCard link successfully encoded onto your NFC tag!',
      nfcReadyPrompt: 'Hold your NFC card or tag against the back of your device.',
      nfcError: 'NFC encoding failed. Ensure NFC is enabled and try again.',
      nfcHelpTrigger: 'How to write with NFC Tools?',
      nfcHelpTitle: 'Encode on iPhone or Desktop using NFC Tools',
      nfcHelpBody:
        'Web NFC is supported on Android Chrome. On iPhone or PC, use the free NFC Tools app:',
      nfcStep1: 'Click "Copy link for NFC".',
      nfcStep2: 'Open NFC Tools → Write → Add a record → URL / URI.',
      nfcStep3: 'Paste the link, tap Write, and tap your NFC card.',
    },
    qrModal: {
      title: 'Dynamic QR Code',
      subtitle: 'Scan with any iOS or Android camera to add the contact instantly.',
      tabVcard: 'vCard 4.0 Contact',
      tabLink: 'Web / NFC Link',
      downloadQr: 'Download QR (PNG)',
      close: 'Close',
    },
    comingSoonPanel: {
      qrTitle: 'QR Code Pro — Coming Soon',
      qrDescription:
        'Design branded vector QR codes with custom emblems, precision contrast, and print-ready exports.',
      sigTitle: 'Email Signature — Coming Soon',
      sigDescription:
        'Build crisp responsive HTML email signatures ready for Gmail, Outlook, and Apple Mail.',
      backToVcard: 'Back to VCard Generator',
    },
    footer: {
      line1Label: 'Compatibility & Technologies',
      line2Label: 'Moroccan Ecosystem & Inspiration',
      madeInMorocco: 'Made in Morocco ★',
      nfc: 'Contactless NFC',
      ios: 'Apple iOS',
      android: 'Android',
      whatsapp: 'WhatsApp',
      gemini: 'Google Gemini AI',
      qr: 'QR Code',
      ssl: 'SSL',
    },
  },

  ar: {
    brandName: 'JITAL-KARD',
    nav: {
      vcard: 'مولّد بطاقة VCard',
      howItWorks: 'كيف يعمل',
      pricing: 'الأسعار وبطاقات NFC',
      qrcodePro: 'QR Code برو',
      emailSignature: 'توقيع البريد',
      comingSoon: 'قريباً',
    },
    pwa: {
      installApp: 'تثبيت التطبيق',
      installIos: 'التثبيت على iOS',
      iosModalTitle: 'التثبيت على iPhone / iPad',
      iosStep1: 'اضغط على زر المشاركة في شريط متصفح Safari.',
      iosStep2: 'اختر «إضافة إلى الشاشة الرئيسية».',
      close: 'إغلاق',
      offlineBanner: 'وضع عدم الاتصال — أدوات التصدير المحلية متاحة.',
    },
    form: {
      sectionTitle: 'بيانات وتصميم البطاقة الرقمية',
      sectionSubtitle: 'معاينة فورية مع إنشاء تلقائي لروابط خرائط جوجل وواتساب.',
      photoLabel: 'الصورة الشخصية',
      photoUpload: 'تحميل صورة',
      photoChange: 'تغيير',
      photoRemove: 'إزالة',
      photoHint: 'قص دائري تلقائي (PNG / JPG)',
      firstName: 'الاسم الشخصي',
      firstNamePlaceholder: 'الاسم الشخصي',
      lastName: 'الاسم العائلي',
      lastNamePlaceholder: 'الاسم العائلي',
      jobTitle: 'المهنة / الوظيفة',
      jobTitlePlaceholder: 'وظيفتك / مهنتك',
      company: 'الشركة',
      companyOptional: 'اختياري',
      companyPlaceholder: 'اسم شركتك',
      phone: 'الهاتف / واتساب',
      phonePlaceholder: '+212 6 00 00 00 00',
      email: 'البريد الإلكتروني',
      emailPlaceholder: 'contact@your-domain.com',
      address: 'العنوان البريدي',
      addressPlaceholder: 'المدينة / العنوان',
      mapsAutoHint: 'ينشئ رابطاً قابلاً للنقر على خرائط جوجل تلقائياً',
      brandColors: 'ألوان الهوية',
      customColorsPlaceholder: 'مثال: أزرق ماجوريل وذهبي، أسود وزمردي...',
      styleLabel: 'الأسلوب الفني',
      resetDemo: 'إعادة ضبط',
    },
    preview: {
      heading: 'معاينة فورية',
      modeInteractive: 'الوضع 1 · بطاقة تفاعلية',
      modeFuturistic: 'الوضع 2 · بطاقة مستقبلية بالذكاء الاصطناعي',
      whatsappDirect: 'واتساب مباشر',
      openMaps: 'خرائط جوجل',
      resetAiBg: 'الخلفية الأصلية',
      sharedBannerTitle: 'أنت تشاهد بطاقة VCard مشتركة عبر JITAL-KARD',
      sharedBannerAction: 'أنشئ بطاقتي',
      placeholderFullName: 'الاسم الشخصي والعائلي',
      placeholderInitials: '',
    },
    ai: {
      sectionTitle: 'محرك الذكاء الاصطناعي المزدوج Gemini',
      creditsLabel: 'الرصيد اليومي',
      creditsPerDay: 'مجاناً / يوم',
      creditsExhausted: 'استنفدت محاولاتك الخمس المجانية لهذا اليوم. عد غداً!',
      btnBackgrounds: 'توليد خلفية ذكاء اصطناعي (خياران)',
      btnBackgroundsLoading: 'جاري إنشاء الخلفيتين بالذكاء الاصطناعي…',
      btnFuturistic: 'بطاقة مستقبلية (دمج الصورة بالذكاء الاصطناعي)',
      btnFuturisticLoading: 'جاري تصميم البطاقة الهولوغرافية…',
      variantsTitle: 'اختر الخلفية المفضلة لتطبيقها فوراً',
      variantLabel: 'خيار',
      activeLabel: 'مطبّقة',
      photoRequiredError:
        'يرجى تحميل صورة شخصية أولاً لاستخدام ميزة البطاقة المستقبلية بالذكاء الاصطناعي.',
      nameRequiredError: 'يرجى إدخال الاسم الأول أو العائلي على الأقل.',
      networkError: 'تعذر الاتصال بمحرك الذكاء الاصطناعي. يرجى المحاولة مرة أخرى.',
    },
    exports: {
      downloadPng: 'تحميل البطاقة (PNG)',
      downloadingPng: 'جاري التصدير…',
      saveVcf: 'حفظ جهة الاتصال (.vcf)',
      qrCode: 'رمز QR',
      encodeNfc: 'برمجة بطاقة NFC',
      encodingNfc: 'قرّب بطاقة NFC من الهاتف…',
      copyNfcLink: 'نسخ الرابط لبطاقة NFC',
      copiedNfcLink: 'تم نسخ رابط NFC',
      nfcSuccess: 'تمت برمجة رابط البطاقة بنجاح على شريحة NFC!',
      nfcReadyPrompt: 'قرّب بطاقة أو ملصق NFC من الجهة الخلفية للهاتف.',
      nfcError: 'فشلت البرمجة عبر NFC. تأكد من تفعيل NFC وحاول مجدداً.',
      nfcHelpTrigger: 'كيف أبرمج عبر تطبيق NFC Tools؟',
      nfcHelpTitle: 'البرمجة على iPhone أو الحاسوب عبر NFC Tools',
      nfcHelpBody:
        'ميزة Web NFC تعمل على Android Chrome. على iPhone أو الحاسوب استخدم تطبيق NFC Tools المجاني:',
      nfcStep1: 'اضغط على «نسخ الرابط لبطاقة NFC».',
      nfcStep2: 'افتح NFC Tools ← Write ← Add a record ← URL / URI.',
      nfcStep3: 'ألصق الرابط واضغط Write ثم قرّب بطاقة NFC.',
    },
    qrModal: {
      title: 'رمز QR ديناميكي',
      subtitle: 'امسح الرمز بكاميرا iOS أو Android لحفظ جهة الاتصال فوراً.',
      tabVcard: 'جهة اتصال vCard 4.0',
      tabLink: 'رابط الويب / NFC',
      downloadQr: 'تحميل رمز QR (PNG)',
      close: 'إغلاق',
    },
    comingSoonPanel: {
      qrTitle: 'QR Code برو — قريباً',
      qrDescription:
        'صمّم رموز QR عالية الدقة بشعارك الخاص وألوان علامتك التجارية جاهزة للطباعة.',
      sigTitle: 'توقيع البريد — قريباً',
      sigDescription:
        'أنشئ توقيع بريد إلكتروني احترافي متوافق مع Gmail وOutlook وApple Mail بنقرة واحدة.',
      backToVcard: 'العودة إلى مولّد VCard',
    },
    footer: {
      line1Label: 'التوافق والتقنيات',
      line2Label: 'المنظومة والإلهام المغربي',
      madeInMorocco: 'صُنع في المغرب ★',
      nfc: 'NFC اللاتلامسي',
      ios: 'Apple iOS',
      android: 'Android',
      whatsapp: 'واتساب',
      gemini: 'Google Gemini AI',
      qr: 'رمز QR',
      ssl: 'SSL',
    },
  },
};
