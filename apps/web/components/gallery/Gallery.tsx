'use client';

import {
	lazy,
	Suspense,
	useCallback,
	useDeferredValue,
	useEffect,
	useMemo,
	useRef,
	useState,
	type CSSProperties,
} from 'react';
import { SettingsPanel } from '@/components/settings/SettingsPanel';
import { SettingsSheet } from '@/components/settings/SettingsSheet';
import { XGlyph } from '@/components/ui/glyphs';
import { copyText, useCopyMessage } from '@/lib/copy-store';
import { setGridMetrics } from '@/lib/grid-metrics';
import { CLIENT_PREFIX, SERVER_PREFIX } from '@/lib/hydration-gate';
import { iconLink, setIconParam, useIconParam } from '@/lib/icon-param';
import { iconBySlug, icons, iconsWithAliases, type Icon } from '@/lib/icons';
import { isPanelOpen, setPanelOpen, usePanelOpen } from '@/lib/panel-store';
import { playSlugs } from '@/lib/play-store';
import { setActiveTile } from '@/lib/roving-store';
import { searchItems, tokenize } from '@/lib/search';
import { matchesDefaults } from '@/lib/settings/schema';
import { getSettings, useSettings } from '@/lib/settings/store';
import { copySnippet } from '@/lib/snippets';
import { siteConfig } from '@/site.config';
import type { TileIconProps } from './IconTile';
import { LetterRail } from './LetterRail';
import { LetterSection, type GridData } from './LetterSection';
import { Toolbar } from './Toolbar';
import { useGridNav, type NavGroup } from './useGridNav';
import { useLazyHydration } from './useLazyHydration';

const { layout } = siteConfig.theme;
const { features, site } = siteConfig;
const { hydrateChunkSize, initialTiles } = siteConfig.performance;

const COPY_LABELS = { import: 'import line', jsx: 'JSX', name: 'name' } as const;

const IconDrawer = lazy(() => import('@/components/drawer/IconDrawer'));

interface Group {
	letter: string | null;
	items: Icon[];
}

const groupKey = (group: Group) => group.letter ?? 'all';

function groupByLetter(items: Icon[]): Group[] {
	const groups: Group[] = [];
	for (const item of items) {
		const last = groups[groups.length - 1];
		if (last && last.letter === item.letter) last.items.push(item);
		else groups.push({ letter: item.letter, items: [item] });
	}
	return groups;
}

export function Gallery() {
	const settings = useSettings();
	const [query, setQuery] = useState('');
	const deferredQuery = useDeferredValue(query);
	const [sheetOpen, setSheetOpen] = useState(false);
	const panelOpen = usePanelOpen();
	const copyMessage = useCopyMessage();

	const pool = settings.showAliases ? iconsWithAliases : icons;
	const searching = tokenize(deferredQuery).length > 0;
	const results = useMemo(() => searchItems(pool, deferredQuery), [pool, deferredQuery]);

	const groups = useMemo<Group[]>(
		() =>
			settings.groupByLetter && !searching
				? groupByLetter(results)
				: [{ letter: null, items: results }],
		[settings.groupByLetter, searching, results]
	);

	const slugsRef = useRef<string[]>([]);
	const navGroupsRef = useRef<NavGroup[]>([]);

	useEffect(() => {
		slugsRef.current = results.map((icon) => icon.slug);
		let start = 0;
		navGroupsRef.current = groups.map((group) => {
			const entry = { key: groupKey(group), start, length: group.items.length };
			start += group.items.length;
			return entry;
		});
		setActiveTile(null);
	}, [results, groups]);

	const prefix = !searching && matchesDefaults(settings) ? SERVER_PREFIX : CLIENT_PREFIX;
	const chunkOffsets = useMemo(() => {
		const offsets: number[] = [];
		for (let i = 0; i < groups.length; i++) {
			const before =
				i === 0 ? 0 : offsets[i - 1] + Math.ceil(groups[i - 1].items.length / hydrateChunkSize);
			offsets.push(before);
		}
		return offsets;
	}, [groups]);

	const initialFlags = useMemo(() => {
		const flags: boolean[] = [];
		let start = 0;
		for (const group of groups) {
			flags.push(start < initialTiles);
			start += group.items.length;
		}
		return flags;
	}, [groups]);

	const sectionsRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		const root = sectionsRef.current;
		if (!root) return;
		const measure = () => {
			const item = root.querySelector<HTMLElement>('.g-grid > .g-item');
			const list = item?.parentElement;
			if (!item || !list) return;
			const style = getComputedStyle(list);
			setGridMetrics({
				cols: Math.max(1, style.gridTemplateColumns.split(' ').length),
				rowHeight: item.getBoundingClientRect().height,
				gap: parseFloat(style.rowGap) || 0,
			});
		};
		measure();
		const observer = new ResizeObserver(measure);
		observer.observe(root);
		const item = root.querySelector('.g-grid > .g-item');
		if (item) observer.observe(item);
		return () => observer.disconnect();
	}, [groups]);

	const onKeyDown = useGridNav({ slugs: slugsRef, groups: navGroupsRef });
	useLazyHydration(groups, prefix);

	const iconProps = useMemo<TileIconProps>(
		() => ({
			size: settings.iconSize,
			hoverable: settings.hoverable,
			loopOnHover: settings.loopOnHover,
			animateOnClick: settings.animateOnClick,
			autoAnimateOnLoad: settings.autoAnimateOnLoad,
		}),
		[
			settings.iconSize,
			settings.hoverable,
			settings.loopOnHover,
			settings.animateOnClick,
			settings.autoAnimateOnLoad,
		]
	);
	const deferredIconProps = useDeferredValue(iconProps);

	const grid = useMemo<GridData>(
		() => ({
			cols: settings.columnsMode,
			style: settings.tileStyle,
			preview: settings.preview,
			names: settings.showNames ? 'on' : 'off',
			namePos: settings.namePosition,
		}),
		[
			settings.columnsMode,
			settings.tileStyle,
			settings.preview,
			settings.showNames,
			settings.namePosition,
		]
	);

	const shellStyle = {
		'--g-gap': `${settings.gap}px`,
		'--g-tile-w': `${settings.tileWidth}px`,
		'--g-aspect': settings.tileAspect,
		'--g-cols-phone': settings.colsPhone,
		'--g-cols-tablet': settings.colsTablet,
		'--g-cols-desktop': settings.colsDesktop,
		'--g-icon-color': settings.iconColor === 'theme' ? undefined : settings.iconColor,
	} as CSSProperties;

	const copyIcon = useCallback((icon: Icon) => {
		const current = getSettings();
		void copyText(icon.slug, copySnippet(icon.name, current), icon.name);
	}, []);

	const selected = useIconParam();
	const opener = useRef<string | null>(null);

	const activate = useCallback(
		(icon: Icon) => {
			if (getSettings().clickAction === 'copy') {
				copyIcon(icon);
				return;
			}
			opener.current = icon.slug;
			setIconParam(icon.slug);
		},
		[copyIcon]
	);

	const selectedIcon = selected ? iconBySlug.get(selected) : undefined;
	const position = selectedIcon ? results.findIndex((icon) => icon.slug === selected) : -1;

	const step = useCallback(
		(delta: number) => {
			if (position < 0 || results.length === 0) return;
			setIconParam(results[(position + delta + results.length) % results.length].slug);
		},
		[position, results]
	);

	const closeDrawer = useCallback(() => {
		const last = selected;
		setIconParam(null);
		const tile =
			(last && document.getElementById(`tile-${last}`)) ||
			(opener.current && document.getElementById(`tile-${opener.current}`));
		if (tile) {
			setActiveTile(tile.dataset.slug ?? null);
			tile.focus({ preventScroll: true });
		}
		opener.current = null;
	}, [selected]);

	const playAll = useCallback(() => {
		const top = layout.headerHeight + layout.toolbarHeight;
		const slugs: string[] = [];
		document.querySelectorAll<HTMLElement>('[data-tile]').forEach((el) => {
			const rect = el.getBoundingClientRect();
			if (rect.width > 0 && rect.bottom > top && rect.top < window.innerHeight) {
				slugs.push(el.dataset.slug ?? '');
			}
		});
		playSlugs(slugs);
	}, []);

	const closeSheet = useCallback(() => setSheetOpen(false), []);

	const customize = useCallback(() => {
		if (window.matchMedia(`(min-width:${layout.breakpoints.tablet}px)`).matches) {
			setPanelOpen(!isPanelOpen());
		} else {
			setSheetOpen(true);
		}
	}, []);

	const anchors = useMemo(() => {
		const out: Record<string, string> = {};
		for (const group of groups) {
			if (group.letter) {
				out[group.letter] = `letter-${group.letter}`;
				continue;
			}
			for (const item of group.items) {
				if (!out[item.letter]) out[item.letter] = `tile-${item.slug}`;
			}
		}
		return out;
	}, [groups]);

	const fallbackSlug = results[0]?.slug;
	const showRail = settings.letterRail && !searching;
	const count = results.length;
	const summary = searching
		? `${count} ${count === 1 ? 'result' : 'results'} for “${deferredQuery.trim()}”`
		: `${count} icons`;

	return (
		<div className="g-shell" style={shellStyle}>
			<aside id="customize-panel" className="g-sidebar" aria-label="Gallery settings">
				<div className="border-b-hair bg-canvas sticky top-0 z-10 flex h-(--toolbar-h) items-center justify-between px-4">
					<h2 className="text-text text-sm font-medium">Customize</h2>
					<button
						type="button"
						aria-label="Close customize panel"
						onClick={() => {
							setPanelOpen(false);
							document.getElementById('customize-button')?.focus();
						}}
						className="text-muted hover:text-text rounded-sm flex size-8 items-center justify-center"
					>
						<XGlyph />
					</button>
				</div>
				<SettingsPanel />
			</aside>
			<div className="min-w-0">
				<Toolbar
					query={query}
					onQuery={setQuery}
					onPlayAll={playAll}
					onCustomize={customize}
					customizing={panelOpen || sheetOpen}
				/>
				<div className="flex px-4 sm:px-6">
					<div className="min-w-0 flex-1 py-6" onKeyDown={onKeyDown}>
						<p role="status" className="text-muted mb-6 text-sm">
							{summary}
						</p>
						{count === 0 ? (
							<div className="flex flex-col items-center gap-3 py-24 text-center">
								<p className="text-text text-base font-medium">No icons match “{query.trim()}”</p>
								<p className="text-muted text-sm">
									Try a shorter word, or search by part of a name.
								</p>
								<div className="flex items-center gap-4 pt-2 text-sm">
									<button
										type="button"
										onClick={() => setQuery('')}
										className="text-text hover:text-muted rounded-sm underline underline-offset-4"
									>
										Clear search
									</button>
									<a
										href={`${site.repoUrl}/issues/new/choose`}
										target="_blank"
										rel="noreferrer"
										className="text-text hover:text-muted rounded-sm underline underline-offset-4"
									>
										Request this icon
									</a>
								</div>
							</div>
						) : (
							<div ref={sectionsRef} className="flex flex-col gap-10">
								{groups.map((group, index) => (
									<LetterSection
										key={groupKey(group)}
										letter={group.letter}
										sectionKey={groupKey(group)}
										initial={initialFlags[index]}
										items={group.items}
										prefix={prefix}
										chunkOffset={chunkOffsets[index]}
										grid={grid}
										kebab={settings.nameFormat === 'kebab'}
										copyLabel={COPY_LABELS[settings.copyFormat]}
										iconProps={deferredIconProps}
										fallbackSlug={fallbackSlug}
										showNew={features.newBadge}
										onActivate={activate}
										onCopy={copyIcon}
									/>
								))}
							</div>
						)}
					</div>
					{showRail ? <LetterRail anchors={anchors} /> : null}
				</div>
			</div>
			<SettingsSheet open={sheetOpen} onClose={closeSheet} />
			{selectedIcon ? (
				<Suspense fallback={null}>
					<IconDrawer
						icon={selectedIcon}
						position={position}
						total={results.length}
						onPrev={() => step(-1)}
						onNext={() => step(1)}
						onClose={closeDrawer}
						shareLink={iconLink(selectedIcon.slug)}
					/>
				</Suspense>
			) : null}
			<div aria-live="polite" className="sr-only">
				{copyMessage}
			</div>
		</div>
	);
}
