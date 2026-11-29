import type { VCardData } from '../types/vcard';
import { getInitials } from './vcard';

export function cropImageFileToCircleBase64(file: File, size = 400): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Impossible de lire le fichier image.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Format d’image invalide.'));
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas indisponible.'));
          return;
        }
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;

        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);

        resolve(canvas.toDataURL('image/jpeg', 0.9));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Image load failed'));
    img.src = src;
  });
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawZelligeStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  color: string,
  alpha: number
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = color;
  ctx.globalAlpha = alpha;
  ctx.lineWidth = 2;

  const side = radius * Math.SQRT2;
  ctx.strokeRect(-side / 2, -side / 2, side, side);
  ctx.rotate(Math.PI / 4);
  ctx.strokeRect(-side / 2, -side / 2, side, side);

  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.42, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function truncateText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string {
  if (ctx.measureText(text).width <= maxWidth) return text;
  let current = text;
  while (current.length > 1 && ctx.measureText(`${current}…`).width > maxWidth) {
    current = current.slice(0, -1);
  }
  return `${current}…`;
}

export async function renderInteractiveCardToPng(
  data: VCardData,
  aiBackgroundUrl: string | null,
  isRtl: boolean
): Promise<string> {
  const W = 1600;
  const H = 900;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D indisponible.');

  // Base background
  const baseGrad = ctx.createLinearGradient(0, 0, W, H);
  baseGrad.addColorStop(0, '#090D16');
  baseGrad.addColorStop(0.55, '#0F182F');
  baseGrad.addColorStop(1, '#141118');
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, W, H);

  // Ambient brand glows
  const glow1 = ctx.createRadialGradient(W * 0.85, H * 0.18, 20, W * 0.85, H * 0.18, 560);
  glow1.addColorStop(0, `${data.accentColor}44`);
  glow1.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow1;
  ctx.fillRect(0, 0, W, H);

  const glow2 = ctx.createRadialGradient(W * 0.15, H * 0.85, 20, W * 0.15, H * 0.85, 620);
  glow2.addColorStop(0, `${data.primaryColor}48`);
  glow2.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow2;
  ctx.fillRect(0, 0, W, H);

  // AI Background cover if active
  if (aiBackgroundUrl) {
    try {
      const bgImg = await loadImage(aiBackgroundUrl);
      const scale = Math.max(W / bgImg.width, H / bgImg.height);
      const dw = bgImg.width * scale;
      const dh = bgImg.height * scale;
      ctx.drawImage(bgImg, (W - dw) / 2, (H - dh) / 2, dw, dh);
    } catch {
      // Keep procedural gradient fallback
    }
  }

  // Contrast scrim for crisp readability
  const scrim = ctx.createLinearGradient(0, 0, W, H);
  scrim.addColorStop(0, 'rgba(9, 13, 22, 0.78)');
  scrim.addColorStop(0.5, 'rgba(9, 13, 22, 0.56)');
  scrim.addColorStop(1, 'rgba(9, 13, 22, 0.82)');
  ctx.fillStyle = scrim;
  ctx.fillRect(0, 0, W, H);

  // Subtle Zellige 8-pointed stars in corners (5% opacity)
  drawZelligeStar(ctx, 110, 110, 82, data.accentColor, 0.08);
  drawZelligeStar(ctx, W - 110, H - 110, 96, data.accentColor, 0.08);

  // Inner glass card frame
  drawRoundedRect(ctx, 44, 44, W - 88, H - 88, 36);
  ctx.fillStyle = 'rgba(12, 18, 32, 0.52)';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = `${data.accentColor}66`;
  ctx.stroke();

  // Avatar position
  const avatarR = 135;
  const avatarCx = isRtl ? W - 260 : 260;
  const avatarCy = H / 2 - 20;

  // Avatar ring
  ctx.save();
  ctx.beginPath();
  ctx.arc(avatarCx, avatarCy, avatarR + 10, 0, Math.PI * 2);
  ctx.strokeStyle = data.accentColor;
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.restore();

  if (data.photoBase64) {
    try {
      const avatarImg = await loadImage(data.photoBase64);
      ctx.save();
      ctx.beginPath();
      ctx.arc(avatarCx, avatarCy, avatarR, 0, Math.PI * 2);
      ctx.closePath();
      ctx.clip();
      ctx.drawImage(avatarImg, avatarCx - avatarR, avatarCy - avatarR, avatarR * 2, avatarR * 2);
      ctx.restore();
    } catch {
      // Fallback monogram drawn below
    }
  } else {
    ctx.save();
    ctx.beginPath();
    ctx.arc(avatarCx, avatarCy, avatarR, 0, Math.PI * 2);
    const monoGrad = ctx.createLinearGradient(
      avatarCx - avatarR,
      avatarCy - avatarR,
      avatarCx + avatarR,
      avatarCy + avatarR
    );
    monoGrad.addColorStop(0, data.primaryColor);
    monoGrad.addColorStop(1, '#0F172A');
    ctx.fillStyle = monoGrad;
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 84px "Plus Jakarta Sans", "Cairo", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(getInitials(data.firstName, data.lastName), avatarCx, avatarCy + 4);
    ctx.restore();
  }

  // Typography block
  const textX = isRtl ? W - 470 : 470;
  const maxTextW = W - 560;
  ctx.textAlign = isRtl ? 'right' : 'left';
  ctx.textBaseline = 'alphabetic';

  const fullName = [data.firstName.trim(), data.lastName.trim()].filter(Boolean).join(' ') || 'JITAL-KARD';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 72px "Plus Jakarta Sans", "Cairo", sans-serif';
  ctx.fillText(truncateText(ctx, fullName, maxTextW), textX, 275);

  if (data.jobTitle.trim()) {
    ctx.fillStyle = data.accentColor;
    ctx.font = '600 36px "DM Sans", "Cairo", sans-serif';
    ctx.fillText(truncateText(ctx, data.jobTitle.trim(), maxTextW), textX, 340);
  }

  if (data.company.trim()) {
    ctx.fillStyle = '#CBD5E1';
    ctx.font = '500 28px "DM Sans", "Cairo", sans-serif';
    ctx.fillText(truncateText(ctx, data.company.trim(), maxTextW), textX, 392);
  }

  // Subtle hairline divider
  ctx.strokeStyle = 'rgba(212, 175, 55, 0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  if (isRtl) {
    ctx.moveTo(textX, 438);
    ctx.lineTo(textX - 420, 438);
  } else {
    ctx.moveTo(textX, 438);
    ctx.lineTo(textX + 420, 438);
  }
  ctx.stroke();

  // Contact lines
  const rows: Array<{ label: string; value: string }> = [];
  if (data.phone.trim()) rows.push({ label: 'TEL / WA', value: data.phone.trim() });
  if (data.email.trim()) rows.push({ label: 'EMAIL', value: data.email.trim() });
  if (data.address.trim()) rows.push({ label: 'MAPS', value: data.address.trim() });

  let y = 512;
  for (const row of rows) {
    ctx.fillStyle = '#94A3B8';
    ctx.font = '600 22px "JetBrains Mono", monospace';
    ctx.fillText(row.label, textX, y);

    ctx.fillStyle = '#F8FAFC';
    ctx.font = '500 30px "DM Sans", "Cairo", sans-serif';
    ctx.fillText(truncateText(ctx, row.value, maxTextW), textX, y + 38);
    y += 104;
  }

  // Subtle corner brand mark
  ctx.fillStyle = 'rgba(226, 232, 240, 0.45)';
  ctx.font = '600 20px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = isRtl ? 'left' : 'right';
  ctx.fillText('JITAL-KARD · DIGITAL VCARD', isRtl ? 92 : W - 92, H - 82);

  return canvas.toDataURL('image/png');
}

export function triggerFileDownload(href: string, filename: string) {
  const link = document.createElement('a');
  link.href = href;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
