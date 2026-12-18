import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { currentRoute } from './helpers';

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });
test.use({ reducedMotion: 'reduce' });
test.beforeEach(async ({ page }) => {
  page.setDefaultTimeout(6000);
  await page.goto('./');
});

test('the chapter picker keeps focus and free exploration has no story shortcuts', async ({ page }) => {
  const demo = button(page, 'Demo');
  await page.keyboard.press('ArrowRight');
  await expect.poll(() => currentRoute(page)).toBe('today');
  await demo.focus();
  await page.keyboard.press('Enter');
  const menu = page.getByRole('dialog');
  await expect(menu).toBeVisible();
  for (let i = 0; i < 5; i++) {
    await page.keyboard.press('Tab');
    await expect(menu.locator(':focus')).toHaveCount(1);
  }
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Escape');
  await expect(demo).toBeFocused();
  await expect.poll(() => currentRoute(page)).toBe('today');
  await demo.click();
  await button(page, 'Zacznij historię').click();
  await expect(page.locator('.avatar-btn.coach')).toBeVisible();
  await demo.click();
  await menu.getByRole('button', { name: 'Zakończ przewodnik' }).click();
  await page.keyboard.press('ArrowRight');
  await expect.poll(() => currentRoute(page)).toBe('today');
  await expect(page.locator('.coach,.coach-tip,.mstory,.story')).toHaveCount(0);
});

test('the mObywatel guide can be followed by pressing the pointer itself', async ({ page }) => {
  await expect(page.locator('.top8 .wm')).toHaveText('mObywatel');
  const cue = page.locator('.coach-tip');
  await expect(cue).toHaveCount(0);
  const start = button(page, 'Zacznij historię Anny');
  if (await start.isVisible()) await start.click();
  else {
    await button(page, 'Demo').click();
    await button(page, 'Zacznij historię').click();
  }
  await expect(cue).toHaveText('Kliknij tutaj');
  await expect(cue).toHaveAccessibleName(/Profil/);
  await cue.focus();
  await page.keyboard.press('Enter');
  await expect.poll(() => currentRoute(page)).toBe('profile');
  await expect(cue).toHaveCount(0);
  await expect(page.locator('.st-next.ready:visible,.ms-next.ready:visible')).toHaveCount(1);
});

test.describe('touch guidance', () => {
  test.use({ hasTouch: true });
  test('an offscreen confirmation is revealed before it can be activated', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 568 });
    await button(page, 'Demo').tap();
    await page.locator('.chapter-list button').nth(2).tap();
    const cue = page.locator('.coach-tip');
    await expect(cue).toHaveText('Dotknij tutaj');
    await cue.tap();
    await expect(cue).toHaveText('Przewiń w dół');
    await cue.tap();
    await expect(cue).toHaveText('Dotknij tutaj');
    await cue.tap();
    await expect(cue).toHaveText('Przewiń w dół');
    await cue.tap();
    await expect(cue).toHaveText('Dotknij tutaj');
    await expect(button(page, 'Potwierdź')).toBeInViewport();
    await expect(page.locator('.sheet')).toHaveCount(0);
    await cue.tap();
    await expect(page.locator('.sheet .coach-tip')).toHaveText('Dotknij tutaj');
    await button(page, 'Nie, popraw').tap();
    await expect(page.locator('.sheet')).toHaveCount(0);
    await expect.poll(() => currentRoute(page)).toBe('move-3');
  });
});

test('the move receipt follows consent and only the vehicle correction is sent again', async ({ page }) => {
  const phone = page.locator('.phone');
  await phone
    .locator('.wallet-list')
    .getByRole('button', { name: /Przeprowadzka/ })
    .click();
  await button(page, 'Dalej').click();
  const voting = page.getByRole('checkbox', { name: /Krajowe Biuro/ });
  await voting.uncheck();
  await button(page, 'Pokaż podgląd').click();
  await expect(phone.getByText('Nowy lokal wyborczy')).toHaveCount(0);
  await button(page, 'Wróć i zmień').click();
  await expect(voting).not.toBeChecked();
  await button(page, 'Pokaż podgląd').click();
  await button(page, 'Potwierdź').click();
  const sheet = page.locator('.sheet');
  await expect(sheet).toContainText('Wysłać 3 wnioski?');
  await expect(sheet).not.toContainText('Miejsce głosowania');
  await button(page, 'Potwierdź i wyślij').click();
  await expect(phone).toContainText('Przyjęte zgłoszenia · 2 z 3');
  await expect(phone).not.toContainText('Miejsce głosowania');
  await button(page, 'Uzupełnij dane auta').click();
  await page.getByRole('checkbox', { name: /Użyj numeru/ }).check();
  await button(page, 'Sprawdź korektę').click();
  await expect(sheet).toContainText('Wydział Komunikacji');
  await expect(sheet).not.toContainText('Lekarz rodzinny');
  await expect(sheet).not.toContainText('Zameldowanie');
  await button(page, 'Wyślij korektę').click();
  await expect(phone).toContainText('Przyjęte zgłoszenia · 3 z 3');
  await button(page, 'Wróć do ekranu Dziś').click();
  await expect(page.locator('.wallet-list')).toContainText('3/3');
  await button(page, 'Sprawy').click();
  await expect(phone).toContainText('3/3');
});

test('a move without the car does not request a vehicle correction', async ({ page }) => {
  await page.goto('./#move-2');
  const boxes = page.getByRole('checkbox');
  for (const box of await boxes.all()) await box.uncheck();
  await expect(button(page, 'Pokaż podgląd')).toBeDisabled();
  await boxes.first().check();
  await button(page, 'Pokaż podgląd').click();
  await button(page, 'Potwierdź').click();
  await button(page, 'Potwierdź i wyślij').click();
  await expect(page.locator('.phone')).toContainText('Przyjęte zgłoszenia · 1 z 1');
  await expect(
    page.locator('.phone .screen').getByText('Dowód rejestracyjny', { exact: true }),
  ).not.toBeVisible();
  await expect(button(page, 'Uzupełnij dane auta')).toHaveCount(0);
});

test('Stanisław can decline, approve and revoke, with synchronized history and calendar', async ({
  page,
  isMobile,
  viewport,
}) => {
  const onePhone = isMobile || viewport!.width <= 960;
  const anna = page.locator('.phone');
  const dad = onePhone ? anna : page.locator('.companion');
  const role = async (name: 'Telefon taty' | 'Telefon Anny') => {
    if (onePhone) await button(page, name).click();
  };
  await anna.getByRole('button', { name: /Tata · Stanisław/ }).click();
  await expect(anna).not.toContainText('19 gru');
  await button(page, 'Poproś o dostęp do terminów').click();
  await role('Telefon taty');
  await dad.getByRole('button', { name: 'Nie, odmawiam' }).click();
  await role('Telefon Anny');
  await expect(anna).toContainText('Tata odrzucił prośbę');
  await expect(anna).not.toContainText('19 gru');
  await button(page, 'Poproś ponownie').click();
  await role('Telefon taty');
  await dad.getByRole('button', { name: 'Tak, udostępnij terminy' }).click();
  await role('Telefon Anny');
  await expect(anna).toContainText('19 gru');
  await button(page, 'Kalendarz rodziny').click();
  await expect(anna).toContainText('Tata · 11:00');
  if (onePhone) {
    await anna.getByRole('button', { name: /Wizyta w urzędzie/ }).click();
    await role('Telefon taty');
  }
  await dad.getByRole('button', { name: 'Cofnij zgodę' }).click();
  await button(page, 'Potwierdzam cofnięcie').click();
  await expect(dad).toContainText('Stanisław cofnął dostęp do terminów.');
  if (onePhone) {
    await role('Telefon Anny');
    await button(page, 'Kalendarz rodziny').click();
  }
  await expect(anna).not.toContainText('Tata · 11:00');
  await button(page, 'Dziś').click();
  await expect(anna).toContainText('Tata cofnął zgodę');
  await button(page, 'Historia').click();
  await expect(anna).toContainText('Stanisław cofnął dostęp do terminów.');
  await expect(anna).toContainText('Stanisław odrzucił prośbę.');
});

test('the age receipt discloses no identity details and city opens its own preview', async ({ page }) => {
  await button(page, 'Tylko 18+').click();
  const recipient = page.locator('.receiver');
  await expect(recipient).toContainText('Kino Kijów');
  await expect(recipient).not.toContainText(/PESEL|Anna|1992|Kraków/);
  await button(page, 'Potwierdź tylko 18+').click();
  await expect(recipient).toContainText('Osoba ma ukończone 18 lat');
  await button(page, 'Zobacz potwierdzenie').click();
  await expect(page.locator('.phone')).toContainText('Potwierdzono tylko pełnoletność (18+).');
  await button(page, 'Dziś').click();
  await button(page, 'Miasto').click();
  await expect(recipient).toContainText('Miejsce zamieszkania: Kraków');
  await expect(recipient).not.toContainText('Osoba ma ukończone 18 lat');
});

test('paying the fine updates the wallet, inbox and family calendar', async ({ page }) => {
  const first = page.locator('.wallet-list button').first();
  await expect(first).toContainText('Do jutra · 200 zł');
  await first.click();
  await button(page, 'Zapłać').click();
  await button(page, 'Zapłać 200 zł').click();
  await expect(page.getByText('Opłacony', { exact: true })).toBeVisible();
  await button(page, 'Dziś').click();
  await expect(first).toContainText('OC Toyoty');
  await page.getByRole('button', { name: /Skrzynka, nowe/ }).click();
  await expect(page.locator('.phone')).toContainText('Potwierdzenie płatności · 200 zł');
  await button(page, 'Bliscy').click();
  await button(page, 'Kalendarz rodziny').click();
  await expect(page.locator('.phone')).not.toContainText('Mandat za parkowanie');
});

test('help on a short phone scrolls and returns keyboard focus to its opener', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 600 });
  await button(page, 'Demo').click();
  await page.locator('.chapter-list button').nth(2).click();
  const opener = page.locator('.story-info');
  await opener.focus();
  await page.keyboard.press('Enter');
  const sheet = page.locator('.sheet');
  await expect(sheet).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await expect.poll(() => currentRoute(page)).toBe('move-1');
  expect(await sheet.evaluate(el => getComputedStyle(el).overflowY)).toBe('auto');
  const close = sheet.getByRole('button', { name: 'Zamknij', exact: true });
  await close.focus();
  await expect(close).toBeInViewport();
  await page.keyboard.press('Escape');
  await expect(opener).toBeFocused();
});
