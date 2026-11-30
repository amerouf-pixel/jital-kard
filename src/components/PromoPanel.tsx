import type { Language } from '../types/vcard';

type PromoCopy = {
  eyebrow: string;
  title: string;
  items: { title: string; text: string }[];
  cta: string;
};

// Pour changer les textes, modifie uniquement COPY
const COPY: Record<'fr' | 'en', PromoCopy> = {
  fr: {
    eyebrow: 'Tendance 2026',
    title: 'Pourquoi une carte digitale, aujourd’hui',
    items: [
      {
        title: 'Un tap, et c’est enregistré',
        text: 'Vos contacts reçoivent votre carte par NFC ou QR code et l’enregistrent en un geste.',
      },
      {
        title: 'Une page qui rassure',
        text: 'Avant d’acheter ou de travailler avec quelqu’un, on vérifie qui il est. Une fiche claire, avec vos liens et votre adresse, répond à cette question.',
      },
      {
        title: 'Un message, une action',
        text: 'Les formats qui marchent en ce moment vont à l’essentiel. Votre carte aussi : un contact, un tap.',
      },
    ],
    cta: 'Créer ma carte',
  },
  en: {
    eyebrow: '2026 trend',
    title: 'Why a digital business card, today',
    items: [
      {
        title: 'One tap, saved',
        text: 'Your contacts receive your card by NFC or QR code and save it in one gesture.',
      },
      {
        title: 'A page that reassures',
        text: 'Before buying or working with someone, people check who they are. A clear profile, with your links and address, answers that question.',
      },
      {
        title: 'One message, one action',
        text: 'The formats that work right now go straight to the point. Your card does too: one contact, one tap.',
      },
    ],
    cta: 'Create my card',
  },
};

// Panneau sous le formulaire : remplit le bas à gauche sur ordinateur
export function PromoPanel({ language }: { language: Language }) {
  const copy = language === 'en' ? COPY.en : COPY.fr;

  const scrollToForm = () => {
    document.getElementById('vcard-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <aside className="flex flex-col rounded-2xl border border-white/15 bg-[#0D1424]/72 p-5 backdrop-blur-xl lg:flex-1">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#F5D77F]">{copy.eyebrow}</p>
      <h2 className="mt-2 text-lg font-bold leading-snug text-white">{copy.title}</h2>

      <ol className="mt-4 flex flex-col gap-4">
        {copy.items.map((item, index) => (
          <li key={item.title} className="flex gap-3">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#D4AF37]/50 bg-[#D4AF37]/10 text-xs font-bold text-[#F5D77F]">
              {index + 1}
            </span>
            <div>
              <p className="text-sm font-semibold text-white">{item.title}</p>
              <p className="mt-1 text-sm leading-relaxed text-slate-300">{item.text}</p>
            </div>
          </li>
        ))}
      </ol>

      <div className="mt-auto pt-5">
        <button
          type="button"
          onClick={scrollToForm}
          className="rounded-xl border border-[#2563EB]/60 bg-[#2563EB]/25 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#2563EB]/40"
        >
          {copy.cta}
        </button>
      </div>
    </aside>
  );
}