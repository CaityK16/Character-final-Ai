import { test, expect } from '@playwright/test';
import { actor, choice, count, evidence, finish, idle, KEY, open, read, room, scene, seed, water } from './helpers';

const NOW = new Date('2026-11-04T19:00:00-05:00');
const CYCLE = 300_000;
const overlay = (page: import('@playwright/test').Page) => page.locator('.outside-view');

test.describe('Plan 3 — Outside view and saved progress', () => {
  test('both room windows show the forest for two seconds and block movement', async ({ page }) => {
    await open(page); await read(page);
    await choice(page, 'Take a little nap').click();
    await expect(actor(page)).toHaveAttribute('data-activity', 'lying on the bed');
    await count(page, 2);
    for (const target of ['bedroom', 'kitchen'] as const) {
      if (target === 'kitchen') await room(page, 'kitchen');
      const previousOverflow = await page.evaluate(() => document.body.style.overflow);
      await choice(page, target === 'bedroom' ? 'Watch the world outside' : 'Enjoy the sunshine').click();
      await expect(overlay(page)).toHaveAttribute('aria-hidden', 'false');
      const shownAt = Date.now();
      await expect(overlay(page).locator('img')).toBeVisible();
      await expect.poll(() => overlay(page).locator('img').evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
      const position = await actor(page).getAttribute('style');
      await page.keyboard.press('ArrowLeft');
      await page.locator('.next-room').press('Enter');
      // A real pointer click lands on the overlay instead of the room behind it.
      const box = await scene(page).boundingBox();
      await page.mouse.click(box!.x + 10, Math.min(box!.y + 30, 900));
      await expect(actor(page)).toHaveAttribute('style', position!);
      await expect(scene(page)).toHaveAttribute('aria-busy', 'false');
      await expect.poll(() => page.evaluate(() => document.body.style.overflow)).toBe('hidden');
      await evidence(page, `window-${target}`);
      await expect(overlay(page)).toHaveAttribute('aria-hidden', 'true');
      expect(Date.now() - shownAt).toBeGreaterThanOrEqual(1700);
      expect(Date.now() - shownAt).toBeLessThan(5000);
      expect(await page.evaluate(() => document.body.style.overflow)).toBe(previousOverflow);
      await count(page, 3); await finish(page).click(); await idle(page);
    }
  });

  test('slow forest response gets the full display duration after loading', async ({ page }) => {
    let release!: () => void;
    const gate = new Promise<void>(resolve => { release = resolve; });
    await page.route('**/assets/outside-forest.jpg', async route => { await gate; await route.continue(); });
    try {
      await open(page);
      await choice(page, 'Watch the world outside').click();
      await expect(overlay(page)).toHaveAttribute('aria-hidden', 'false');
      await page.waitForTimeout(2300);
      await expect(overlay(page)).toHaveAttribute('aria-hidden', 'false');
      release();
      await expect.poll(() => overlay(page).locator('img').evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
      const loadedAt = Date.now();
      await page.waitForTimeout(1000);
      await expect(overlay(page)).toHaveAttribute('aria-hidden', 'false');
      await expect(overlay(page)).toHaveAttribute('aria-hidden', 'true');
      expect(Date.now() - loadedAt).toBeGreaterThanOrEqual(1700);
      await finish(page).click(); await idle(page);
    } finally { release(); }
  });

  test('failed forest request never traps the player or locks scrolling', async ({ page }) => {
    await page.route('**/assets/outside-forest.jpg', route => route.abort('failed'));
    await open(page); await choice(page, 'Watch the world outside').click();
    await expect(actor(page)).toHaveAttribute('data-activity', 'looking out of the window');
    // Assert required recovery; this deliberately fails if the app stays stuck.
    await expect(overlay(page)).toHaveAttribute('aria-hidden', 'true', { timeout: 6000 });
    expect(await page.evaluate(() => document.body.style.overflow)).not.toBe('hidden');
    await read(page); await room(page, 'kitchen');
  });

  test('four unique moments persist through reload without extending the reset', async ({ page }) => {
    await open(page); await read(page); await finish(page).click();
    await choice(page, 'Take a little nap').click();
    await expect(actor(page)).toHaveAttribute('data-activity', 'lying on the bed'); await finish(page).click();
    await water(page); await finish(page).click();
    await expect(scene(page)).toHaveAttribute('data-ivy-phase', 'idle');
    await choice(page, 'Watch the world outside').click();
    await expect(overlay(page)).toHaveAttribute('aria-hidden', 'false');
    await expect(overlay(page)).toHaveAttribute('aria-hidden', 'true');
    await count(page, 4);
    await expect(page.locator('.gentle-note')).toContainText('All little moments found!');
    await read(page); await count(page, 4);
    const before = await page.evaluate(key => JSON.parse(localStorage.getItem(key)!), KEY);
    await page.reload(); await count(page, 4);
    await expect.poll(() => page.evaluate(key => JSON.parse(localStorage.getItem(key)!).resetAt, KEY)).toBe(before.resetAt);
    await expect(page.locator('.moments-panel li.finished')).toHaveCount(4);
  });

  for (const cycles of [1, 4]) {
    test(`expiry after ${cycles} cycle(s), tab background/return and reload`, async ({ page, context }) => {
      await page.clock.setFixedTime(NOW);
      await seed(page, { done: [0, 2], resetAt: NOW.getTime() + CYCLE });
      await open(page); await count(page, 2);
      const other = await context.newPage(); await other.goto('about:blank'); await other.bringToFront();
      await page.clock.setFixedTime(new Date(NOW.getTime() + CYCLE * cycles + 1000));
      await page.bringToFront(); await other.close();
      await count(page, 0);
      await expect(page.locator('.moments-reset')).toContainText('4:59');
      await expect(page.locator('.gentle-note')).not.toContainText('All little moments found!');
      await page.reload(); await count(page, 0);
      await read(page); await count(page, 1);
    });
  }

  for (const fixture of [
    { name: 'expired object', value: { done: [0, 1, 2, 3], resetAt: NOW.getTime() - 1 }, expected: 0, raw: false },
    { name: 'malformed JSON', value: '{broken', expected: 0, raw: true },
    { name: 'legacy duplicate and invalid IDs', value: [0, 0, 2, 4, -1, 1.5, '1', null], expected: 2, raw: false },
  ]) {
    test(`saved-data recovery: ${fixture.name}`, async ({ page }) => {
      await page.clock.setFixedTime(NOW); await seed(page, fixture.value, fixture.raw); await open(page);
      await count(page, fixture.expected);
      await expect(page.locator('.moments-reset')).toContainText('5:00');
      if (fixture.expected === 2) {
        await expect(page.locator('.moments-panel li').nth(0)).toHaveClass(/finished/);
        await expect(page.locator('.moments-panel li').nth(2)).toHaveClass(/finished/);
      }
      await read(page); await count(page, fixture.expected === 2 ? 2 : 1);
    });
  }

  for (const denied of ['read', 'write', 'both'] as const) {
    test(`unavailable storage: ${denied} errors do not prevent play`, async ({ page }) => {
      const errors: string[] = []; page.on('pageerror', error => errors.push(error.message));
      await page.addInitScript(mode => {
        const reject = () => { throw new DOMException('Test: storage denied', 'SecurityError'); };
        if (mode !== 'write') Storage.prototype.getItem = reject;
        if (mode !== 'read') Storage.prototype.setItem = reject;
      }, denied);
      await open(page, false); await read(page); await count(page, 1);
      await finish(page).click(); await room(page, 'kitchen'); await room(page, 'bedroom'); await count(page, 1);
      expect(errors).toEqual([]);
    });
  }

  test('ivy completes in the new cycle when the reset happens during watering', async ({ page }) => {
    await page.clock.setFixedTime(NOW);
    await seed(page, { done: [0, 2, 3], resetAt: NOW.getTime() + CYCLE });
    await open(page); await count(page, 3); await water(page);
    await page.clock.setFixedTime(new Date(NOW.getTime() + CYCLE + 1000));
    await count(page, 0);
    await expect(scene(page)).toHaveAttribute('data-ivy-phase', 'pickup');
    await count(page, 1);
    await expect(page.locator('.moments-panel li.finished')).toHaveCount(1);
    await expect(page.locator('.moments-panel li').nth(1)).toHaveClass(/finished/);
    await expect(scene(page)).toHaveAttribute('data-ivy-phase', 'idle'); await idle(page);
  });

  test('help explains the five-minute reset consistently with the progress panel', async ({ page }) => {
    await open(page); await page.getByRole('button', { name: 'How to play', exact: true }).click();
    await expect(page.getByRole('dialog')).toContainText(/five minutes|5 minutes/i);
    await expect(page.getByRole('dialog')).not.toContainText('There’s no timer');
  });
});
