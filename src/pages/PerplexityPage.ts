import { expect, Locator, Page } from '@playwright/test';
import { waitUntilTextStabilizes } from '../support/helpers';

export class PerplexityPage {
  private readonly page: Page;
  private readonly promptInput: Locator;

  constructor(page: Page) {
    this.page = page;
    this.promptInput = page
      .locator('textarea, [contenteditable="true"], [role="textbox"]')
      .first();
  }

  async open(): Promise<void> {
    await this.page.goto('https://www.perplexity.ai/', {
      waitUntil: 'domcontentloaded',
    });

    const dismissBtn = this.page.getByRole('button', {
      name: /close|dismiss|stay logged out|not now|skip/i,
    });
    if (await dismissBtn.first().isVisible({ timeout: 3_000 }).catch(() => false)) {
      await dismissBtn.first().click().catch(() => {});
    }

    await expect(this.promptInput).toBeVisible({ timeout: 20_000 });
  }

  async ask(question: string): Promise<void> {
    await this.promptInput.click();
    await this.promptInput.fill(question);
    await this.promptInput.press('Enter');
  }

  async askFollowUp(question: string): Promise<void> {
    const followUpInput = this.page
      .locator('textarea, [contenteditable="true"], [role="textbox"]')
      .last();
    await expect(followUpInput).toBeVisible({ timeout: 15_000 });
    await followUpInput.click();
    await followUpInput.fill(question);
    await followUpInput.press('Enter');
  }

  async startNewThread(): Promise<void> {
    const newThreadLink = this.page.getByRole('link', { name: /new thread|new/i }).first();
    if (await newThreadLink.isVisible({ timeout: 3_000 }).catch(() => false)) {
      await newThreadLink.click();
    } else {
      await this.page.goto('https://www.perplexity.ai/', { waitUntil: 'domcontentloaded' });
    }
    await expect(this.promptInput).toBeVisible({ timeout: 15_000 });
  }

  async getPromptValue(): Promise<string> {
    const tag = await this.promptInput.evaluate((el) => el.tagName.toLowerCase());
    if (tag === 'textarea' || tag === 'input') {
      return this.promptInput.inputValue();
    }
    return ((await this.promptInput.innerText()) || '').trim();
  }

  async waitForAnswerComplete(timeoutMs = 45_000): Promise<string> {
    return waitUntilTextStabilizes(
      async () => {
        if (this.page.url().includes('accounts.google.com')) {
          throw new Error('Perplexity redirected to Google Sign-In.');
        }
        const candidates = this.page.locator('main article, main [class*="prose"], main');
        return (await candidates.last().innerText().catch(() => '')) || '';
      },
      { timeoutMs }
    );
  }

  async citationLinkCount(): Promise<number> {
    const links = this.page.locator('main a[href^="http"]').filter({
      hasNot: this.page.locator('a[href*="perplexity.ai"]'),
    });
    return links.count();
  }
}