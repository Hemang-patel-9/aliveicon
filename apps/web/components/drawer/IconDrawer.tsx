'use client';

import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import {
	ArrowUpRightGlyph,
	CheckGlyph,
	ChevronLeftGlyph,
	ChevronRightGlyph,
	CopyGlyph,
	LinkGlyph,
	PlayGlyph,
	XGlyph,
} from '@/components/ui/glyphs';
import { cn } from '@/lib/cn';
import { copyText, useCopyMessage, useIsCopied } from '@/lib/copy-store';
import { getIconComponent, isBlockLoaded, loadBlock, renderIcon } from '@/lib/icon-registry';
import { aliasesOf, type Icon } from '@/lib/icons';
import { useSettings } from '@/lib/settings/store';
import { toSlug } from '@/lib/slug';
import { importSnippet, jsxSnippet, refSnippet } from '@/lib/snippets';
import { siteConfig } from '@/site.config';

export interface IconDrawerProps {
	icon: Icon;
	position: number;
	total: number;
	onPrev: () => void;
	onNext: () => void;
	onClose: () => void;
	shareLink: string;
}

const { drawer, site } = siteConfig;
const TAB_LABELS = { import: 'Import', jsx: 'JSX', ref: 'Ref' } as const;
const BACKDROPS = [
	{ value: 'canvas', label: 'Page' },
	{ value: 'light', label: 'Light' },
	{ value: 'dark', label: 'Dark' },
] as const;
const LOOP_MS = 1600;

type Backdrop = (typeof BACKDROPS)[number]['value'];
type Tab = (typeof drawer.codeTabs)[number];

function CopyButton({ id, text, label }: { id: string; text: string; label: string }) {
	const copied = useIsCopied(id);
	return (
		<button
			type="button"
			aria-label={`Copy ${label}`}
			onClick={() => void copyText(id, text, label)}
			className={cn(
				'border-hair rounded-sm bg-raised duration-fast flex size-7 shrink-0 items-center justify-center transition-colors',
				copied ? 'text-brand' : 'text-muted hover:text-text'
			)}
		>
			{copied ? <CheckGlyph width={14} height={14} /> : <CopyGlyph width={14} height={14} />}
		</button>
	);
}

function Section({ title, children }: { title: string; children: ReactNode }) {
	return (
		<section className="flex flex-col gap-3">
			<h3 className="text-subtle font-mono text-xs tracking-wide uppercase">{title}</h3>
			{children}
		</section>
	);
}

export default function IconDrawer({
	icon,
	position,
	total,
	onPrev,
	onNext,
	onClose,
	shareLink,
}: IconDrawerProps) {
	const dialog = useRef<HTMLDialogElement>(null);
	const settings = useSettings();
	const copyMessage = useCopyMessage();
	const target = icon.target ?? icon.name;
	const [loadedBlock, setLoadedBlock] = useState<string | null>(null);
	const ready = loadedBlock === icon.block || isBlockLoaded(icon.block);
	const [backdrop, setBackdrop] = useState<Backdrop>('canvas');
	const [loop, setLoop] = useState(false);
	const [plays, setPlays] = useState(0);
	const [tab, setTab] = useState<Tab>(drawer.codeTabs[0]);
	const play = () => setPlays((count) => count + 1);

	useEffect(() => {
		const el = dialog.current;
		if (!el || el.open) return;
		el.showModal();
		el.focus();
	}, []);

	useEffect(() => {
		if (isBlockLoaded(icon.block)) return;
		let live = true;
		void loadBlock(icon.block).then(() => {
			if (live) setLoadedBlock(icon.block);
		});
		return () => {
			live = false;
		};
	}, [icon.block]);

	useEffect(() => {
		if (!loop) return;
		const timer = setInterval(() => setPlays((count) => count + 1), LOOP_MS);
		return () => clearInterval(timer);
	}, [loop]);

	const available = ready && Boolean(getIconComponent(target));
	const aliases = aliasesOf(target).filter((name) => name !== icon.name);
	const snippets: Record<Tab, string> = {
		import: importSnippet(icon.name),
		jsx: jsxSnippet(icon.name, settings),
		ref: refSnippet(icon.name),
	};
	const canStep = drawer.showPrevNext && total > 1 && position >= 0;

	const onKeyDown = (event: KeyboardEvent<HTMLDialogElement>) => {
		if (!canStep) return;
		const el = event.target as HTMLElement;
		if (el.closest('input, textarea, select, [role="radiogroup"]')) return;
		if (event.key === 'ArrowLeft') {
			event.preventDefault();
			onPrev();
		} else if (event.key === 'ArrowRight') {
			event.preventDefault();
			onNext();
		}
	};

	const stepClass =
		'text-muted hover:text-text rounded-sm duration-fast flex size-8 items-center justify-center transition-colors disabled:opacity-30';

	return (
		<dialog
			ref={dialog}
			tabIndex={-1}
			aria-labelledby="drawer-title"
			className="g-drawer"
			onClose={onClose}
			onKeyDown={onKeyDown}
			onClick={(event) => {
				if (event.target === event.currentTarget) dialog.current?.close();
			}}
		>
			<div className="flex h-full max-h-[inherit] flex-col">
				<div className="border-b-hair flex h-(--toolbar-h) shrink-0 items-center gap-2 pr-3 pl-5">
					<h2 id="drawer-title" className="text-text min-w-0 flex-1 truncate font-semibold">
						{icon.name}
					</h2>
					{canStep ? (
						<div className="flex items-center gap-1">
							<button
								type="button"
								aria-label="Previous icon"
								onClick={onPrev}
								className={stepClass}
							>
								<ChevronLeftGlyph />
							</button>
							<span className="text-subtle px-1 font-mono text-xs tabular-nums">
								{position + 1} / {total}
							</span>
							<button type="button" aria-label="Next icon" onClick={onNext} className={stepClass}>
								<ChevronRightGlyph />
							</button>
						</div>
					) : null}
					<button
						type="button"
						aria-label="Close details"
						onClick={() => dialog.current?.close()}
						className={stepClass}
					>
						<XGlyph />
					</button>
				</div>

				<div className="flex min-h-0 flex-1 flex-col gap-7 overflow-y-auto overscroll-contain px-5 py-5 *:shrink-0">
					<div className="flex flex-wrap items-center gap-2">
						<code className="text-muted font-mono text-xs">{icon.slug}</code>
						{icon.isNew ? (
							<span className="g-badge static" data-kind="new">
								New
							</span>
						) : null}
						{icon.target ? (
							<span className="text-subtle text-xs">
								{icon.deprecated ? 'Deprecated name for' : 'Alias of'}{' '}
								<span className="text-text font-medium">{icon.target}</span>
							</span>
						) : null}
						{icon.brand ? <span className="text-subtle text-xs">Brand icon</span> : null}
					</div>

					<div className="flex flex-col gap-2">
						<div
							className="g-stage border-hair rounded-lg flex h-56 items-center justify-center"
							data-bg={backdrop}
						>
							{available ? (
								renderIcon(
									target,
									{ size: drawer.largePreviewSize, autoAnimateOnLoad: true },
									plays
								)
							) : (
								<span className="text-subtle text-sm">Loading…</span>
							)}
						</div>
						<div className="flex flex-wrap items-center justify-between gap-2">
							<div className="flex items-center gap-2">
								<button
									type="button"
									onClick={play}
									className="border-hair rounded-control bg-raised text-text hover:border-border-strong duration-fast flex h-8 items-center gap-1.5 px-2.5 text-xs font-medium transition-colors"
								>
									<PlayGlyph width={12} height={12} />
									Play
								</button>
								<button
									type="button"
									aria-pressed={loop}
									onClick={() => setLoop((value) => !value)}
									className={cn(
										'border-hair rounded-control bg-raised duration-fast flex h-8 items-center px-2.5 text-xs font-medium transition-colors',
										loop ? 'border-brand text-brand' : 'text-text hover:border-border-strong'
									)}
								>
									Loop
								</button>
							</div>
							<div
								role="radiogroup"
								aria-label="Preview background"
								className="border-hair rounded-control bg-raised flex gap-0.5 p-0.5"
							>
								{BACKDROPS.map((option) => (
									<button
										key={option.value}
										type="button"
										role="radio"
										aria-checked={backdrop === option.value}
										onClick={() => setBackdrop(option.value)}
										className={cn(
											'rounded-sm duration-fast h-6 px-2 text-xs transition-colors',
											backdrop === option.value
												? 'bg-sunken text-text font-medium'
												: 'text-muted hover:text-text'
										)}
									>
										{option.label}
									</button>
								))}
							</div>
						</div>
					</div>

					<Section title="Sizes">
						<div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
							{drawer.previewSizes.map((size) => (
								<div
									key={size}
									className="border-hair rounded-md text-icon flex flex-col items-center justify-end gap-2 px-1 pt-3 pb-2"
								>
									<div className="flex h-16 items-center justify-center">
										{available ? renderIcon(target, { size }, size) : null}
									</div>
									<span className="text-subtle font-mono text-xs">{size}</span>
								</div>
							))}
						</div>
					</Section>

					<Section title="Code">
						<div className="border-hair rounded-md bg-code-bg overflow-hidden">
							<div className="border-b-hair flex items-center justify-between gap-2 px-2 py-1.5">
								<div className="flex gap-0.5">
									{drawer.codeTabs.map((key) => (
										<button
											key={key}
											type="button"
											aria-pressed={tab === key}
											onClick={() => setTab(key)}
											className={cn(
												'rounded-sm duration-fast h-7 px-2.5 text-xs font-medium transition-colors',
												tab === key
													? 'bg-raised text-text border-hair'
													: 'text-muted hover:text-text'
											)}
										>
											{TAB_LABELS[key]}
										</button>
									))}
								</div>
								<CopyButton
									id={`snippet-${tab}`}
									text={snippets[tab]}
									label={`${TAB_LABELS[tab]} code`}
								/>
							</div>
							<pre className="text-code-text overflow-x-auto p-4 font-mono text-xs leading-5 tab-2">
								<code>{snippets[tab]}</code>
							</pre>
						</div>
					</Section>

					{aliases.length > 0 ? (
						<Section title="Also exported as">
							<div className="flex flex-wrap gap-1.5">
								{aliases.map((name) => (
									<code
										key={name}
										className="border-hair rounded-sm text-muted font-mono px-1.5 py-0.5 text-xs"
									>
										{name}
									</code>
								))}
							</div>
						</Section>
					) : null}

					<div className="border-t-hair flex flex-wrap items-center gap-2 pt-5">
						<ShareLink link={shareLink} />
						{drawer.showLucideLink && !icon.brand ? (
							<a
								href={`${site.lucideUrl}/icons/${icon.target ? toSlug(icon.target) : icon.slug}`}
								target="_blank"
								rel="noreferrer"
								className="text-muted hover:text-text rounded-sm duration-fast inline-flex items-center gap-1 px-1 text-sm transition-colors"
							>
								View on Lucide
								<ArrowUpRightGlyph width={12} height={12} />
							</a>
						) : null}
					</div>
				</div>
			</div>
			<div aria-live="polite" className="sr-only">
				{copyMessage}
			</div>
		</dialog>
	);
}

function ShareLink({ link }: { link: string }) {
	const copied = useIsCopied('icon-link');
	return (
		<button
			type="button"
			onClick={() => void copyText('icon-link', link, 'link to this icon')}
			className="border-hair rounded-control bg-surface text-text hover:border-border-strong duration-fast flex h-(--control-h) items-center gap-2 px-3 text-sm font-medium transition-colors"
		>
			{copied ? <CheckGlyph width={14} height={14} /> : <LinkGlyph width={14} height={14} />}
			{copied ? 'Link copied' : 'Copy link'}
		</button>
	);
}
