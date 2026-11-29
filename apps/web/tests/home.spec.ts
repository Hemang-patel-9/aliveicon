import fs from 'node:fs';
import path from 'node:path';
import { expect, test } from '@playwright/test';
import { siteConfig } from '../site.config';

const meta = JSON.parse(
	fs.readFileSync(path.join(import.meta.dirname, '../lib/generated/meta.json'), 'utf8')
) as { count: number };

const headline = siteConfig.hero.headline.replace(
	'{count}',
	new Intl.NumberFormat('en-US').format(meta.count)
);

test('the hero names the library and the real icon count', async ({ page }) => {
	await page.goto('./');
	await expect(page.locator('h1')).toHaveCount(1);
	await expect(page.getByRole('heading', { level: 1 })).toHaveText(headline);
	await expect(page.getByText(siteConfig.hero.lead)).toBeVisible();
});

test('the install command copies to the clipboard', async ({ page, context }) => {
	await context.grantPermissions(['clipboard-read', 'clipboard-write']);
	await page.goto('./');
	await page.waitForLoadState('networkidle');
	await page.getByRole('button', { name: /Copy install command/ }).click();
	await expect(page.locator('[aria-live="polite"]')).toHaveText('Copied install command');
	expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(siteConfig.hero.install);
});

test('browse icons brings the gallery to the top', async ({ page }) => {
	await page.goto('./');
	await page.waitForLoadState('networkidle');
	await page.getByRole('link', { name: 'Browse icons' }).click();
	await expect(page).toHaveURL(/#icons$/);
	await expect
		.poll(() => page.locator('#icons').evaluate((el) => Math.round(el.getBoundingClientRect().top)))
		.toBeLessThanOrEqual(siteConfig.theme.layout.headerHeight + 1);
	await expect(page.getByRole('searchbox', { name: 'Search icons' })).toBeInViewport();
});
