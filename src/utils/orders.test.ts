import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ADMIN_PIN,
  addOrder,
  buildCustomerDeliveryWhatsAppUrl,
  buildInitialCustomerInput,
  buildMerchantOrderWhatsAppUrl,
  computeOrderStats,
  createOrderRecord,
  deleteOrder,
  filterOrders,
  hasValidationErrors,
  loadOrders,
  markOrderDelivered,
  normalizeWhatsAppDigits,
  validateCustomerOrderInput,
  verifyAdminPin,
  type StorageLike,
} from './orders';
import { DEFAULT_VCARD_DATA } from '../types/vcard';

function createMemoryStorage(): StorageLike {
  const map = new Map<string, string>();
  return {
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => {
      map.set(key, value);
    },
    removeItem: (key) => {
      map.delete(key);
    },
  };
}

test('verifyAdminPin validates default PIN 1010 and rejects invalid PINs', () => {
  assert.equal(ADMIN_PIN, '1010');
  assert.equal(verifyAdminPin('1010'), true);
  assert.equal(verifyAdminPin(' 1010 '), true);
  assert.equal(verifyAdminPin('0000'), false);
  assert.equal(verifyAdminPin(''), false);
});

test('buildInitialCustomerInput leaves fields empty by default and pre-fills from entered VCard data', () => {
  const emptyPrefill = buildInitialCustomerInput(DEFAULT_VCARD_DATA);
  assert.equal(emptyPrefill.customer_name, '');
  assert.equal(emptyPrefill.customer_whatsapp, '');
  assert.equal(emptyPrefill.customer_email, '');
  assert.equal(emptyPrefill.delivery_address, '');

  const filledPrefill = buildInitialCustomerInput({
    ...DEFAULT_VCARD_DATA,
    firstName: 'Salma',
    lastName: 'Benali',
    phone: '+212 6 55 11 22 33',
    email: 'salma@casa.ma',
    address: 'Maarif, Casablanca',
  });
  assert.equal(filledPrefill.customer_name, 'Salma Benali');
  assert.equal(filledPrefill.customer_whatsapp, '+212 6 55 11 22 33');
  assert.equal(filledPrefill.customer_email, 'salma@casa.ma');
  assert.equal(filledPrefill.delivery_address, 'Maarif, Casablanca');
});

test('validateCustomerOrderInput rejects missing or malformed fields and accepts valid input', () => {
  const emptyErrors = validateCustomerOrderInput({
    customer_name: '',
    customer_whatsapp: '123',
    customer_email: 'invalid-email',
    delivery_address: ' ',
  });
  assert.equal(hasValidationErrors(emptyErrors), true);
  assert.equal(emptyErrors.customer_name, true);
  assert.equal(emptyErrors.customer_whatsapp, true);
  assert.equal(emptyErrors.customer_email, true);
  assert.equal(emptyErrors.delivery_address, true);

  const validErrors = validateCustomerOrderInput({
    customer_name: 'Salma Benali',
    customer_whatsapp: '+212 6 55 11 22 33',
    customer_email: 'salma@casa.ma',
    delivery_address: 'Maarif, Casablanca',
  });
  assert.equal(hasValidationErrors(validErrors), false);
});

test('order CRUD lifecycle: add, load, markDelivered, stats, filter, delete', () => {
  const storage = createMemoryStorage();
  const createdAt = new Date('2026-11-29T10:00:00.000Z');
  const deliveredAt = new Date('2026-11-29T12:30:00.000Z');

  const order1 = createOrderRecord({
    customer: {
      customer_name: 'Salma Benali',
      customer_whatsapp: '+212 6 55 11 22 33',
      customer_email: 'salma@casa.ma',
      delivery_address: 'Maarif, Casablanca',
    },
    offer_name: 'JITAL PRO',
    price_label: '49 DH /mois',
    currency: 'MAD',
    vcard_url: 'https://jital-kard.ma/?vcard=abc',
    now: createdAt,
  });

  const order2 = createOrderRecord({
    customer: {
      customer_name: 'Karim Tazi',
      customer_whatsapp: '0661223344',
      customer_email: 'karim@rabat.ma',
      delivery_address: 'Agdal, Rabat',
    },
    offer_name: 'KARD Prestige',
    offer_subtitle: 'Métal Noir & Or',
    price_label: '499 DH',
    currency: 'MAD',
    vcard_url: 'https://jital-kard.ma/?vcard=xyz',
    now: createdAt,
  });

  addOrder(storage, order1);
  addOrder(storage, order2);

  const loaded = loadOrders(storage);
  assert.equal(loaded.length, 2);
  assert.equal(loaded[0].customer_name, 'Karim Tazi');

  const initialStats = computeOrderStats(loaded);
  assert.deepEqual(initialStats, { total: 2, pending: 2, delivered: 0 });

  const { orders: afterDeliver, updated } = markOrderDelivered(storage, order1.id, deliveredAt);
  assert.ok(updated);
  assert.equal(updated.status, 'delivered');
  assert.equal(updated.delivered_at, deliveredAt.toISOString());

  const updatedStats = computeOrderStats(afterDeliver);
  assert.deepEqual(updatedStats, { total: 2, pending: 1, delivered: 1 });

  assert.equal(filterOrders(afterDeliver, 'pending', '').length, 1);
  assert.equal(filterOrders(afterDeliver, 'delivered', '').length, 1);
  assert.equal(filterOrders(afterDeliver, 'all', 'salma').length, 1);
  assert.equal(filterOrders(afterDeliver, 'all', '0661').length, 1);
  assert.equal(filterOrders(afterDeliver, 'all', '21265511').length, 1);
  assert.equal(filterOrders(afterDeliver, 'all', 'not-found').length, 0);

  const afterDelete = deleteOrder(storage, order2.id);
  assert.equal(afterDelete.length, 1);
  assert.equal(afterDelete[0].id, order1.id);
});

test('WhatsApp URL builders format merchant order and 1-click customer delivery messages', () => {
  assert.equal(normalizeWhatsAppDigits('06 55 11 22 33'), '212655112233');
  assert.equal(normalizeWhatsAppDigits('+212 6 55 11 22 33'), '212655112233');

  const order = createOrderRecord({
    customer: {
      customer_name: 'Salma Benali',
      customer_whatsapp: '06 55 11 22 33',
      customer_email: 'salma@casa.ma',
      delivery_address: 'Maarif, Casablanca',
    },
    offer_name: 'KARD Prestige',
    price_label: '499 DH',
    currency: 'MAD',
    vcard_url: 'https://jital-kard.ma/?vcard=test123',
  });

  const merchantUrl = buildMerchantOrderWhatsAppUrl(order, 'fr', '+212600000000');
  assert.ok(merchantUrl.startsWith('https://wa.me/212600000000?text='));
  const decodedMerchant = decodeURIComponent(merchantUrl.split('?text=')[1]);
  assert.ok(decodedMerchant.includes('Salma Benali'));
  assert.ok(decodedMerchant.includes('KARD Prestige'));
  assert.ok(decodedMerchant.includes('Maarif, Casablanca'));

  const deliveryUrl = buildCustomerDeliveryWhatsAppUrl(order, 'fr');
  assert.ok(deliveryUrl.startsWith('https://wa.me/212655112233?text='));
  const decodedDelivery = decodeURIComponent(deliveryUrl.split('?text=')[1]);
  assert.ok(
    decodedDelivery.includes('Bonjour Salma Benali, votre commande JITAL-KARD (KARD Prestige)')
  );
  assert.ok(decodedDelivery.includes('https://jital-kard.ma/?vcard=test123'));
});
