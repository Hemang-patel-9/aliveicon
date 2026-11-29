'use client';

import {
	Activity,
	ArchiveX,
	Bell,
	BellRing,
	Heart,
	Rocket,
	Sparkles,
	type AnimatedIconHandle,
} from 'aliveicon';
import { useRef, useState, type ReactNode } from 'react';

function Demo({ label, hint, children }: { label: string; hint: string; children: ReactNode }) {
	return (
		<figure className="border-hair rounded-md bg-surface text-icon flex min-w-0 flex-col items-center gap-3 px-3 pt-6 pb-4 text-center">
			<div className="flex h-12 items-center justify-center">{children}</div>
			<figcaption className="flex flex-col gap-0.5">
				<span className="text-text font-mono text-xs">{label}</span>
				<span className="text-subtle text-xs">{hint}</span>
			</figcaption>
		</figure>
	);
}

function DemoGrid({ children }: { children: ReactNode }) {
	return <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">{children}</div>;
}

export function QuickStartDemo() {
	return (
		<div className="grid grid-cols-3 gap-2">
			<Demo label="<Activity />" hint="Hover me">
				<Activity size={32} />
			</Demo>
			<Demo label="loopOnHover" hint="Hover and hold">
				<BellRing size={32} loopOnHover />
			</Demo>
			<Demo label="animateOnClick" hint="Click me">
				<Rocket size={32} animateOnClick hoverable={false} />
			</Demo>
		</div>
	);
}

export function TriggerDemos() {
	const [mounts, setMounts] = useState(0);

	return (
		<DemoGrid>
			<Demo label="hoverable" hint="On by default">
				<Heart size={32} />
			</Demo>
			<Demo label="loopOnHover" hint="Repeats while hovered">
				<Bell size={32} loopOnHover />
			</Demo>
			<Demo label="animateOnClick" hint="Click to play">
				<Sparkles size={32} animateOnClick hoverable={false} />
			</Demo>
			<Demo label="autoAnimateOnLoad" hint="Plays when mounted">
				<button
					type="button"
					aria-label="Mount the icon again"
					onClick={() => setMounts((count) => count + 1)}
					className="rounded-sm flex items-center justify-center"
				>
					<Rocket key={mounts} size={32} autoAnimateOnLoad hoverable={false} />
				</button>
			</Demo>
		</DemoGrid>
	);
}

export function RefDemo() {
	const icon = useRef<AnimatedIconHandle>(null);

	return (
		<div className="border-hair rounded-md bg-surface flex items-center justify-center px-4 py-8">
			<button
				type="button"
				onMouseEnter={() => icon.current?.startAnimation()}
				onMouseLeave={() => icon.current?.stopAnimation()}
				onFocus={() => icon.current?.startAnimation()}
				onBlur={() => icon.current?.stopAnimation()}
				className="border-hair rounded-control bg-raised text-text hover:border-border-strong duration-fast inline-flex h-(--control-h) items-center gap-2 px-3 text-sm font-medium transition-colors"
			>
				<ArchiveX ref={icon} size={18} />
				Delete
			</button>
		</div>
	);
}

export function ColorDemo() {
	return (
		<DemoGrid>
			<Demo label="currentColor" hint="Follows the text color">
				<Activity size={32} />
			</Demo>
			<Demo label="text-brand" hint="A class on a parent">
				<span className="text-brand flex">
					<Activity size={32} />
				</span>
			</Demo>
			<Demo label="text-danger" hint="Any CSS color works">
				<span className="text-danger flex">
					<Heart size={32} />
				</span>
			</Demo>
			<Demo label="strokeWidth={1}" hint="Thinner lines">
				<Sparkles size={32} strokeWidth={1} />
			</Demo>
		</DemoGrid>
	);
}
