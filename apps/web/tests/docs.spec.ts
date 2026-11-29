import { expect, test } from '@playwright/test';
import { DOC_SECTIONS } from '../lib/docs';

test('the docs page renders every section with no console errors', async ({ page }) => {
	const problems: string[] = [];
	page.on('console', (msg) => {
		if (msg.type() === 'error') problems.push(msg.text());
	});
	page.on('pageerror', (err) => problems.push(err.message));
	await page.goto('./docs/');
	await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
	await expect(page).toHaveTitle(/^Docs \| /);
	for (const section of DOC_SECTIONS) {
		await expect(page.getByRole('heading', { level: 2, name: section.title })).toBeAttached();
	}
	expect(problems).toEqual([]);
});

test('the header marks Docs as the current page', async ({ page }) => {
	await page.goto('./docs/');
	const primary = page.getByRole('navigation', { name: 'Primary' });
	await expect(primary.getByRole('link', { name: 'Docs' })).toHaveAttribute('aria-current', 'page');
	await expect(primary.getByRole('link', { name: 'Icons' })).not.toHaveAttribute(
		'aria-current',
		'page'
	);
});

test('the table of contents jumps to a section and marks it', async ({ page }) => {
	await page.goto('./docs/');
	await page.waitForLoadState('networkidle');
	const toc = page.getByRole('navigation', { name: 'On this page' });
	await toc.getByRole('link', { name: 'Ref API' }).click();
	await expect(page).toHaveURL(/#ref$/);
	await expect(toc.getByRole('link', { name: 'Ref API' })).toHaveAttribute(
		'aria-current',
		'location'
	);
});

test('install tabs switch the command and copy it', async ({ page, context }) => {
	await context.grantPermissions(['clipboard-read', 'clipboard-write']);
	await page.goto('./docs/');
	await page.waitForLoadState('networkidle');
	await page.getByRole('button', { name: 'pnpm', exact: true }).click();
	await page.getByRole('button', { name: 'Copy install command' }).click();
	expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
		'pnpm add aliveicon framer-motion'
	);
	await expect(page.locator('[aria-live="polite"]')).toHaveText('Copied install command');
});

test('the live examples render real icons', async ({ page }) => {
	await page.goto('./docs/');
	await expect(page.locator('#triggers figure svg')).toHaveCount(4);
	await expect(page.getByRole('button', { name: 'Delete' }).locator('svg')).toBeVisible();
});

test('the docs fit a phone without sideways scroll', async ({ page }) => {
	await page.setViewportSize({ width: 360, height: 740 });
	await page.goto('./docs/');
	await page.waitForLoadState('networkidle');
	const overflow = await page.evaluate(
		() => document.documentElement.scrollWidth - document.documentElement.clientWidth
	);
	expect(overflow).toBe(0);
});
