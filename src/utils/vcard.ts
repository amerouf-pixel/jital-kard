import { DEFAULT_VCARD_DATA, type VCardData } from '../types/vcard';

export const DAILY_AI_LIMIT = 5;
export const CREDITS_STORAGE_KEY = 'jitalkard_ai_daily_credits_v1';

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export interface DailyCreditsState {
  date: string;
  used: number;
  remaining: number;
  limit: number;
}

export function getTodayIsoDate(now = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getDailyCreditsState(
  storage: StorageLike | null,
  today = getTodayIsoDate()
): DailyCreditsState {
  if (!storage) {
    return { date: today, used: 0, remaining: DAILY_AI_LIMIT, limit: DAILY_AI_LIMIT };
  }
  try {
    const raw = storage.getItem(CREDITS_STORAGE_KEY);
    if (!raw) {
      return { date: today, used: 0, remaining: DAILY_AI_LIMIT, limit: DAILY_AI_LIMIT };
    }
    const parsed = JSON.parse(raw) as { date?: string; used?: number };
    if (parsed.date !== today || typeof parsed.used !== 'number' || Number.isNaN(parsed.used)) {
      return { date: today, used: 0, remaining: DAILY_AI_LIMIT, limit: DAILY_AI_LIMIT };
    }
    const clampedUsed = Math.max(0, Math.min(DAILY_AI_LIMIT, Math.floor(parsed.used)));
    return {
      date: today,
      used: clampedUsed,
      remaining: Math.max(0, DAILY_AI_LIMIT - clampedUsed),
      limit: DAILY_AI_LIMIT,
    };
  } catch {
    return { date: today, used: 0, remaining: DAILY_AI_LIMIT, limit: DAILY_AI_LIMIT };
  }
}

export function consumeDailyCredit(
  storage: StorageLike | null,
  today = getTodayIsoDate()
): DailyCreditsState {
  const current = getDailyCreditsState(storage, today);
  const nextUsed = Math.min(DAILY_AI_LIMIT, current.used + 1);
  const nextState: DailyCreditsState = {
    date: today,
    used: nextUsed,
    remaining: Math.max(0, DAILY_AI_LIMIT - nextUsed),
    limit: DAILY_AI_LIMIT,
  };
  if (storage) {
    try {
      storage.setItem(CREDITS_STORAGE_KEY, JSON.stringify({ date: today, used: nextUsed }));
    } catch {
      // Ignore storage quota exceptions
    }
  }
  return nextState;
}

function escapeVCardValue(val: string): string {
  return val
    .replace(/\\/g, '\\\\')
    .replace(/\r?\n/g, '\\n')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .trim();
}

function foldVCardLine(line: string): string {
  if (line.length <= 75) return line;
  const chunks: string[] = [];
  chunks.push(line.slice(0, 75));
  let offset = 75;
  while (offset < line.length) {
    chunks.push(' ' + line.slice(offset, offset + 74));
    offset += 74;
  }
  return chunks.join('\r\n');
}

export function buildVCard40(
  data: VCardData,
  options: { includePhoto?: boolean } = { includePhoto: true }
): string {
  const firstName = data.firstName.trim();
  const lastName = data.lastName.trim();
  const fullName = [firstName, lastName].filter(Boolean).join(' ') || 'Contact';

  const lines: string[] = [
    'BEGIN:VCARD',
    'VERSION:4.0',
    `N:${escapeVCardValue(lastName)};${escapeVCardValue(firstName)};;;`,
    `FN:${escapeVCardValue(fullName)}`,
  ];

  if (data.company.trim()) {
    lines.push(`ORG:${escapeVCardValue(data.company)}`);
  }
  if (data.jobTitle.trim()) {
    lines.push(`TITLE:${escapeVCardValue(data.jobTitle)}`);
  }
  if (data.phone.trim()) {
    const cleanPhone = data.phone.trim().replace(/[^\d+]/g, '');
    if (cleanPhone) {
      lines.push(`TEL;TYPE="cell,voice";VALUE=uri:tel:${cleanPhone}`);
    }
  }
  if (data.email.trim()) {
    lines.push(`EMAIL;TYPE=work:${escapeVCardValue(data.email)}`);
  }
  if (data.address.trim()) {
    lines.push(`ADR;TYPE=work:;;${escapeVCardValue(data.address)};;;;`);
  }

  if (options.includePhoto && data.photoBase64 && data.photoBase64.startsWith('data:image/')) {
    lines.push(`PHOTO:${data.photoBase64}`);
  }

  lines.push('END:VCARD');

  return lines.map(foldVCardLine).join('\r\n');
}

export function sanitizePhoneForWhatsApp(phone: string): string {
  const trimmed = phone.trim();
  if (!trimmed) return '';
  let digits = trimmed.replace(/\D/g, '');
  if (digits.startsWith('00')) {
    digits = digits.slice(2);
  }
  return digits;
}

export function buildWhatsAppUrl(phone: string, fullName?: string): string | null {
  const digits = sanitizePhoneForWhatsApp(phone);
  if (digits.length < 6) return null;
  const greeting = fullName?.trim()
    ? `Bonjour ${fullName.trim()}, je vous contacte via votre VCard JITAL-KARD.`
    : 'Bonjour, je vous contacte via votre VCard digitale JITAL-KARD.';
  return `https://wa.me/${digits}?text=${encodeURIComponent(greeting)}`;
}

export function buildGoogleMapsUrl(address: string): string | null {
  const trimmed = address.trim();
  if (!trimmed) return null;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(trimmed)}`;
}

export function slugifyFilename(firstName: string, lastName: string, fallback = 'vcard'): string {
  const combined = `${firstName} ${lastName}`
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return combined || fallback;
}

interface SharePayload {
  fn: string;
  ln: string;
  jt: string;
  co: string;
  ph: string;
  em: string;
  ad: string;
  pl: string;
  cc: string;
  pc: string;
  ac: string;
  st: VCardData['style'];
}

function toBase64Url(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function fromBase64Url(encoded: string): string {
  const base64 = encoded.replace(/-/g, '+').replace(/_/g, '/');
  const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

export function encodeShareableVCardUrl(originAndPath: string, data: VCardData): string {
  const payload: SharePayload = {
    fn: data.firstName.trim(),
    ln: data.lastName.trim(),
    jt: data.jobTitle.trim(),
    co: data.company.trim(),
    ph: data.phone.trim(),
    em: data.email.trim(),
    ad: data.address.trim(),
    pl: data.paletteId,
    cc: data.customColors.trim(),
    pc: data.primaryColor,
    ac: data.accentColor,
    st: data.style,
  };
  const token = toBase64Url(JSON.stringify(payload));
  const cleanBase = originAndPath.split('#')[0].split('?')[0];
  return `${cleanBase}?vcard=${token}`;
}

export function decodeShareableVCardParam(param: string | null): VCardData | null {
  if (!param || param.length > 4096) return null;
  try {
    const parsed = JSON.parse(fromBase64Url(param)) as Partial<SharePayload>;
    if (typeof parsed !== 'object' || !parsed) return null;
    return {
      ...DEFAULT_VCARD_DATA,
      firstName: typeof parsed.fn === 'string' ? parsed.fn.slice(0, 80) : '',
      lastName: typeof parsed.ln === 'string' ? parsed.ln.slice(0, 80) : '',
      jobTitle: typeof parsed.jt === 'string' ? parsed.jt.slice(0, 120) : '',
      company: typeof parsed.co === 'string' ? parsed.co.slice(0, 120) : '',
      phone: typeof parsed.ph === 'string' ? parsed.ph.slice(0, 40) : '',
      email: typeof parsed.em === 'string' ? parsed.em.slice(0, 120) : '',
      address: typeof parsed.ad === 'string' ? parsed.ad.slice(0, 200) : '',
      paletteId: typeof parsed.pl === 'string' ? parsed.pl : DEFAULT_VCARD_DATA.paletteId,
      customColors: typeof parsed.cc === 'string' ? parsed.cc.slice(0, 100) : DEFAULT_VCARD_DATA.customColors,
      primaryColor: typeof parsed.pc === 'string' ? parsed.pc : DEFAULT_VCARD_DATA.primaryColor,
      accentColor: typeof parsed.ac === 'string' ? parsed.ac : DEFAULT_VCARD_DATA.accentColor,
      style: parsed.st ?? DEFAULT_VCARD_DATA.style,
      photoBase64: null,
    };
  } catch {
    return null;
  }
}

export function getInitials(firstName: string, lastName: string): string {
  const f = firstName.trim()[0] ?? '';
  const l = lastName.trim()[0] ?? '';
  const combined = `${f}${l}`.toUpperCase();
  return combined || 'JK';
}
