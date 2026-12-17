const { defineConfig } = require('@playwright/test');
const { existsSync } = require('node:fs');

const baseURL = 'http://127.0.0.1:4173/aviation-toolbox/fuel-calculator/';
module.exports = defineConfig({
  workers: 1,
  reporter: 'list',
  webServer: { command: 'node server.js', url: baseURL },
  use: {
    baseURL, browserName: 'chromium', serviceWorkers: 'block',
    actionTimeout: 5000,
    launchOptions: {
      executablePath: process.env.CHROMIUM_PATH ||
        (existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined),
    },
  },
});
