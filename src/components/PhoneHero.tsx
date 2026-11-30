import { useEffect, useRef } from 'react';
import type { Language } from '../types/vcard';

const SRC = '/phone-hero.mp4';

// Taille de travail de l'image (ratio 9:16)
const W = 405;
const H = 720;

// Part de la vidéo affichée : 0.8 = téléphone agrandi. Ne descends pas sous 0.75, les widgets seraient coupés.
const CROP = 0.8;

// Position verticale du centre de la zone affichée (0.5 = milieu)
const CENTER_Y = 0.5;

const COPY = {
  fr: {
    eyebrow: 'Carte de visite NFC & digitale',
    title: 'Votre identité, à un tap de vos contacts.',
    text: 'Créez votre VCard en quelques minutes, partagez-la par NFC ou QR code, et laissez vos contacts l’enregistrer en un geste.',
  },
  en: {
    eyebrow: 'NFC & digital business card',
    title: 'Your identity, one tap away.',
    text: 'Create your VCard in minutes, share it by NFC or QR code, and let your contacts save it with a single tap.',
  },
  ar: {
    eyebrow: 'بطاقة زيارة رقمية و NFC',
    title: 'هويتك المهنية، بلمسة واحدة.',
    text: 'أنشئ بطاقتك في دقائق، وشاركها عبر NFC أو رمز QR، ودع جهات اتصالك تحفظها بلمسة واحدة.',
  },
};

const CHIPS = ['NFC', 'QR code', '.vcf'];

// En-tête pleine largeur : titre à gauche, description et puces à droite (sur ordinateur)
export function HeroHeader({ language }: { language: Language }) {
  const copy = COPY[language as keyof typeof COPY] ?? COPY.fr;
  return (
    <header className="mb-5 flex flex-col items-center gap-4 text-center lg:mb-6 lg:flex-row lg:items-end lg:justify-between lg:text-start">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#F5D77F]">{copy.eyebrow}</p>
        <h1 className="mt-2 text-2xl font-bold leading-tight text-white sm:text-3xl xl:text-4xl">{copy.title}</h1>
      </div>
      <div className="flex flex-col items-center gap-3 lg:items-end">
        <p className="max-w-md text-sm leading-relaxed text-slate-300">{copy.text}</p>
        <ul className="flex flex-wrap justify-center gap-2 lg:justify-end">
          {CHIPS.map((chip) => (
            <li
              key={chip}
              className="rounded-full border border-[#D4AF37]/40 bg-[#D4AF37]/10 px-3 py-1 text-xs font-semibold text-[#F5D77F]"
            >
              {chip}
            </li>
          ))}
        </ul>
      </div>
    </header>
  );
}

// Téléphone seul : la vidéo est dessinée sur un canvas, et le fond vert est retiré
export function PhoneHero() {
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
      if (visible && video.readyState >= 2 && video.videoWidth > 0) {
        const vw = video.videoWidth;
        const vh = video.videoHeight;
        const ratio = W / H; // même ratio que le canvas : aucune déformation

        // Zone source : CROP de la hauteur, largeur déduite du ratio 9:16
        let sh = vh * CROP;
        let sw = sh * ratio;
        if (sw > vw) {
          sw = vw * CROP;
          sh = sw / ratio;
        }
        const sx = (vw - sw) / 2;
        const sy = Math.min(Math.max(vh * CENTER_Y - sh / 2, 0), vh - sh);

        ctx.drawImage(video, sx, sy, sw, sh, 0, 0, W, H);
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
    <div className="relative flex justify-center">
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
        className="pointer-events-none block drop-shadow-[0_25px_45px_rgba(212,175,55,0.22)]"
        style={{ height: 'min(800px, calc(100dvh - 240px))', width: 'auto', aspectRatio: '9 / 16' }}
      />
    </div>
  );
}