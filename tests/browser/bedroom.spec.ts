import { test, expect } from '@playwright/test';
import { actor, choice, count, evidence, finish, floor, idle, noOverflow, open, read, room, scene, water } from './helpers';

test.describe('Plan 1 — Bedroom activities', () => {
  test.beforeEach(async ({ page }) => { await open(page); });

  test('reading and rest: both entry points, same destination, no duplicates', async ({ page }) => {
    await test.step('Read, finish, and repeat from the furniture without walking', async () => {
      await read(page); await count(page, 1); await evidence(page, 'reading');
      await page.getByRole('button', { name: 'All done ↗', exact: true }).click();
      await idle(page);
      await page.locator('.hint-button').click();
      await page.getByRole('button', { name: 'Sit and read in the armchair', exact: true }).click();
      await expect(actor(page)).toHaveAttribute('data-activity', 'reading in the armchair');
      await count(page, 1);
    });
    await test.step('Nap, wake, and leave the repeated nap with keyboard movement', async () => {
      await choice(page, 'Take a little nap').click();
      await expect(actor(page)).toHaveAttribute('data-activity', 'lying on the bed');
      await count(page, 2); await evidence(page, 'rest');
      await page.getByRole('button', { name: 'Wake up ↗', exact: true }).click(); await idle(page);
      await page.getByRole('button', { name: 'Rest on the bed', exact: true }).click();
      await expect(actor(page)).toHaveAttribute('data-activity', 'lying on the bed');
      await page.keyboard.press('ArrowLeft'); await idle(page); await count(page, 2);
      await page.getByRole('button', { name: 'Rest on the bed', exact: true }).click();
      await expect(actor(page)).toHaveAttribute('data-activity', 'lying on the bed');
      await floor(page); await idle(page); await count(page, 2);
    });
  });

  test('ivy: every automatic phase, return to shelf, and early finish', async ({ page }) => {
    await choice(page, 'Care for the ivy').click();
    for (const phase of ['reach', 'lower', 'place', 'water', 'pickup', 'return', 'settle', 'idle']) {
      await test.step(`Observe ivy ${phase}`, async () => {
        await expect(scene(page)).toHaveAttribute('data-ivy-phase', phase);
        if (phase !== 'idle') {
          if (phase === 'water') await expect(finish(page)).toBeEnabled();
          else await expect(finish(page)).toBeDisabled();
        }
        await expect(page.locator('.ivy-plant')).toHaveCount(1);
        await evidence(page, `ivy-${phase}`);
      });
    }
    await idle(page); await count(page, 1);
    await expect(page.getByRole('img', { name: 'Ivy on the shelf', exact: true })).toBeVisible();
    await water(page); await finish(page).click();
    await expect(scene(page)).toHaveAttribute('data-ivy-phase', 'pickup');
    await expect(scene(page)).toHaveAttribute('data-ivy-phase', 'idle');
    await idle(page); await count(page, 1);
  });

  for (const interruption of ['floor', 'new-choice', 'room'] as const) {
    test(`ivy cancellation: ${interruption} leaves no old timers or progress`, async ({ page }) => {
      if (interruption === 'new-choice') { await floor(page); await idle(page); }
      await choice(page, 'Care for the ivy').click();
      if (interruption === 'floor') {
        await expect(scene(page)).toHaveAttribute('data-ivy-phase', 'reach');
        await floor(page);
      } else if (interruption === 'new-choice') {
        // Make the second selection while walking, before the arrival callback.
        await read(page);
      } else {
        await expect(scene(page)).toHaveAttribute('data-ivy-phase', 'place');
        await room(page, 'kitchen');
      }
      // This deliberate wait proves that a cancelled full sequence cannot fire later.
      await page.waitForTimeout(11_000);
      if (interruption === 'new-choice') {
        await expect(actor(page)).toHaveAttribute('data-activity', 'reading in the armchair');
        await count(page, 1);
      } else { await idle(page); await count(page, 0); }
      await expect(page.locator('.moments-panel li').nth(1)).not.toHaveClass(/finished/);
      if (interruption === 'room') await room(page, 'bedroom');
      await expect(scene(page)).toHaveAttribute('data-ivy-phase', 'idle');
      await expect(page.getByRole('img', { name: 'Ivy on the shelf', exact: true })).toBeVisible();
    });
  }

  for (const width of [390, 360]) {
    test(`mobile ${width}px: furniture, cards, same-position activities and floor exit`, async ({ page }) => {
      await page.setViewportSize({ width, height: 844 });
      await noOverflow(page); await read(page); await evidence(page, `mobile-${width}-read`);
      await finish(page).click();
      await page.locator('.hint-button').click();
      await page.getByRole('button', { name: 'Sit and read in the armchair', exact: true }).click();
      await expect(actor(page)).toHaveAttribute('data-activity', 'reading in the armchair'); await count(page, 1);
      await choice(page, 'Take a little nap').click();
      await expect(actor(page)).toHaveAttribute('data-activity', 'lying on the bed');
      await floor(page); await idle(page); await count(page, 2);
      await page.getByRole('button', { name: 'Water the shelf plant', exact: true }).click();
      await expect(scene(page)).toHaveAttribute('data-ivy-phase', 'water');
      await finish(page).click();
      await expect(scene(page)).toHaveAttribute('data-ivy-phase', 'idle'); await count(page, 3);
      await noOverflow(page);
    });
  }
});
