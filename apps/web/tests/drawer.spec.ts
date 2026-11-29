import fs from 'node:fs';
import path from 'node:path';
import { expect, test, type Page } from '@playwright/test';

const meta = JSON.parse(
	fs.readFileSync(path.join(import.meta.dirname, '../lib/generated/meta.json'), 'utf8')
) as { icons: { name: string; slug: string; brand: boolean }[] };

const first = meta.icons[0];
const second = meta.icons[1];
const brand = meta.icons.find((icon) => icon.brand);

const drawer = (page: Page) => page.getByRole('dialog');

async function ready(page: Page, url = './') {
	await page.goto(url);
	await page.waitForLoadState('networkidle');
	await expect(page.locator(`#tile-${first.slug}`)).toBeVisible();
}

test('clicking a tile opens its details and Escape returns to the tile', async ({ page }) => {
	await ready(page);
	await page.locator(`#tile-${first.slug}`).click();
	await expect(drawer(page)).toBeVisible();
	await expect(drawer(page).getByRole('heading', { name: first.name })).toBeVisible();
	await expect(page).toHaveURL(new RegExp(`\\?icon=${first.slug}$`));
	await expect(drawer(page).locator('.g-stage svg').first()).toBeVisible();

	await page.keyboard.press('Escape');
	await expect(drawer(page)).toHaveCount(0);
	await expect(page).not.toHaveURL(/icon=/);
	await expect(page.locator(`#tile-${first.slug}`)).toBeFocused();
});

test('a link with ?icon= opens that icon', async ({ page }) => {
	await ready(page, `./?icon=${second.slug}`);
	await expect(drawer(page).getByRole('heading', { name: second.name })).toBeVisible();
});

test('an unknown icon in the link is ignored', async ({ page }) => {
	await ready(page, './?icon=no-such-icon');
	await expect(drawer(page)).toHaveCount(0);
});

test('previous and next move through the list, also with arrow keys', async ({ page }) => {
	await ready(page);
	await page.locator(`#tile-${first.slug}`).click();
	await drawer(page).getByRole('button', { name: 'Next icon' }).click();
	await expect(drawer(page).getByRole('heading', { name: second.name })).toBeVisible();
	await expect(page).toHaveURL(new RegExp(`\\?icon=${second.slug}$`));

	await page.keyboard.press('ArrowLeft');
	await expect(drawer(page).getByRole('heading', { name: first.name })).toBeVisible();
});

test('the code tabs copy the matching snippet', async ({ page, context }) => {
	await context.grantPermissions(['clipboard-read', 'clipboard-write']);
	await ready(page);
	await page.locator(`#tile-${first.slug}`).click();
	const dialog = drawer(page);
	await dialog.getByRole('button', { name: 'Copy Import code' }).click();
	expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
		`import { ${first.name} } from 'aliveicon';`
	);

	await dialog.getByRole('button', { name: 'Ref', exact: true }).click();
	await expect(dialog.locator('pre')).toContainText('useRef<AnimatedIconHandle>');
	await dialog.getByRole('button', { name: 'Copy Ref code' }).click();
	expect(await page.evaluate(() => navigator.clipboard.readText())).toContain(
		`<${first.name} ref={icon} size={24} />`
	);
	await expect(dialog.locator('[aria-live="polite"]')).toHaveText('Copied Ref code');
});

test('lucide icons link to lucide and brand icons do not', async ({ page }) => {
	await ready(page, `./?icon=${first.slug}`);
	await expect(drawer(page).getByRole('link', { name: 'View on Lucide' })).toHaveAttribute(
		'href',
		`https://lucide.dev/icons/${first.slug}`
	);

	test.skip(!brand, 'no brand icons in this build');
	await page.goto(`./?icon=${brand?.slug}`);
	await expect(drawer(page).getByRole('heading', { name: brand?.name })).toBeVisible();
	await expect(drawer(page).getByRole('link', { name: 'View on Lucide' })).toHaveCount(0);
});

test.describe('phone', () => {
	test.use({ viewport: { width: 390, height: 800 } });

	test('details open as a bottom sheet without sideways scroll', async ({ page }) => {
		await ready(page);
		await page.locator(`#tile-${first.slug}`).click();
		await expect(drawer(page)).toBeVisible();
		const box = await drawer(page).boundingBox();
		expect(Math.round(box?.width ?? 0)).toBe(390);
		const overflow = await drawer(page).evaluate((el) => el.scrollWidth - el.clientWidth);
		expect(overflow).toBe(0);
	});
});
