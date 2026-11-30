import { useEffect, useRef } from 'react';
import type { Language } from '../types/vcard';

const SRC = '/phone-hero.mp4';
const W = 432;
const H = 768;

const COPY = {
  fr: {
    eyebrow: 'Carte de visite NFC & digitale',
    title: 'Votre identité, à un tap de vos contacts.',
    text: 'Créez votre VCard en quelques minutes, partagez-la par NFC ou QR code, et laissez vos contacts l’enregistrer en un geste.',
    cta: 'Créer ma carte',
  },
  en: {
    eyebrow: 'NFC & digital business card',
    title: 'Your identity, one tap away.',
    text: 'Create your VCard in minutes, share it by NFC or QR code, and let your contacts save it with a single tap.',
    cta: 'Create my card',
  },
  ar: {
    eyebrow: 'بطاقة زيارة رقمية و NFC',
    title: 'هويتك المهنية، بلمسة واحدة.',
    text: 'أنشئ بطاقتك في دقائق، وشاركها عبر NFC أو رمز QR، ودع جهات اتصالك تحفظها بلمسة واحدة.',
    cta: 'أنشئ بطاقتي',
  },
};

export function PhoneHero({ language }: { language: Language }) {
  const copy = COPY[language as keyof typeof COPY] ?? COPY.fr;
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return undefined;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return undefined;

    canvas.width = W;
    canvas.height = H;

    // Ne traite les images que lorsque le téléphone est visible à l'écran
    let visible = true;
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    });
    observer.observe(canvas);

    let frameId = 0;
    const draw = () => {
      if (visible && video.readyState >= 2) {
        ctx.drawImage(video, 0, 0, W, H);
        const img = ctx.getImageData(0, 0, W, H);
        const d = img.data;
        for (let i = 0; i < d.length; i += 4) {
          const other = Math.max(d[i], d[i + 2]);
          const spill = d[i + 1] - other;
          if (spill > 20) {
            // Vert franc : transparent. Bords verts : semi-transparents, sans reflet vert
            d[i + 3] = spill >= 70 ? 0 : Math.round(255 * (1 - (spill - 20) / 50));
            d[i + 1] = other;
          }
        }
        ctx.putImageData(img, 0, 0);
      }
      frameId = requestAnimationFrame(draw);
    };

    void video.play().catch(() => undefined);
    frameId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(frameId);
      observer.disconnect();
    };
  }, []);

  return (
    <section className="mb-6 grid items-center gap-6 lg:mb-8 lg:grid-cols-2 lg:gap-10">
      <div className="order-2 text-center lg:order-1 lg:text-start">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#F5D77F]">{copy.eyebrow}</p>
        <h1 className="mt-3 text-3xl font-bold leading-tight text-white sm:text-4xl lg:text-5xl">{copy.title}</h1>
        <p className="mt-4 text-sm leading-relaxed text-slate-300 sm:text-base">{copy.text}</p>
        <button
          type="button"
          onClick={() => document.getElementById('vcard-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
          className="mt-6 inline-flex items-center rounded-xl border border-[#2563EB]/60 bg-[#2563EB]/25 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#2563EB]/40"
        >
          {copy.cta}
        </button>
      </div>

      <div className="relative order-1 flex justify-center lg:order-2 lg:justify-end">
        <video
          ref={videoRef}
          src={SRC}
          autoPlay
          loop
          muted
          playsInline
          aria-hidden="true"
          className="pointer-events-none absolute h-px w-px opacity-0"
        />
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none drop-shadow-[0_25px_45px_rgba(212,175,55,0.22)]"
          style={{ height: 'min(560px, 66vh)', width: 'auto', aspectRatio: '9 / 16' }}
        />
      </div>
    </section>
  );
}