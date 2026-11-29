import fs from 'node:fs';
import path from 'node:path';
import { chromium } from '@playwright/test';
import * as icons from 'aliveicon';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { markElements, tailMark, tileMark } from '../lib/brand.ts';
import { siteConfig } from '../site.config.ts';

const appDir = path.resolve(import.meta.dirname, '..');
const repoRoot = path.resolve(appDir, '../..');
const assetsDir = path.join(repoRoot, '.github', 'assets');
const { light, dark } = siteConfig.theme.colors;
const { site } = siteConfig;

const fontDir = path.join(appDir, 'node_modules', 'geist', 'dist', 'fonts');
const font = (file) => fs.readFileSync(path.join(fontDir, file)).toString('base64');
const fontCss = `
@font-face { font-family: 'Geist'; src: url(data:font/woff2;base64,${font('geist-sans/Geist-Variable.woff2')}) format('woff2'); font-weight: 100 900; }
@font-face { font-family: 'Geist Mono'; src: url(data:font/woff2;base64,${font('geist-mono/GeistMono-Variable.woff2')}) format('woff2'); font-weight: 100 900; }
* { box-sizing: border-box; margin: 0; }
body { font-family: 'Geist', sans-serif; -webkit-font-smoothing: antialiased; }
`;

const strokeAttrs = 'fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';

const outlineSvg = (mark, size, color) =>
	`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="${size}" height="${size}" ${strokeAttrs} stroke="${color}">${markElements(mark)}</svg>`;

const filledTileSvg = (size, fill, ink) =>
	`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="${size}" height="${size}"><rect x="1" y="1" width="22" height="22" rx="6" fill="${fill}"/><g ${strokeAttrs} stroke="${ink}">${markElements({ ...tileMark, frame: undefined })}</g></svg>`;

const iconSvg = () =>
	[
		`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" ${strokeAttrs} stroke="${light.brand}">`,
		`  <style>@media (prefers-color-scheme: dark) { svg { stroke: ${dark.brand}; } }</style>`,
		`  ${markElements(tileMark)}`,
		'</svg>',
		'',
	].join('\n');

const gridIcons = [
	'Heart',
	'Bell',
	'Sparkles',
	'Rocket',
	'Camera',
	'House',
	'Mail',
	'Zap',
	'Star',
	'Settings',
	'Search',
	'Gift',
];

const iconMarkup = (name, size) => {
	const component = icons[name];
	if (!component) throw new Error(`aliveicon has no export named ${name}`);
	return renderToStaticMarkup(createElement(component, { size }));
};

const lockup = (textSize, textColor, markColor = light.brand) => {
	const markSize = Math.round(textSize * 1.4);
	return `
	<div class="lockup" style="display:flex;align-items:center;gap:${Math.round(markSize * 0.12)}px">
		${outlineSvg(tailMark, markSize, markColor)}
		<span style="font-size:${textSize}px;font-weight:600;letter-spacing:-0.04em;line-height:1;color:${textColor}">${site.name}</span>
	</div>`;
};

const socialCard = (width, height) => {
	const tile = Math.round(height * 0.178);
	const gap = Math.round(tile * 0.125);
	return `
	<div style="width:${width}px;height:${height}px;background:${light.canvas};display:flex;align-items:center;justify-content:space-between;padding:0 ${Math.round(width * 0.067)}px;gap:48px">
		<div style="display:flex;flex-direction:column;gap:28px;max-width:${Math.round(width * 0.44)}px">
			${lockup(Math.round(height * 0.11), light.text)}
			<p style="font-size:${Math.round(height * 0.046)}px;line-height:1.35;color:${light.textMuted};letter-spacing:-0.01em;text-wrap:balance">${site.tagline}</p>
			<div style="align-self:flex-start;display:flex;align-items:center;gap:12px;padding:12px 18px;border:1px solid ${light.border};border-radius:10px;background:${light.surface};font-family:'Geist Mono',monospace;font-size:${Math.round(height * 0.035)}px;color:${light.text}">
				<span style="color:${light.brand}">$</span>npm i ${site.name}
			</div>
		</div>
		<div style="display:grid;grid-template-columns:repeat(4,${tile}px);gap:${gap}px">
			${gridIcons
				.map(
					(name) =>
						`<div style="width:${tile}px;height:${tile}px;display:grid;place-items:center;border:1px solid ${light.border};border-radius:${Math.round(tile * 0.14)}px;background:${light.surface};color:${light.icon}">${iconMarkup(name, Math.round(tile * 0.4))}</div>`
				)
				.join('')}
		</div>
	</div>`;
};

const page = (body, background = 'transparent') =>
	`<!doctype html><html><head><meta charset="utf-8"><style>${fontCss} html,body{background:${background}}</style></head><body>${body}</body></html>`;

function ico(pngs) {
	const header = Buffer.alloc(6);
	header.writeUInt16LE(0, 0);
	header.writeUInt16LE(1, 2);
	header.writeUInt16LE(pngs.length, 4);
	const entries = [];
	let offset = 6 + 16 * pngs.length;
	for (const { size, data } of pngs) {
		const entry = Buffer.alloc(16);
		entry.writeUInt8(size >= 256 ? 0 : size, 0);
		entry.writeUInt8(size >= 256 ? 0 : size, 1);
		entry.writeUInt8(0, 2);
		entry.writeUInt8(0, 3);
		entry.writeUInt16LE(1, 4);
		entry.writeUInt16LE(32, 6);
		entry.writeUInt32LE(data.length, 8);
		entry.writeUInt32LE(offset, 12);
		offset += data.length;
		entries.push(entry);
	}
	return Buffer.concat([header, ...entries, ...pngs.map((p) => p.data)]);
}

const browser = await chromium.launch();
const contexts = new Map();

async function render(html, { width, height, scale = 1, transparent = false, selector }) {
	if (!contexts.has(scale))
		contexts.set(scale, await browser.newContext({ deviceScaleFactor: scale }));
	const tab = await contexts.get(scale).newPage();
	await tab.setViewportSize({ width, height });
	await tab.setContent(html);
	await tab.evaluate(() => document.fonts.ready);
	const target = selector ? tab.locator(selector) : tab;
	const data = await target.screenshot({ omitBackground: transparent });
	await tab.close();
	return data;
}

const write = (file, data) => {
	fs.mkdirSync(path.dirname(file), { recursive: true });
	fs.writeFileSync(file, data);
	console.log(`wrote ${path.relative(repoRoot, file)}`);
};

try {
	write(path.join(appDir, 'app', 'icon.svg'), iconSvg());

	const favicon = [];
	for (const size of [16, 32, 48]) {
		const svg = filledTileSvg(size, light.brand, light.brandText);
		favicon.push({
			size,
			data: await render(page(svg), { width: size, height: size, transparent: true }),
		});
	}
	write(path.join(appDir, 'app', 'favicon.ico'), ico(favicon));

	const apple = `<div style="width:180px;height:180px;background:${light.brand};display:grid;place-items:center">${outlineSvg(tailMark, 140, light.brandText)}</div>`;
	write(
		path.join(appDir, 'app', 'apple-icon.png'),
		await render(page(apple), { width: 180, height: 180 })
	);

	write(
		path.join(appDir, 'app', 'opengraph-image.png'),
		await render(page(socialCard(1200, 630)), { width: 1200, height: 630 })
	);
	write(
		path.join(appDir, 'app', 'opengraph-image.alt.txt'),
		`${site.name}: animated SVG icons for React. The ${site.name} logo, a lowercase "a" with a heartbeat, next to a grid of twelve icons.`
	);

	write(
		path.join(assetsDir, 'social-preview.png'),
		await render(page(socialCard(1280, 640)), { width: 1280, height: 640 })
	);

	for (const [name, theme] of [
		['logo-light.png', light],
		['logo-dark.png', dark],
	]) {
		write(
			path.join(assetsDir, name),
			await render(
				page(
					`<div style="display:inline-block;padding:4px">${lockup(52, theme.text, theme.brand)}</div>`
				),
				{
					width: 600,
					height: 200,
					scale: 2,
					transparent: true,
					selector: 'body > div',
				}
			)
		);
	}
} finally {
	await browser.close();
}
