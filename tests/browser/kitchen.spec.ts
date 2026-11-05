import { test, expect } from '@playwright/test';
import { actor, choice, count, evidence, finish, floor, idle, noOverflow, open, read, room, scene } from './helpers';

test.describe('Plan 2 — Navigation and kitchen', () => {
  test.beforeEach(async ({ page }) => { await open(page); });

  test('room transition rejects competing input and all navigation entry points recover', async ({ page }) => {
    await read(page); await count(page, 1);
    await page.locator('.choice-room').click();
    await expect(scene(page)).toHaveAttribute('aria-busy', 'true');
    await expect(choice(page, 'Read a book')).toBeDisabled();
    // Real pointer/key input; no forced clicks or synthetic React state changes.
    await page.locator('.room-option').filter({ hasText: 'Bedroom' }).press('Enter');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('d');
    await floor(page);
    await expect(page.locator('.room-title')).toContainText('The kitchen');
    await expect(scene(page)).toHaveAttribute('aria-busy', 'false');
    await expect(page.locator('.room-transition')).toHaveCount(0);
    await idle(page); await count(page, 1); await evidence(page, 'kitchen-arrival');
    await expect(choice(page, 'Make something warm')).toBeEnabled();
    await room(page, 'bedroom', 'sidebar');
    await page.locator('.room-option.current').click();
    await expect(scene(page)).toHaveAttribute('aria-busy', 'false');
    await room(page, 'kitchen', 'scene');
    await room(page, 'bedroom', 'scene');
    await room(page, 'kitchen', 'sidebar');
    await room(page, 'bedroom', 'dialogue'); await count(page, 1);
  });

  test('automatic cooking turns toward the camera, eats, and returns to idle', async ({ page }) => {
    await room(page, 'kitchen'); await choice(page, 'Make something warm').click();
    await expect(scene(page)).toHaveAttribute('data-kitchen-action', 'stove');
    await expect(page.getByRole('img', { name: 'Kettle simmering on the stove' })).toBeVisible();
    await evidence(page, 'cooking');
    await page.waitForFunction(() => document.querySelector('.character')?.classList.contains('meal-turn'), null, { polling: 'raf' });
    await expect(finish(page)).toBeDisabled();
    await expect(actor(page)).toHaveClass(/meal-eat/);
    await expect(actor(page)).toHaveAttribute('data-facing', 'front');
    await evidence(page, 'eating');
    await idle(page); await count(page, 0);
    await expect(page.locator('.dialogue')).toContainText('Yum!');
  });

  test('manual cooking finish, fridge close and dishwashing', async ({ page }) => {
    await room(page, 'kitchen'); await choice(page, 'Make something warm').click();
    await expect(scene(page)).toHaveAttribute('data-kitchen-action', 'stove');
    await finish(page).click();
    await expect(actor(page)).toHaveClass(/meal-eat/);
    await finish(page).click(); await idle(page);
    await page.locator('.hint-button').click();
    await page.getByRole('button', { name: 'Open the fridge', exact: true }).click();
    await expect(page.getByRole('img', { name: 'Open fridge with fruit, milk and vegetables', exact: true })).toBeVisible();
    await evidence(page, 'fridge'); await finish(page).click(); await idle(page);
    await page.getByRole('button', { name: 'Wash up at the sink', exact: true }).click();
    await expect(page.getByRole('img', { name: 'Running tap with soap bubbles', exact: true })).toBeVisible();
    await evidence(page, 'sink'); await finish(page).click(); await idle(page); await count(page, 0);
  });

  test('new fridge choice cancels a pending stove arrival', async ({ page }) => {
    await room(page, 'kitchen');
    await choice(page, 'Find a little snack').click();
    await expect(scene(page)).toHaveAttribute('data-kitchen-action', 'fridge');
    await choice(page, 'Make something warm').click();
    await expect(actor(page)).toHaveClass(/walking/);
    await choice(page, 'Find a little snack').click();
    await page.waitForTimeout(10_000);
    await expect(scene(page)).toHaveAttribute('data-kitchen-action', 'fridge');
    await expect(actor(page)).not.toHaveClass(/meal-(turn|eat)/);
    await expect(choice(page, 'Find a little snack')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('.dialogue')).not.toContainText('sandwich'); await count(page, 0);
  });

  for (const cancellation of ['fridge', 'room'] as const) {
    test(`eating cancellation: ${cancellation} leaves no abandoned timers`, async ({ page }) => {
      await room(page, 'kitchen'); await choice(page, 'Make something warm').click();
      await expect(actor(page)).toHaveClass(/meal-eat/);
      if (cancellation === 'fridge') {
        await choice(page, 'Find a little snack').click();
        await expect(scene(page)).toHaveAttribute('data-kitchen-action', 'fridge');
      } else await room(page, 'bedroom');
      await page.waitForTimeout(6500);
      await expect(actor(page)).not.toHaveClass(/meal-(turn|eat)/);
      await expect(page.locator('.dialogue')).not.toContainText('Yum!');
      if (cancellation === 'fridge') await expect(scene(page)).toHaveAttribute('data-kitchen-action', 'fridge');
      else { await idle(page); await expect(page.locator('.room-title')).toContainText('The bedroom'); }
      await count(page, 0);
    });
  }

  for (const motion of ['reduce', 'no-preference'] as const) {
    test(`mobile round trip and resize during zoom: ${motion}`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: motion });
      await page.setViewportSize({ width: 390, height: 844 }); await noOverflow(page);
      await page.locator('.choice-room').click();
      await page.waitForFunction(() => document.querySelector('.room-transition.approach') !== null, null, { polling: 'raf' });
      await page.setViewportSize({ width: 360, height: 844 });
      await expect(page.locator('.room-title')).toContainText('The kitchen');
      await expect(scene(page)).toHaveAttribute('aria-busy', 'false');
      await expect(page.locator('.room-transition')).toHaveCount(0);
      await noOverflow(page); await evidence(page, `kitchen-mobile-${motion}`);
      await room(page, 'bedroom', 'scene'); await idle(page); await noOverflow(page);
    });
  }
});
