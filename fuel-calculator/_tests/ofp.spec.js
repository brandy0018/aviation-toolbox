const { test, expect, prepare, check } = require('./app');

const single = `RLS 3
EZFW 220000
TOW 300000
TOF 80000
BASIC
TAXI 500
TRIP 70000 10:00
ALTN EDDF 2500
FINAL RES 3000
MIN BLOCK 80000
FUEL COST`;

function parse(page, text) {
  return page.evaluate(raw => window.OFPParser.parse(raw), text);
}

test('REG Einzelplan mit ICAO und EZFW-Gegenprobe', async ({ page }) => {
  expect(await parse(page, single)).toMatchObject({
    relValue: '3', ezfw: '220000', _ezfwCalculated: 220000, _ezfwConflict: false,
    taxi: '500', tripFuel: '70000', tripTime: '10:00', altFuel: '2500',
    finalFuel: '3000', minBlock: '80000',
  });
});

test('REG EZFW-Konflikt bleibt erkennbar', async ({ page }) => {
  expect(await parse(page, single.replace('220000', '221000'))).toMatchObject({
    ezfw: '220000', _ezfwConflict: true, _ezfwOcr: '221000',
  });
});

test('REG R05 NOALTN und NO ALTN ohne Kompensationsaddition', async ({ page }) => {
  for (const alt of ['NOALTN 1579', 'NO ALTN 2200']) {
    expect(await parse(page, single.replace('ALTN EDDF 2500', alt))).toMatchObject({
      altFuel: '0', taxi: '500', tripFuel: '70000', finalFuel: '3000', minBlock: '80000',
    });
  }
});

const dual = `BASIC
TAXI 500 TAXI 700
TRIP 70000 10:00 TRIP 74000 10:30
ALTN EDDF 2500 NOALTN 1579
FINAL RES 3000 FINAL RES 3200
MIN BLOCK 80000 MIN BLOCK 85000
FUEL COST`;
const left = { taxi: '500', tripFuel: '70000', tripTime: '10:00', altFuel: '2500', finalFuel: '3000' };
const right = { taxi: '700', tripFuel: '74000', tripTime: '10:30', altFuel: '0', finalFuel: '3200' };

for (const [title, second, chosen] of [
  ['rechts höher', '85000', right], ['links höher', '79000', left], ['Gleichstand links', '80000', left],
]) {
  test('REG Doppelplan ' + title, async ({ page }) => {
    expect(await parse(page, dual.replace('85000', second))).toMatchObject({
      ...chosen, minBlock: chosen === right ? '85000' : '80000',
    });
  });
}

test('REG R04 fehlende Reserve nicht aus Fremdspalte ergänzen', async ({ page }) => {
  expect(await parse(page, dual.replace('FINAL RES 3200', ''))).toMatchObject({
    taxi: '700', finalFuel: '', minBlock: '85000',
  });
});

// Bild ausschliesslich im Browser aus synthetischen Zeilen erzeugen.
async function upload(page) {
  await page.click('#ofpOpenBtn');
  const png = await page.evaluate(text => {
    const canvas = document.createElement('canvas');
    canvas.width = 800;
    canvas.height = 700;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = 'white';
    ctx.fillRect(0, 0, 800, 700);
    ctx.fillStyle = 'black';
    ctx.font = '36px sans-serif';
    text.split('\n').forEach((line, i) => ctx.fillText(line, 40, 60 + i * 55));
    return canvas.toDataURL().split(',')[1];
  }, single);
  await page.setInputFiles('#ofpFile', {
    name: 'synthetic.png', mimeType: 'image/png', buffer: Buffer.from(png, 'base64'),
  });
  await expect(page.locator('#ofpStatus')).toContainText('OCR abgeschlossen', { timeout: 20000 });
}

const previous = { ezfw: 210000, rtow: 330000, taxi: 700, tripFuel: 65000,
  tripTime: '09:00', altFuel: 900, finalFuel: 3100, minBlock: 75000 };

async function review(page, confidence = 99) {
  await prepare(page, previous);
  // Nur die Erkennung ersetzen. Parser, Prüfdialog und Übernahme bleiben echt.
  await page.evaluate(({ text, confidence }) => {
    window.Tesseract = { createWorker: async () => ({
      recognize: async () => ({ data: { text, confidence } }),
      terminate: async () => {},
    }) };
  }, { text: single, confidence });
  await upload(page);
  await check(page, { ...previous, relValue: 'RLS 1' });
}

test('REG Q03 Abbruch erhält vollständige Referenz', async ({ page }) => {
  await review(page);
  await page.click('#ofpClose');
  await check(page, { ...previous, relValue: 'RLS 1' });
});

test('REG Q03 bestätigte Übernahme erhält RTOW', async ({ page }) => {
  await review(page);
  await page.click('#ofpApply');
  await expect(page.locator('#ofpModal')).toBeHidden();
  await check(page, { rtow: 330000, relValue: 'RLS 3', ezfw: 220000, taxi: 500,
    tripFuel: 70000, tripTime: '10:00', altFuel: 2500, finalFuel: 3000, minBlock: 80000 });
});

test('SOLL Q03 R09 ungültiges letztes Feld verhindert Teilübernahme', async ({ page }) => {
  await review(page);
  await page.fill('[data-id="minBlock"]', 'X');
  await page.click('#ofpApply');
  await expect(page.locator('#ofpStatus')).toContainText('Ungültig');
  await check(page, { ...previous, relValue: 'RLS 1' });
});

test.describe('Offline', () => {
  test.use({ serviceWorkers: 'allow' });
  test('REG Neustart im neuen Tab und erste echte lokale OCR', async ({ page, context, baseURL }) => {
    test.setTimeout(60000);
    await page.evaluate(async () => {
      await navigator.serviceWorker.ready;
      if (!navigator.serviceWorker.controller)
        await new Promise(resolve => navigator.serviceWorker.addEventListener('controllerchange', resolve, { once: true }));
    });
    await context.setOffline(true);
    const offline = await context.newPage();
    offline.on('pageerror', error => expect.soft(error.message).toBeUndefined());
    await page.close();
    const response = await offline.goto(baseURL);
    expect(response.fromServiceWorker()).toBe(true);
    await prepare(offline, { finalFuel: 3000, altFuel: 0, gaTime: 5 });
    await check(offline, { remaining: 3500 });
    await upload(offline);
    await expect(offline.locator('[data-id="minBlock"]')).toHaveValue('80.000');
    await expect(offline.locator('[data-id="taxi"]')).toHaveValue('500');
  });
});

test('Q03 Lücken bestätigen, Altwert bewusst wählen und Bestätigung zurücksetzen', async ({ page }) => {
  await review(page);
  await expect(page.locator('#ofpConfirm')).toBeHidden();
  await page.fill('[data-id="ezfw"]', '221000');
  await expect(page.locator('#ofpConfirm')).toBeVisible();
  await page.fill('[data-id="ezfw"]', '220000');
  await expect(page.locator('#ofpConfirm')).toBeHidden();
  await page.fill('[data-id="taxi"]', '');
  await page.fill('[data-id="altFuel"]', '');
  await page.fill('[data-id="relValue"]', '');
  await page.click('#ofpApply');
  await check(page, { ...previous, relValue: 'RLS 1' });
  await page.check('#ofpConfirm');
  await page.getByRole('button', { name: /TAXI FUEL Altwert/ }).click();
  await expect(page.locator('#ofpConfirm')).not.toBeChecked();
  await expect(page.locator('[data-id="taxi"]')).toHaveValue('700');
  await page.check('#ofpConfirm');
  await page.click('#ofpApply');
  await page.reload();
  await check(page, { relValue: '', taxi: 700, altFuel: '', tripFuel: 70000, rtow: 330000, block: '—' });
});

test('Q03 Sperren, feldübergreifende Korrektur und bestätigte Ausnahme', async ({ page }) => {
  await review(page);
  for (const [id,bad,good] of [
    ['ezfw','239951','220000'], ['tripFuel','154230','70000'], ['tripFuel','0','70000'],
    ['tripTime','00:00','10:00'], ['tripTime','10:60','10:00'], ['finalFuel','0','3000'],
    ['taxi','-1','500'], ['taxi','1.2','500'], ['minBlock','154230','80000'],
  ]) {
    await page.fill('[data-id="'+id+'"]', bad);
    await page.click('#ofpApply');
    await expect(page.locator('#ofpStatus')).toContainText('Ungültig');
    await check(page, { ...previous, relValue: 'RLS 1' });
    await page.fill('[data-id="'+id+'"]', good);
  }
  await page.fill('[data-id="minBlock"]', '69000');
  await page.click('#ofpApply');
  await expect(page.locator('#ofpStatus')).toContainText('Ungültig');
  await page.fill('[data-id="tripFuel"]', '60000');
  await expect(page.locator('#ofpNotice')).toBeEmpty();
  await page.fill('[data-id="taxi"]', '0');
  await page.click('#ofpApply');
  await check(page, previous);
  await page.check('#ofpConfirm');
  await page.click('#ofpApply');
  await check(page, { taxi: 0, minBlock: 69000, tripFuel: 60000, rtow: 330000 });
});

test('Q03 vollständig leerer Entwurf bleibt gesperrt', async ({ page }) => {
  await review(page);
  for(const field of await page.locator('#ofpRows input').all()) await field.fill('');
  await page.click('#ofpApply');
  await expect(page.locator('#ofpStatus')).toContainText('Alle Felder sind leer');
  await check(page, { ...previous, relValue: 'RLS 1' });
});

test('Q03 geringe OCR-Konfidenz erfordert Bestätigung trotz plausibler Werte', async ({ page }) => {
  await review(page, 79);
  await page.click('#ofpApply');
  await check(page, previous);
  await page.check('#ofpConfirm');
  await page.click('#ofpApply');
  await check(page, { tripFuel: 70000, ezfw: 220000, rtow: 330000 });
});

test('RLS aus kleiner eingerahmter Kopfzeile unter App-Leisten', async ({ page }) => {
  await checkHeader(page, false, '4');
});

test('RLS aus Kopfzeile mit blassem Rahmen', async ({ page }) => {
  await checkHeader(page, true, '12');
});

async function checkHeader(page, faint, expected) {
  test.setTimeout(60000);
  await page.click('#ofpOpenBtn');
  const png = await page.evaluate(faint => {
    const canvas = document.createElement('canvas');
    canvas.width = 900;
    canvas.height = 1280;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#222';
    ctx.fillRect(0, 0, 900, 1280);
    ctx.fillStyle = 'white';
    ctx.font = '18px sans-serif';
    ctx.fillText('Flight: XX123                       Flight plan                     Print All', 12, 126);
    ctx.fillRect(24, 169, 852, 1111);
    ctx.fillStyle = '#ddd';
    ctx.lineWidth = 2;
    ctx.fillRect(100, 208, 700, 24);
    if (faint) ctx.strokeStyle = '#ccc';
    ctx.strokeRect(100, 208, 700, 24);
    ctx.strokeStyle = 'black';
    ctx.strokeRect(100, 241, 700, 62);
    ctx.strokeRect(100, 241, 155, 62);
    ctx.strokeRect(485, 241, 230, 62);
    ctx.fillStyle = '#555';
    ctx.font = '14px "Courier New", monospace';
    ctx.fillText('XX123     01Jan26Z    AAA/BBB      RLS ' + (faint ? '12' : '4') + ' / 31Dec25 22.30Z             1/7', 105, 225);
    ctx.fillText('XXX123         AAAA/AAA   00.30Z         Taxi out   .20', 105, 257);
    ctx.fillText('               BBBB/BBB   09.30Z         Taxi in    .04', 105, 278);
    ctx.filter = 'blur(0.95px)';
    ctx.drawImage(canvas, 0, 0);
    return canvas.toDataURL('image/png').split(',')[1];
  }, faint);
  await page.setInputFiles('#ofpFile', {
    name: 'header.png', mimeType: 'image/png', buffer: Buffer.from(png, 'base64'),
  });
  await expect(page.locator('#ofpStatus')).toContainText('OCR abgeschlossen', { timeout: 30000 });
  await expect(page.locator('[data-id="relValue"]')).toHaveValue(expected);
}

test('Mobile OFP-Prüfung passt mit Diagnose und Vergleichswerten in die Displaybreite', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await review(page);
  await page.locator('#ezfwDiagnostic summary').click();
  for (const width of [375, 320, 402, 768]) {
    await page.setViewportSize({ width, height: 812 });
    for (const selector of ['#ofpModal', '.ofp-review-scroll', '#ezfwRaw']) {
      expect(await page.locator(selector).evaluate(el => el.scrollWidth <= el.clientWidth), selector).toBe(true);
    }
    await expect(page.locator('#ofpRows tr')).toHaveCount(8);
    await expect(page.locator('#ofpRows input').first()).toBeVisible();
  }
});
