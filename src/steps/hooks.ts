import { After, Before, setDefaultTimeout, Status } from '@cucumber/cucumber';
import { chromium } from '@playwright/test';
import fs from 'fs';
import { captureFailureScreenshot, getEnvFlag } from '../support/helpers';
import { CustomWorld } from '../support/world';

setDefaultTimeout(60_000);

Before(async function (this: CustomWorld) {
  const headed = getEnvFlag('HEADED', false);
  this.browser = await chromium.launch({
    headless: !headed,
    channel: 'chrome',
  });

  this.context = await this.browser.newContext({
    viewport: { width: 1280, height: 800 },
    storageState: fs.existsSync('auth.json') ? 'auth.json' : undefined,
  });

  this.page = await this.context.newPage();
});

After(async function (this: CustomWorld, scenario) {
  if (scenario.result?.status === Status.FAILED && this.page) {
    const png = await captureFailureScreenshot(this.page, scenario.pickle.name);
    await this.attach(png, 'image/png');
  }
  await this.context?.close();
  await this.browser?.close();
});