import { Page } from '@playwright/test';
import fs from 'fs';
import path from 'path';
import { APIResponse } from '@playwright/test';

/**
 * Normalizes whitespace and lowercases text for resilient AI response assertions.
 */
export function normalizeText(text: string): string {
  return text.replace(/\s+/g, ' ').trim().toLowerCase();
}

/**
 * Checks whether a candidate text contains the expected phrase (case- & whitespace-insensitive).
 */
export function containsNormalized(actual: string, expected: string): boolean {
  return normalizeText(actual).includes(normalizeText(expected));
}

/**
 * Reads an env flag safely across Windows PowerShell / Linux / WSL.
 */
export function getEnvFlag(name: string, defaultValue = false): boolean {
  const val = process.env[name]?.toLowerCase();
  if (val === 'true' || val === '1') return true;
  if (val === 'false' || val === '0') return false;
  return defaultValue;
}

/**
 * Polls an async condition until it returns a truthy string or times out.
 */
export async function waitUntilTextStabilizes(
  getText: () => Promise<string>,
  options: { timeoutMs?: number; pollMs?: number; minLength?: number; stableChecks?: number } = {}
): Promise<string> {
  const {
    timeoutMs = 45_000,
    pollMs = 1_000,
    minLength = 40,
    stableChecks = 3,
  } = options;

  const start = Date.now();
  let lastText = '';
  let stableCount = 0;

  while (Date.now() - start < timeoutMs) {
    const current = (await getText().catch(() => '')).trim();
    if (current.length >= minLength && current === lastText) {
      stableCount += 1;
      if (stableCount >= stableChecks) return current;
    } else {
      stableCount = 0;
      lastText = current;
    }
    await new Promise((res) => setTimeout(res, pollMs));
  }

  throw new Error(`Timed out after ${timeoutMs}ms waiting for text to stabilize`);
}

/**
 * Saves a timestamped screenshot on failure and returns the buffer for Cucumber report attachment.
 */
export async function captureFailureScreenshot(
  page: Page,
  scenarioName: string
): Promise<Buffer> {
  const dir = path.join(process.cwd(), 'reports', 'screenshots');
  fs.mkdirSync(dir, { recursive: true });
  const safeName = scenarioName.replace(/[^a-z0-9-_]+/gi, '_').slice(0, 60);
  const filePath = path.join(dir, `${safeName}-${Date.now()}.png`);
  return page.screenshot({ path: filePath, fullPage: true });
}

/**
 * Safely parses a JSON APIResponse and returns null if parsing fails.
 */
export async function safeParseJson(response: APIResponse): Promise<Record<string, unknown> | null> {
  try {
    return (await response.json()) as Record<string, unknown>;
  } catch {
    return null;
  }
} 