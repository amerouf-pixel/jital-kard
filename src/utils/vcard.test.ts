import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildGoogleMapsUrl,
  buildVCard40,
  buildWhatsAppUrl,
  consumeDailyCredit,
  DAILY_AI_LIMIT,
  decodeShareableVCardParam,
  encodeShareableVCardUrl,
  getDailyCreditsState,
  slugifyFilename,
  type StorageLike,
} from './vcard';
import { DEFAULT_VCARD_DATA, type VCardData } from '../types/vcard';

function createMemoryStorage(): StorageLike {
  const map = new Map<string, string>();
  return {
    getItem: (key: string) => map.get(key) ?? null,
    setItem: (key: string, value: string) => {
      map.set(key, value);
    },
  };
}

test('buildVCard40 generates valid RFC 6350 vCard 4.0 payload with optional photo', () => {
  const sample: VCardData = {
    ...DEFAULT_VCARD_DATA,
    firstName: 'Youssef',
    lastName: 'El Mansouri',
    jobTitle: 'Cloud & AI Architect',
    company: 'Atlas Digital, Inc.',
    phone: '+212 6 61 24 89 10',
    email: 'youssef@atlasdigital.ma',
    address: "Boulevard d'Anfa, Casablanca",
    photoBase64: 'data:image/jpeg;base64,AAAA',
  };

  const fullVcf = buildVCard40(sample, { includePhoto: true });
  assert.match(fullVcf, /^BEGIN:VCARD\r\nVERSION:4\.0/);
  assert.match(fullVcf, /N:El Mansouri;Youssef;;;/);
  assert.match(fullVcf, /FN:Youssef El Mansouri/);
  assert.match(fullVcf, /ORG:Atlas Digital\\, Inc\./);
  assert.match(fullVcf, /TEL;TYPE="cell,voice";VALUE=uri:tel:\+212661248910/);
  assert.match(fullVcf, /PHOTO:data:image\/jpeg;base64,AAAA/);
  assert.match(fullVcf, /END:VCARD$/);

  const qrVcf = buildVCard40(sample, { includePhoto: false });
  assert.doesNotMatch(qrVcf, /PHOTO:/);
});

test('buildWhatsAppUrl sanitizes numbers and handles empty/short phones safely', () => {
  assert.equal(buildWhatsAppUrl(''), null);
  assert.equal(buildWhatsAppUrl('123'), null);

  const waUrl = buildWhatsAppUrl('+212 6 61-24.89.10', 'Youssef');
  assert.ok(waUrl?.startsWith('https://wa.me/212661248910?text='));

  const intlZeroZero = buildWhatsAppUrl('0033 6 12 34 56 78');
  assert.ok(intlZeroZero?.startsWith('https://wa.me/33612345678?text='));
});

test('buildGoogleMapsUrl encodes postal address cleanly', () => {
  assert.equal(buildGoogleMapsUrl('   '), null);
  assert.equal(
    buildGoogleMapsUrl('Casablanca, Maroc'),
    'https://www.google.com/maps/search/?api=1&query=Casablanca%2C%20Maroc'
  );
});

test('daily AI credit quota enforces 5 generations/day and resets on next day', () => {
  const storage = createMemoryStorage();
  const day1 = '2026-11-29';
  const day2 = '2026-11-30';

  let state = getDailyCreditsState(storage, day1);
  assert.equal(state.remaining, DAILY_AI_LIMIT);
  assert.equal(state.used, 0);

  for (let i = 1; i <= 6; i++) {
    state = consumeDailyCredit(storage, day1);
  }
  assert.equal(state.used, 5);
  assert.equal(state.remaining, 0);

  const nextDayState = getDailyCreditsState(storage, day2);
  assert.equal(nextDayState.used, 0);
  assert.equal(nextDayState.remaining, 5);
});

test('NFC share URL round-trips UTF-8 Arabic and French card data', () => {
  const custom: VCardData = {
    ...DEFAULT_VCARD_DATA,
    firstName: 'يوسف',
    lastName: 'المنصوري',
    jobTitle: 'Directeur Création & IA',
    address: 'الدار البيضاء، المغرب',
    style: 'geometrique',
  };

  const url = encodeShareableVCardUrl('https://jital-kard.ma/', custom);
  const param = new URL(url).searchParams.get('vcard');
  const decoded = decodeShareableVCardParam(param);

  assert.ok(decoded);
  assert.equal(decoded.firstName, 'يوسف');
  assert.equal(decoded.lastName, 'المنصوري');
  assert.equal(decoded.jobTitle, 'Directeur Création & IA');
  assert.equal(decoded.address, 'الدار البيضاء، المغرب');
  assert.equal(decoded.style, 'geometrique');
});

test('slugifyFilename strips accents and produces safe filenames', () => {
  assert.equal(slugifyFilename('Élodie', 'Bennani-Fès'), 'elodie-bennani-fes');
  assert.equal(slugifyFilename('', ''), 'vcard');
});
