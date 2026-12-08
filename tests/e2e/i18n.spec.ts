import { expect, test } from '@playwright/test';
import { R } from '../../src/app/routes';
import { collectErrors, freezeClock } from './helpers';

/**
 * Every screen in Ukrainian and English: no Polish text left without a translation.
 * The app records any Polish it had to show untranslated; the story around the phone stays Polish by design
 * and is not recorded.
 */
for (const lang of ['uk', 'en'] as const) {
  test(`every screen in ${lang} is translated`, async ({ page }) => {
    const errors = collectErrors(page);
    await freezeClock(page);
    await page.goto(`./?lang=${lang}#today`);
    for (const route of Object.keys(R)) {
      await page.evaluate(r => (location.hash = r), route);
      await expect(page.locator('.phone .screen').first(), route).toBeVisible();
      await page.waitForTimeout(150);
    }
    await expect(page.locator('.phone')).toHaveAttribute('lang', lang);
    const missing = await page.evaluate(() => [
      ...(window as unknown as { __i18nMissing: Set<string> }).__i18nMissing,
    ]);
    expect(missing).toEqual([]);
    expect(errors).toEqual([]);
  });
}
