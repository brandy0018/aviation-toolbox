const { openSections, test, expect, enter, prepare, check, key } = require('./app');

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
  await check(page, { remB: 3500, overviewBraceNote: 'No ALTN planned' });
  await enter(page, { altFuel: '' });
  await check(page, { remB: '—', remA: 3500, overviewBraceNote: '—' });
  await enter(page, { altFuel: 200 });
  await check(page, { overviewBraceNote: 'Alternate + 3 min' });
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
  await openSections(page);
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
  await expect(page.locator('#referenceBody')).toBeHidden();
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
  await openSections(page);
  await check(page, { extraTime: 5, extraFuel: 500 });
  await enter(page, { tripFuel: 72000 });
  await check(page, { extraTime: 5, extraFuel: 600 });
});

test('REG R01 erster Override-Zugriff ohne Reset', async ({ page }) => {
  await openSections(page);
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

const complete = { ...trip, minBlock: 70000, finalFuel: 3000, altFuel: 0, taxi: 500, ezfw: 220000 };

test('Q02 Reserve und Trip Fuel einzeln entfernen und wieder einsetzen', async ({ page }) => {
  await prepare(page, complete);
  await enter(page, { finalFuel: '' });
  await check(page, { remA: '—', remaining: '—', overviewTotalFuel: '—', block: '—',
    overviewBurnoffFuel: 60500, etow: '—', towBalanceValue: '—', check: '' });
  await enter(page, { finalFuel: 3000, tripFuel: '' });
  await check(page, { remaining: 3000, overviewBurnoffFuel: '—', overviewGrandFuel: '—',
    weight: '—', block: '—', lzfw: '—' });
  await enter(page, { tripFuel: 60000 });
  await check(page, { block: 63500, etow: 283000 });
});

test('Q02 Trip Time fehlt bei Extra aus Minuten oder direkten kg', async ({ page }) => {
  await prepare(page, { ...complete, extraTime: 5 });
  await enter(page, { tripTime: '' });
  await check(page, { overviewContTime: '—', overviewExtraFuel: '—', block: '—', blockDepartureRem: '—' });
  await enter(page, { tripTime: '10:00' });
  await check(page, { extraFuel: 500, block: 64000 });
  await enter(page, { extraFuel: 0 });
  await check(page, { extraTime: 0 });
  await enter(page, { tripTime: '' });
  await check(page, { overviewExtraTime: '—', overviewExtraFuel: 0, block: 63500 });
});

test('Q02 manueller Block bleibt bei fehlendem EZFW oder Taxi erhalten', async ({ page }) => {
  await manualBlock(page);
  await enter(page, { ezfw: '' });
  await check(page, { lzfw: 231000, etow: '—', zfwBalanceValue: '—', towBalanceValue: '—' });
  await enter(page, { ezfw: 230000, taxi: '' });
  await check(page, { overviewBlockFuel: 100000, lzfw: '—', etow: '—', towBalanceMark: '' });
  await enter(page, { taxi: 0 });
  await check(page, { block: 100000, lzfw: 230000, etow: 330000 });
});

test('Q02 OVRD mit expliziter Null und fehlender Umrechnungsgrundlage', async ({ page }) => {
  await prepare(page, complete);
  await page.click('#overrideBtn');
  await enter(page, { block: 80000, manualRt: 50, ovrdAddTime: 0 });
  await check(page, { manualRf: 5000, ovrdCont: 0, blockDepartureRem: 5000, weight: 0 });
  await enter(page, { finalFuel: '' });
  await check(page, { manualRf: '', blockSelectedRem: '—', weight: '—', etow: 299500 });
  await enter(page, { manualRf: 5000, tripTime: '', ovrdCont: 0 });
  await check(page, { manualRt: '', ovrdAddTime: '', blockDepartureRem: 5000, weight: 0 });
});

test('Q02 fehlendes ALTN sperrt Automatik bis zur bewussten Auswahl', async ({ page }) => {
  await prepare(page, complete);
  await enter(page, { altFuel: '' });
  await check(page, { remA: 3000, remB: '—', remaining: '—', overviewTotalFuel: '—', block: '—' });
  await page.click('#noAltnBtn');
  await check(page, { remaining: 3000, block: 63500 });
  await enter(page, { altFuel: 4000 });
  await check(page, { remaining: 7000 });
});

test('Q02 fehlende OVRD-Komponenten bei vollständigen Normalwerten', async ({ page }) => {
  await prepare(page, complete);
  await page.click('#overrideBtn');
  await enter(page, { block: 80000, ovrdCont: 0 });
  await check(page, { weight: '—', blockSelectedRem: '—', blockDepartureRem: '—', etow: 299500 });
  await enter(page, { manualRf: 5000, ovrdCont: '' });
  await check(page, { weight: '—', blockSelectedRem: 5000, blockDepartureRem: '—', lzfw: 239950 });
  await enter(page, { ovrdCont: 0 });
  await check(page, { weight: 0, blockDepartureRem: 5000 });
});

test('Q02 Extra-Altdaten ohne Quelle bleiben ohne Fluss aus den Summen', async ({ page }) => {
  await prepare(page, { ...complete, extraTime: 5 });
  await expect.poll(() => page.evaluate(k => JSON.parse(localStorage.getItem(k))?.values.extraFuel, key)).toBe('500');
  // Recreate a 1.32.7 snapshot without source metadata.
  await page.evaluate(k => {
    const state = JSON.parse(localStorage.getItem(k));
    delete state.extraSource;
    delete state.legacyRates;
    localStorage.setItem(k, JSON.stringify(state));
  }, key);
  await page.reload();
  await openSections(page);
  await enter(page, { tripTime: '' });
  await check(page, { overviewExtraTime: '—', overviewExtraFuel: '—', total: '—', block: '—' });
  await page.reload();
  await check(page, { extraTime: 5, extraFuel: 500, block: '—' });
});

test('Q05 A Altbestand bleibt nach Flusswechsel bis zur manuellen Wahl gesperrt', async ({ page }) => {
  await page.evaluate(k => localStorage.setItem(k, JSON.stringify({ values: {
    tripFuel: '60000', tripTime: '10:00', extraTime: '5', extraFuel: '500',
  } })), key);
  await page.reload();
  await openSections(page);
  await check(page, { overviewExtraFuel: 500 });
  await enter(page, { tripFuel: 72000 });
  await check(page, { extraTime: 5, extraFuel: 500, overviewExtraFuel: '—' });
  await enter(page, { tripFuel: 60000 });
  await check(page, { overviewExtraFuel: '—' });
  await enter(page, { extraFuel: 600 });
  await page.reload();
  await openSections(page);
  await enter(page, { tripFuel: 72000 });
  await check(page, { extraTime: 5, extraFuel: 600, overviewExtraFuel: 600 });
});

test('Q05 A beide OVRD-Paare behalten die Führung nach Reload', async ({ page }) => {
  await prepare(page, complete);
  await page.click('#overrideBtn');
  await enter(page, { ovrdAddTime: 5, manualRt: 50 });
  await page.reload();
  await openSections(page);
  await enter(page, { tripFuel: 72000, finalFuel: 3600 });
  await check(page, { ovrdCont: 600, manualRf: 6000, blockDepartureRem: 6600 });
  await enter(page, { ovrdCont: 600, manualRf: 6000 });
  await page.reload();
  await openSections(page);
  await enter(page, { tripFuel: 60000, finalFuel: 3000 });
  await check(page, { ovrdAddTime: 6, manualRt: 60, blockDepartureRem: 6600 });
});

test('Q05 B exaktes HOLD nach Reload bis zur manuellen Eingabe', async ({ page }) => {
  await prepare(page, hold);
  await page.click('#autoBtn');
  await check(page, { holdBTime: 32, remaining: 8133 });
  await page.reload();
  await openSections(page);
  await check(page, { holdBTime: 32, remaining: 8133 });
  await enter(page, { holdBTime: 32 });
  await check(page, { remaining: 8153 });
  await page.click('#noAltnBtn');
  await page.reload();
  await check(page, { holdATime: 30, remaining: 8153 });
  await openSections(page);
  await enter(page, { holdATime: '30.2' });
  await check(page, { holdATime: 30, remaining: 8154 });
  await page.click('#autoBtn');
  await check(page, { remaining: 8154 });
});

test('Q04 aktive Komponenten, APU nach WC und Briefing auch nach Reload', async ({ page }) => {
  await prepare(page, { ...complete, tripFuel: 70000, minBlock: 75000, contFuel: 200, apuFuel: 100 });
  await page.click('#overrideBtn');
  await enter(page, { block: 80000, manualRf: 6000, ovrdCont: 1400 });
  await check(page, { total: 77900, weight: 812, calculatedBlockFuel: 78812, blockDelta: '+1188' });
  await page.reload();
  await page.click('#briefingBtn');
  await check(page, { overviewTotalTime: 60, overviewTotalFuel: 6000, overviewBurnoffFuel: 70500,
    overviewAddTime: 12, overviewAddFuel: 1400, overviewGrandFuel: 77900, overviewApuFuel: 100,
    overviewWeightCorrection: 812, overviewCalculatedBlock: 78812, overviewBlockDelta: '+1188',
    overviewBlockFuel: 80000, etow: 299500 });
  await expect(page.locator('#overviewBlockDelta')).toBeVisible();
  await expect(page.locator('#overviewRemfBrace')).toBeHidden();
  await expect(page.locator('#overviewContFuel')).toBeHidden();
  await openSections(page);
  for (const id of ['apuFuel', 'contFuel', 'extraTime', 'holdATime'])
    await expect(page.locator('#'+id)).not.toBeEditable();
  await page.click('#overrideBtn');
  await expect(page.locator('#apuFuel')).toBeEditable();
  await expect(page.locator('#overviewContFuel')).toBeVisible();
  await expect(page.locator('#blockDelta')).toBeHidden();
  await expect(page.locator('#overviewBlockDelta')).toBeHidden();
  await check(page, { overviewGrandFuel: 73700, overviewBlockFuel: 73800 });
});

test('Q04 Δ Block bleibt informativ bei beiden Vorzeichen, Null und Lücken', async ({ page }) => {
  await prepare(page, { ...complete, tripFuel: 70000, minBlock: 80000 });
  await page.click('#overrideBtn');
  await enter(page, { manualRf: 8000, ovrdCont: 1500 });
  for (const [block, delta] of [[81000, '+1000'], [80000, '0'], [79000, '−1000']]) {
    await enter(page, { block });
    await check(page, { block, calculatedBlockFuel: 80000, blockDelta: delta, overviewBlockDelta: delta });
    await expect(page.locator('#blockDelta')).toHaveClass(block<80000 ? /delta-negative/ : /^$/);
  }
  await expect(page.locator('#check')).toContainText('BELOW MINIMUM');
  await enter(page, { ovrdCont: '' });
  await check(page, { block: 79000, overviewGrandFuel: '—', calculatedBlockFuel: '—',
    overviewBlockDelta: '—', overviewTotalFuel: 8000, etow: 298500 });
  await enter(page, { ovrdCont: 0, minBlock: '' });
  await check(page, { overviewGrandFuel: 78500, blockDelta: '—', weight: '—', block: 79000 });
});

test('OVERVIEW zeigt Total minus MIN BLOCK vor WC und APU', async ({ page }) => {
  await prepare(page, { ...complete, apuFuel: 100 });
  await check(page, { overviewMinLabel: 'Below minimum', overviewMinDelta: '−6500' });
  await enter(page, { minBlock: 63500 });
  await check(page, { overviewMinLabel: 'At minimum', overviewMinDelta: 0 });
  await page.click('#overrideBtn');
  await enter(page, { block: 80000, manualRf: 5000, ovrdCont: 900 });
  await check(page, { overviewMinLabel: 'Above minimum', overviewMinDelta: '+2900', weight: 812 });
  await enter(page, { minBlock: '' });
  await check(page, { overviewMinDelta: '—' });
});

test('DeIce erhöht Block und ETOW ohne WC oder Taxi-Gutschrift und bleibt im Override erhalten', async ({ page }) => {
  await prepare(page, { ...trip, minBlock: 53500, finalFuel: 3000, altFuel: 0,
    taxi: 500, apuFuel: 100, ezfw: 220000, rtow: 300000 });
  await check(page, { block: 66400, overviewDeIceFuel: 0 });
  await enter(page, { deIceFuel: 300 });
  await check(page, { total: 63500, weight: 2800, taxi: 500, block: 66700,
    overviewDeIceFuel: 300, etow: 286200, lzfw: 233800 });
  await page.click('#overrideBtn');
  await enter(page, { manualRf: 3000, ovrdCont: 0, block: 67000 });
  await page.reload();
  await expect(page.locator('#deIceFuel')).not.toBeEditable();
  await check(page, { deIceFuel: 300, calculatedBlockFuel: 66700, blockDelta: '+300',
    block: 67000, etow: 286500, lzfw: 233500 });
  await prepare(page);
  await check(page, { overviewDeIceFuel: 0 });
});

test('Fuel Components öffnet alle drei Bereiche gemeinsam und zeigt beide RF-Optionen nebeneinander', async ({ page }) => {
  await page.click('#remfCollapseBtn');
  for (const width of [320, 375, 768]) {
    await page.setViewportSize({ width, height: 850 });
    const a = await page.locator('#aCard').boundingBox();
    const b = await page.locator('#bCard').boundingBox();
    expect(b.y).toBe(a.y);
    expect(b.x).toBeGreaterThan(a.x + a.width);
    expect(b.x + b.width).toBeLessThanOrEqual(width);
  }
  await page.click('#selectedCard summary');
  await expect(page.locator('#selectedAltn')).toBeVisible();
  for (const id of ['gaTime', 'extraFuel', 'deIceFuel']) await expect(page.locator('#' + id)).toBeVisible();
  await page.click('#remfCollapseBtn');
  for (const id of ['gaTime', 'extraFuel', 'deIceFuel']) await expect(page.locator('#' + id)).toBeHidden();
});

test('Reset bestätigt offene und geschlossene REFERENCE jeweils mit einem Lichtimpuls', async ({ page }) => {
  const button = page.locator('#referenceCollapseBtn');
  const card = page.locator('.card:has(> #referenceBody)');
  await button.click();
  for (let i = 0; i < 2; i++) {
    await page.getByRole('button', { name: 'Reset', exact: true }).click();
    await expect(button).toHaveAttribute('aria-expanded', 'false');
    await expect(page.locator('#referenceBody')).toBeHidden();
    await expect(card).toHaveCSS('animation-name', 'resetPulse');
    await expect(card).toHaveCSS('animation-iteration-count', '1');
    await expect(card).toHaveCSS('animation-name', 'none');
  }
});

test('Kopfzeile hat gleich hohe Bedienelemente ohne Sammelschalter', async ({ page }) => {
  await expect(page.locator('#expandAllBtn')).toHaveCount(0);
  for (const width of [320, 375, 768]) {
    await page.setViewportSize({ width, height: 800 });
    const controls = await page.locator('.top-actions button, #relValue').evaluateAll(
      elements => elements.map(el => el.getBoundingClientRect()));
    expect(controls).toHaveLength(6);
    for (const control of controls) {
      expect(control.height).toBe(controls[0].height);
      expect(control.right).toBeLessThanOrEqual(width);
    }
  }
  await page.click('#briefingBtn');
  await expect(page.locator('#overviewBody')).toBeVisible();
  await expect(page.locator('#massPerfBody')).toBeVisible();
});
