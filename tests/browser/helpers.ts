import { expect, test, type Page } from '@playwright/test';

export const KEY = 'caitlyn-home';
export const scene = (page: Page) => page.locator('.scene');
export const actor = (page: Page) => page.locator('.character');
export const finish = (page: Page) => page.locator('.choice-finish');
export const choice = (page: Page, title: string) => page.locator('.choice-card').filter({ hasText: title });
export const count = (page: Page, n: number) => expect(page.locator('.moments-title')).toContainText(`${n}/4`);

export async function open(page: Page, storageAvailable = true) {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await expect(scene(page)).toBeVisible();
  if (storageAvailable) await expect.poll(() => page.evaluate(key => localStorage.getItem(key), KEY)).not.toBeNull();
  else await page.evaluate(() => document.fonts.ready.then(() => new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())))));
}

export async function seed(page: Page, value: unknown, raw = false) {
  await page.addInitScript(({ key, value, raw }) => {
    if (!sessionStorage.getItem('test-save-seeded')) {
      localStorage.setItem(key, raw ? String(value) : JSON.stringify(value));
      sessionStorage.setItem('test-save-seeded', 'yes');
    }
  }, { key: KEY, value, raw });
}

export async function room(page: Page, next: 'bedroom' | 'kitchen' | 'living-room', entry: 'dialogue' | 'scene' | 'sidebar' = 'dialogue') {
  const label = next === 'living-room' ? 'Living room' : next === 'bedroom' ? 'Bedroom' : 'Kitchen';
  const button = entry === 'dialogue' ? page.locator('.choice-room') : entry === 'scene' ? page.locator('.next-room') : page.locator('.room-option').filter({ hasText: label });
  // Scene and dialogue buttons cycle through all three rooms.
  for (let hop = 0; hop < 3; hop++) {
    await button.click();
    await expect(scene(page)).toHaveAttribute('aria-busy', 'false');
    await expect(page.locator('.room-transition')).toHaveCount(0);
    if ((await page.locator('.room-title').innerText()).includes(`The ${label.toLowerCase()}`)) break;
  }
  await expect(page.locator('.room-title')).toContainText(`The ${label.toLowerCase()}`);
  await expect(page.locator('.choice-room')).toBeEnabled();
}

export async function idle(page: Page) {
  await expect(actor(page)).toHaveClass(/\bidle\b/);
  await expect(actor(page)).toHaveAttribute('data-activity', 'none');
  await expect(scene(page)).toHaveAttribute('data-kitchen-action', 'none');
  await expect(finish(page)).toHaveCount(0);
}

export async function read(page: Page) {
  await choice(page, 'Read a book').click();
  await expect(page.getByRole('img', { name: 'Caitlyn reading in the armchair', exact: true })).toBeVisible();
}

export async function water(page: Page) {
  await choice(page, 'Care for the ivy').click();
  await expect(scene(page)).toHaveAttribute('data-ivy-phase', 'water');
}

export async function floor(page: Page) {
  const box = await scene(page).boundingBox();
  if (!box) throw new Error('Scene has no visible bounds');
  // Bottom-left floor, away from furniture, hints, and room/finish buttons.
  await scene(page).click({ position: { x: box.width * .08, y: box.height * .86 } });
}

export async function evidence(page: Page, name: string) {
  await test.info().attach(name, { body: await scene(page).screenshot(), contentType: 'image/png' });
}

export async function noOverflow(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  for (const button of await page.locator('.choice-card, .choice-room').all()) {
    const box = await button.boundingBox();
    expect(box).not.toBeNull();
    expect(box!.x).toBeGreaterThanOrEqual(0);
    expect(box!.x + box!.width).toBeLessThanOrEqual(page.viewportSize()!.width + 1);
  }
}
