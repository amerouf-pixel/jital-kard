import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildOrderWhatsAppUrl,
  DIGITAL_PLANS,
  formatPriceLabel,
  ORDER_WHATSAPP_NUMBER,
  PHYSICAL_PRODUCTS,
} from './pricing';

test('digital and physical catalogs contain exactly 4 items each with MAD and EUR prices', () => {
  assert.equal(DIGITAL_PLANS.length, 4);
  assert.equal(PHYSICAL_PRODUCTS.length, 4);

  for (const plan of DIGITAL_PLANS) {
    assert.ok(plan.price.MAD.fr.main.length > 0);
    assert.ok(plan.price.EUR.fr.main.length > 0);
    assert.ok(plan.features.fr.length >= 4);
    assert.ok(plan.features.en.length >= 4);
    assert.ok(plan.features.ar.length >= 4);
  }

  for (const item of PHYSICAL_PRODUCTS) {
    assert.ok(item.price.MAD.fr.main.includes('DH'));
    assert.ok(item.price.EUR.fr.main.includes('€'));
  }
});

test('formatPriceLabel combines main price, period, and optional yearly note cleanly', () => {
  const proMad = DIGITAL_PLANS.find((p) => p.id === 'pro')!.price.MAD.fr;
  assert.equal(formatPriceLabel(proMad), '49 DH /mois (ou 390 DH/an)');

  const studioEur = DIGITAL_PLANS.find((p) => p.id === 'studio')!.price.EUR.fr;
  assert.equal(formatPriceLabel(studioEur), '29 € à vie');
});

test('buildOrderWhatsAppUrl sanitizes placeholder phone and embeds offer name and price', () => {
  const url = buildOrderWhatsAppUrl('KARD Prestige', '499 DH', 'MAD', 'fr', ORDER_WHATSAPP_NUMBER);
  assert.ok(url.startsWith('https://wa.me/212600000000?text='));
  const decoded = decodeURIComponent(url.split('?text=')[1]);
  assert.ok(decoded.includes('JITAL-KARD'));
  assert.ok(decoded.includes('KARD Prestige'));
  assert.ok(decoded.includes('499 DH'));
});
