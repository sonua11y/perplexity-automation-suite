import { Given, Then, When } from '@cucumber/cucumber';
import { APIResponse, expect } from '@playwright/test';
import { PerplexityPage } from '../pages/PerplexityPage';
import { containsNormalized, safeParseJson } from '../support/helpers';
import { CustomWorld } from '../support/world';

let latestAnswer = '';
let latestApiResponse: APIResponse | undefined;

Given('I am on the Perplexity AI home page', async function (this: CustomWorld) {
  const perplexity = new PerplexityPage(this.page);
  await perplexity.open();
});

When('I ask {string}', async function (this: CustomWorld, question: string) {
  const perplexity = new PerplexityPage(this.page);
  await perplexity.ask(question);
  latestAnswer = await perplexity.waitForAnswerComplete();
});

When('I ask a follow-up question {string}', async function (this: CustomWorld, question: string) {
  const perplexity = new PerplexityPage(this.page);
  await perplexity.askFollowUp(question);
  latestAnswer = await perplexity.waitForAnswerComplete();
});

When('I start a new thread', async function (this: CustomWorld) {
  const perplexity = new PerplexityPage(this.page);
  await perplexity.startNewThread();
});

Then(
  'I should see a non-empty answer mentioning {string}',
  async function (this: CustomWorld, expectedText: string) {
    expect(latestAnswer.length).toBeGreaterThan(0);
    expect(containsNormalized(latestAnswer, expectedText)).toBe(true);
  }
);

Then(
  'at least {int} external citation link should be present',
  async function (this: CustomWorld, minCount: number) {
    const perplexity = new PerplexityPage(this.page);
    const count = await perplexity.citationLinkCount();
    expect(count).toBeGreaterThanOrEqual(minCount);
  }
);

Then('the prompt input should be empty and ready', async function (this: CustomWorld) {
  const perplexity = new PerplexityPage(this.page);
  expect(await perplexity.getPromptValue()).toBe('');
});

When(
  'I send a GET request to the Perplexity session API',
  async function (this: CustomWorld) {
    latestApiResponse = await this.context.request.get(
      'https://www.perplexity.ai/api/auth/session'
    );
  }
);

Then(
  'the API response status should be {int}',
  async function (this: CustomWorld, expectedStatus: number) {
    expect(latestApiResponse).toBeDefined();
    expect(latestApiResponse!.status()).toBe(expectedStatus);
  }
);

Then(
  'the API response should contain valid session JSON',
  async function (this: CustomWorld) {
    expect(latestApiResponse).toBeDefined();
    const body = await safeParseJson(latestApiResponse!);
    expect(body).not.toBeNull();
    // Verifies the session object isn't an empty {} (which happens when auth.json expires)
    expect(Object.keys(body!).length).toBeGreaterThan(0);
  }
);