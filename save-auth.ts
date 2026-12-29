import { chromium } from '@playwright/test';

(async () => {
  // Uses your real installed Chrome so Google Sign-In doesn't block the login
  const browser = await chromium.launch({
    headless: false,
    channel: 'chrome',
  });
  const context = await browser.newContext();
  const page = await context.newPage();

  await page.goto('https://www.perplexity.ai/');

  console.log('Log in to Perplexity manually in the browser window...');
  console.log('Press Enter in this terminal once you are logged in.');

  process.stdin.once('data', async () => {
    await context.storageState({ path: 'auth.json' });
    console.log('Session saved to auth.json!');
    await browser.close();
    process.exit(0);
  });
})();