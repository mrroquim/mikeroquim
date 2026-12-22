const { defineConfig, devices } = require('@playwright/test');

module.exports = defineConfig({
  testMatch: '*.spec.js',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  reporter: process.env.CI ? [['list'], ['github']] : 'list',
  use: { baseURL: 'http://127.0.0.1:4173' },
  // The site sits in a mikeroquim folder, as it does on GitHub Pages, so a link that forgets the folder breaks here too.
  webServer: { command: 'python3 -m http.server 4173 --bind 127.0.0.1 --directory built', url: 'http://127.0.0.1:4173/mikeroquim/', stderr: 'ignore' },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } },
    // the links are the same at every width
    { name: 'phone', testIgnore: 'links.spec.js', use: { ...devices['Pixel 7'] } },
  ],
});
