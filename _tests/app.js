const { test, expect } = require('@playwright/test');

test.beforeEach(async ({ page }) => {
  page.on('pageerror', error => expect.soft(error.message, 'JavaScript-Fehler').toBeUndefined());
  await page.goto('./');
});

async function enter(page, values) {
  for (const [id, value] of Object.entries(values)) {
    const field = page.locator('#' + id);
    await field.fill(String(value));
    await field.blur();
  }
}

async function prepare(page, values = {}) {
  // Reset initialisiert in 1.32.4 ovrdAddSource. Erststart separat ohne Reset prüfen.
  await page.getByRole('button', { name: 'Reset', exact: true }).click();
  await page.click('#expandAllBtn');
  await enter(page, values);
}

async function check(page, expected) {
  for (const [id, value] of Object.entries(expected)) {
    const actual = await page.locator('#' + id).evaluate(el => el.value ?? el.textContent);
    expect.soft(actual.trim().replace(/[’']/g, ''), id).toBe(String(value));
  }
}

const key = 'fuelcalc-state-v1.31.5';
module.exports = { test, expect, enter, prepare, check, key };
