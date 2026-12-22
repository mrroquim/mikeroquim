const { defineConfig, devices } = require('@playwright/test');

const desktop = { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } }, phone = devices['Pixel 7'];

module.exports = defineConfig({
  testMatch: '*.spec.js',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  reporter: process.env.CI ? [['list'], ['github']] : 'list',
  use: { baseURL: 'http://127.0.0.1:4173' },
  // The site sits in a mikeroquim folder, as it does on GitHub Pages, so a link that forgets the folder breaks here too.
  webServer: { command: 'python3 -m http.server 4173 --bind 127.0.0.1 --directory built', url: 'http://127.0.0.1:4173/mikeroquim/', stderr: 'ignore' },
  // Everything runs in light and in dark mode, except the links, which are the same in every size and mode.
  projects: [
    { name: 'desktop', use: { ...desktop, colorScheme: 'light' } },
    { name: 'desktop, dark', testIgnore: 'links.spec.js', use: { ...desktop, colorScheme: 'dark' } },
    { name: 'phone', testIgnore: 'links.spec.js', use: { ...phone, colorScheme: 'light' } },
    { name: 'phone, dark', testIgnore: 'links.spec.js', use: { ...phone, colorScheme: 'dark' } },
  ],
});
