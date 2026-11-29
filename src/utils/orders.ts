import type { Language, VCardData } from '../types/vcard';
import { ORDER_WHATSAPP_NUMBER, type Currency } from '../data/pricing';

/**
 * Default Admin PIN for JITAL-KARD Order Management.
 * Change this constant to update the admin access PIN.
 */
export const ADMIN_PIN = '1010';

export const ORDERS_STORAGE_KEY = 'jitalkard_orders_v1';
export const ADMIN_SESSION_KEY = 'jitalkard_admin_unlocked_v1';

export type OrderStatus = 'pending' | 'delivered';
export type OrderStatusFilter = 'all' | OrderStatus;

/**
 * Supabase-ready order record schema (matches a `jitalkard_orders` table).
 */
export interface OrderRecord {
  id: string;
  created_at: string;
  customer_name: string;
  customer_whatsapp: string;
  customer_email: string;
  delivery_address: string;
  offer_name: string;
  offer_subtitle: string | null;
  price_label: string;
  currency: Currency;
  vcard_url: string;
  status: OrderStatus;
  delivered_at: string | null;
}

export interface CustomerOrderInput {
  customer_name: string;
  customer_whatsapp: string;
  customer_email: string;
  delivery_address: string;
}

export interface OrderValidationErrors {
  customer_name?: boolean;
  customer_whatsapp?: boolean;
  customer_email?: boolean;
  delivery_address?: boolean;
}

export interface OrderStats {
  total: number;
  pending: number;
  delivered: number;
}

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem?(key: string): void;
}

export function verifyAdminPin(pinInput: string, expectedPin = ADMIN_PIN): boolean {
  return pinInput.trim() === expectedPin;
}

/**
 * Pre-fills customer order inputs from the user's current VCard generator fields.
 */
export function buildInitialCustomerInput(vcard: VCardData): CustomerOrderInput {
  const fullName = `${vcard.firstName} ${vcard.lastName}`.trim();
  return {
    customer_name: fullName,
    customer_whatsapp: vcard.phone.trim(),
    customer_email: vcard.email.trim(),
    delivery_address: vcard.address.trim(),
  };
}

/**
 * Validates required customer details before creating an order.
 */
export function validateCustomerOrderInput(input: CustomerOrderInput): OrderValidationErrors {
  const errors: OrderValidationErrors = {};
  const name = input.customer_name.trim();
  const phoneDigits = input.customer_whatsapp.replace(/\D/g, '');
  const email = input.customer_email.trim();
  const address = input.delivery_address.trim();

  if (name.length < 2) {
    errors.customer_name = true;
  }
  if (phoneDigits.length < 8) {
    errors.customer_whatsapp = true;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.customer_email = true;
  }
  if (address.length < 3) {
    errors.delivery_address = true;
  }

  return errors;
}

export function hasValidationErrors(errors: OrderValidationErrors): boolean {
  return Boolean(
    errors.customer_name ||
      errors.customer_whatsapp ||
      errors.customer_email ||
      errors.delivery_address
  );
}

/**
 * Generates a readable unique order ID (e.g. JK-20261129-4821).
 */
export function generateOrderId(now: Date = new Date()): string {
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `JK-${yyyy}${mm}${dd}-${rand}`;
}

export function createOrderRecord(params: {
  customer: CustomerOrderInput;
  offer_name: string;
  offer_subtitle?: string;
  price_label: string;
  currency: Currency;
  vcard_url: string;
  now?: Date;
}): OrderRecord {
  const now = params.now ?? new Date();
  return {
    id: generateOrderId(now),
    created_at: now.toISOString(),
    customer_name: params.customer.customer_name.trim(),
    customer_whatsapp: params.customer.customer_whatsapp.trim(),
    customer_email: params.customer.customer_email.trim(),
    delivery_address: params.customer.delivery_address.trim(),
    offer_name: params.offer_name.trim(),
    offer_subtitle: params.offer_subtitle?.trim() || null,
    price_label: params.price_label.trim(),
    currency: params.currency,
    vcard_url: params.vcard_url.trim(),
    status: 'pending',
    delivered_at: null,
  };
}

export function loadOrders(storage: StorageLike | null): OrderRecord[] {
  if (!storage) return [];
  try {
    const raw = storage.getItem(ORDERS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is OrderRecord =>
        Boolean(item) &&
        typeof item === 'object' &&
        typeof (item as OrderRecord).id === 'string' &&
        typeof (item as OrderRecord).customer_name === 'string' &&
        typeof (item as OrderRecord).offer_name === 'string'
    );
  } catch {
    return [];
  }
}

export function saveOrders(storage: StorageLike | null, orders: OrderRecord[]): void {
  if (!storage) return;
  try {
    storage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function addOrder(storage: StorageLike | null, order: OrderRecord): OrderRecord[] {
  const existing = loadOrders(storage);
  const next = [order, ...existing];
  saveOrders(storage, next);
  return next;
}

export function markOrderDelivered(
  storage: StorageLike | null,
  orderId: string,
  now: Date = new Date()
): { orders: OrderRecord[]; updated: OrderRecord | null } {
  const existing = loadOrders(storage);
  let updated: OrderRecord | null = null;
  const next = existing.map((order) => {
    if (order.id !== orderId) return order;
    updated = {
      ...order,
      status: 'delivered',
      delivered_at: now.toISOString(),
    };
    return updated;
  });
  saveOrders(storage, next);
  return { orders: next, updated };
}

export function deleteOrder(storage: StorageLike | null, orderId: string): OrderRecord[] {
  const existing = loadOrders(storage);
  const next = existing.filter((order) => order.id !== orderId);
  saveOrders(storage, next);
  return next;
}

export function computeOrderStats(orders: OrderRecord[]): OrderStats {
  let pending = 0;
  let delivered = 0;
  for (const order of orders) {
    if (order.status === 'delivered') {
      delivered += 1;
    } else {
      pending += 1;
    }
  }
  return {
    total: orders.length,
    pending,
    delivered,
  };
}

export function filterOrders(
  orders: OrderRecord[],
  statusFilter: OrderStatusFilter,
  searchQuery: string
): OrderRecord[] {
  const query = searchQuery.trim().toLowerCase();
  const queryDigits = query.replace(/\D/g, '');

  return orders.filter((order) => {
    if (statusFilter !== 'all' && order.status !== statusFilter) {
      return false;
    }
    if (!query) return true;

    const nameMatch = order.customer_name.toLowerCase().includes(query);
    const idMatch = order.id.toLowerCase().includes(query);
    const phoneRawMatch = order.customer_whatsapp.toLowerCase().includes(query);
    const phoneDigitsMatch =
      queryDigits.length >= 2 &&
      order.customer_whatsapp.replace(/\D/g, '').includes(queryDigits);

    return nameMatch || idMatch || phoneRawMatch || phoneDigitsMatch;
  });
}

/**
 * Normalizes a phone number into digits suitable for https://wa.me/<digits>.
 * Handles Moroccan local numbers starting with 06/07 by converting to 2126/2127.
 */
export function normalizeWhatsAppDigits(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.startsWith('00')) {
    return digits.slice(2);
  }
  if (digits.length === 10 && digits.startsWith('0')) {
    return `212${digits.slice(1)}`;
  }
  return digits;
}

/**
 * Builds the WhatsApp link sent from the customer to the merchant when placing an order.
 */
export function buildMerchantOrderWhatsAppUrl(
  order: OrderRecord,
  language: Language,
  merchantPhone = ORDER_WHATSAPP_NUMBER
): string {
  const digits = normalizeWhatsAppDigits(merchantPhone);
  const linesByLang: Record<Language, string[]> = {
    fr: [
      `Bonjour JITAL-KARD, je confirme ma commande (${order.id}) :`,
      `- Offre : ${order.offer_name} (${order.price_label} — ${order.currency})`,
      `- Nom : ${order.customer_name}`,
      `- WhatsApp : ${order.customer_whatsapp}`,
      `- Email : ${order.customer_email}`,
      `- Ville / Adresse : ${order.delivery_address}`,
      order.vcard_url ? `- Lien VCard : ${order.vcard_url}` : '',
    ],
    en: [
      `Hello JITAL-KARD, I am confirming my order (${order.id}):`,
      `- Offer: ${order.offer_name} (${order.price_label} — ${order.currency})`,
      `- Name: ${order.customer_name}`,
      `- WhatsApp: ${order.customer_whatsapp}`,
      `- Email: ${order.customer_email}`,
      `- City / Address: ${order.delivery_address}`,
      order.vcard_url ? `- VCard Link: ${order.vcard_url}` : '',
    ],
    ar: [
      `مرحباً JITAL-KARD، أؤكد طلبي رقم (${order.id}):`,
      `- العرض: ${order.offer_name} (${order.price_label} — ${order.currency})`,
      `- الاسم: ${order.customer_name}`,
      `- واتساب: ${order.customer_whatsapp}`,
      `- البريد الإلكتروني: ${order.customer_email}`,
      `- المدينة / العنوان: ${order.delivery_address}`,
      order.vcard_url ? `- رابط VCard: ${order.vcard_url}` : '',
    ],
  };

  const message = linesByLang[language].filter(Boolean).join('\n');
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

/**
 * Builds the 1-click WhatsApp delivery message sent from Admin to the customer.
 */
export function buildCustomerDeliveryWhatsAppUrl(
  order: OrderRecord,
  language: Language = 'fr'
): string {
  const digits = normalizeWhatsAppDigits(order.customer_whatsapp);
  const vcardSuffix = order.vcard_url
    ? {
        fr: ` Voici votre lien VCard digitale : ${order.vcard_url}`,
        en: ` Here is your digital VCard link: ${order.vcard_url}`,
        ar: ` إليك رابط بطاقة VCard الرقمية الخاصة بك: ${order.vcard_url}`,
      }[language]
    : '';

  const messageByLang: Record<Language, string> = {
    fr: `Bonjour ${order.customer_name}, votre commande JITAL-KARD (${order.offer_name}) est prête et livrée !${vcardSuffix} Merci pour votre confiance — L'équipe JITAL-KARD.`,
    en: `Hello ${order.customer_name}, your JITAL-KARD order (${order.offer_name}) is ready and delivered!${vcardSuffix} Thank you for trusting JITAL-KARD.`,
    ar: `مرحباً ${order.customer_name}، طلبك من JITAL-KARD (${order.offer_name}) جاهز وتم تسليمه بنجاح!${vcardSuffix} شكراً لثقتك بفريق JITAL-KARD.`,
  };

  return `https://wa.me/${digits}?text=${encodeURIComponent(messageByLang[language])}`;
}

/**
 * Opens an external URL in a new tab using an ephemeral anchor click (no window.open).
 */
export function openExternalUrlSafely(url: string): void {
  if (typeof document === 'undefined' || !url) return;
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.target = '_blank';
  anchor.rel = 'noopener noreferrer';
  anchor.style.display = 'none';
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
}

export function formatOrderTimestamp(isoString: string, language: Language): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  const locale = language === 'ar' ? 'ar-MA' : language === 'en' ? 'en-GB' : 'fr-FR';
  return date.toLocaleString(locale, {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}
