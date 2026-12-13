const { test, expect, enter, prepare, check, key } = require('./app');

const trip = { tripFuel: 60000, tripTime: '10:00' };
const hold = { finalFuel: 3050, altFuel: 1850, gaTime: 20, holdATime: 30 };

test('REG Referenzrechnung inkl. Additions, WC und Massen', async ({ page }) => {
  await prepare(page, { minBlock: 80000, ezfw: 222222, rtow: 340000, taxi: 500,
    tripFuel: 75500, tripTime: '11:10', ...hold, contFuel: 1200, hsFuel: 500,
    extraTime: 5, apuFuel: 0 });
  await check(page, { remA: 8133, remB: 8133, extraFuel: 563, total: 86396,
    weight: 1791, block: 88187, blockDepartureRem: 10396, etow: 309909,
    lzfw: 239950, zfwBalanceValue: 17728, towBalanceValue: 30091 });
});

test('REG RF Automatik und manuelles HOLD B', async ({ page }) => {
  await prepare(page, { finalFuel: 3000, altFuel: 2500, gaTime: 10, holdATime: 5 });
  await check(page, { remA: 4500, remB: 5500, remaining: 5500 });
  await page.click('#autoBtn');
  await enter(page, { holdBTime: 7 });
  await check(page, { remaining: 6200, holdATime: 22 });
  await expect(page.locator('#noAltnBtn')).not.toBeChecked();
});

test('REG WC mindestens null, APU nach WC, Minimumwarnung', async ({ page }) => {
  await prepare(page, { ...trip, minBlock: 70000, finalFuel: 3000, altFuel: 0, taxi: 500, apuFuel: 100 });
  await check(page, { weight: 0, block: 63600, apuTimeRead: '00:25' });
  await expect(page.locator('#check')).toContainText('BELOW MINIMUM');
  await enter(page, { minBlock: 53500 });
  await check(page, { weight: 2800, block: 66400 });
});

async function manualBlock(page) {
  await prepare(page, { rtow: 330000, ezfw: 231000, taxi: 1000 });
  await page.click('#overrideBtn');
  await enter(page, { block: 100000 });
}

test('REF 1.32.4 R12 historisches LZFW ohne Taxi', async ({ page }) => {
  test.skip(await page.evaluate(() => APP_VERSION !== '1.32.4'), 'Nur historische Version');
  await manualBlock(page);
  await check(page, { lzfw: 230000 });
});

test('SOLL Q01 R12 Taxi bei bindendem RTOW', async ({ page }) => {
  await manualBlock(page);
  await check(page, { lzfw: 231000, etow: 330000, zfwBalanceValue: 0 });
});

test('REG Q04 manueller Block führt bei Masse und Tankwarnung', async ({ page }) => {
  await manualBlock(page);
  await check(page, { etow: 330000, towBalanceValue: 0 });
  await enter(page, { block: 154230 });
  await expect(page.locator('#check')).toContainText('ABOVE MAX TANK');
  await check(page, { etow: 384230 });
});

test('REG Q04 manuelles RF, Additions und WC', async ({ page }) => {
  await prepare(page, { ...trip, finalFuel: 3000, minBlock: 60000, taxi: 500 });
  await page.click('#overrideBtn');
  await enter(page, { block: 80000, manualRf: 5000, ovrdCont: 1500 });
  await check(page, { block: 80000, blockSelectedRem: 5000, blockDepartureRem: 6500, weight: 1960 });
  await expect(page.locator('#extraFuel')).not.toBeEditable();
});

test('SOLL Q02 R07 fehlendes Minimum entzieht WC und Block', async ({ page }) => {
  await prepare(page, { ...trip, minBlock: 60000, finalFuel: 3000, taxi: 500, altFuel: 0 });
  await check(page, { weight: 980, block: 64480 });
  await enter(page, { minBlock: '' });
  await check(page, { weight: '—', block: '—', remaining: 3000 });
});

test('SOLL Q02 ALTN null ist bekannt, leer ist unbekannt', async ({ page }) => {
  await prepare(page, { finalFuel: 3000, altFuel: 0, gaTime: 5 });
  await check(page, { remB: 3500 });
  await enter(page, { altFuel: '' });
  await check(page, { remB: '—', remA: 3500 });
});

test('SOLL Q05 A R13 Extra in beiden Richtungen nach Flusswechsel', async ({ page }) => {
  await prepare(page, { ...trip, extraTime: 5 });
  await check(page, { extraFuel: 500 });
  await enter(page, { tripFuel: 72000 });
  await check(page, { extraTime: 5, extraFuel: 600 });
  await enter(page, { extraFuel: 600, tripFuel: 60000 });
  await check(page, { extraTime: 6, extraFuel: 600 });
});

test('SOLL Q05 B R17 Wechsel ohne Rundungsverlust', async ({ page }) => {
  await prepare(page, hold);
  await check(page, { remaining: 8133 });
  for (let i = 0; i < 3; i++) {
    await page.click('#autoBtn');
    await check(page, { remaining: 8133 });
    await page.click('#noAltnBtn');
  }
  await check(page, { remaining: 8133 });
});

test('REG R01 Erststart ohne Reset speichert Eingaben', async ({ page }) => {
  await page.click('#expandAllBtn');
  await enter(page, { taxi: 500 });
  await expect.poll(() => page.evaluate(k => localStorage.getItem(k), key)).not.toBeNull();
  await page.reload();
  await check(page, { taxi: 500 });
});

test('REG Speichern nach Reset, Reload und erneuter Reset', async ({ page }) => {
  await prepare(page, { ...trip, taxi: 500 });
  await expect.poll(() => page.evaluate(k => JSON.parse(localStorage.getItem(k))?.values.taxi, key)).toBe('500');
  await page.reload();
  await check(page, { taxi: 500, tripFuel: 60000 });
  await page.getByRole('button', { name: 'Reset', exact: true }).click();
  await check(page, { taxi: '', tripFuel: '', relValue: 'RLS 1' });
  await expect(page.locator('#referenceBody')).toBeVisible();
  await expect(page.locator('#noAltnBtn')).toBeChecked();
  expect(await page.evaluate(k => localStorage.getItem(k), key)).toBeNull();
});

test('SOLL Q04 R14 Overview verwendet manuelles RF und Additions', async ({ page }) => {
  await prepare(page, { ...trip, finalFuel: 3000, altFuel: 0, minBlock: 60000, taxi: 500 });
  await page.click('#overrideBtn');
  await enter(page, { block: 80000, manualRf: 5000, ovrdCont: 1500 });
  await check(page, { overviewGrandFuel: 67000, overviewBlockFuel: 80000 });
});

test('SOLL Q05 A Extra-Zeit führt auch nach Reload', async ({ page }) => {
  await prepare(page, { ...trip, extraTime: 5 });
  await expect.poll(() => page.evaluate(k => JSON.parse(localStorage.getItem(k))?.values.extraTime, key)).toBe('5');
  await page.reload();
  await page.click('#expandAllBtn');
  await check(page, { extraTime: 5, extraFuel: 500 });
  await enter(page, { tripFuel: 72000 });
  await check(page, { extraTime: 5, extraFuel: 600 });
});

test('REG R01 erster Override-Zugriff ohne Reset', async ({ page }) => {
  await page.click('#expandAllBtn');
  await page.click('#overrideBtn');
  await expect(page.locator('#block')).toBeEditable();
});

test('SOLL Q01 R12 Taxi mit berechnetem Block und MTOW-Grenze', async ({ page }) => {
  await prepare(page, { ...trip, tripFuel: 116000, finalFuel: 3000, altFuel: 0,
    taxi: 1000, minBlock: 120000, rtow: 330000, ezfw: 211000 });
  await check(page, { block: 120000, lzfw: 211000, etow: 330000 });
  for (const rtow of [360000, '']) {
    await enter(page, { rtow });
    await check(page, { rtowCalc: 351534, lzfw: 232534 });
  }
});
