'use client';

import {
	Bell,
	Camera,
	Heart,
	Mail,
	Rocket,
	Sparkles,
	Star,
	Zap,
	type AnimatedIconHandle,
} from 'aliveicon';
import { useEffect, useRef } from 'react';

const ICONS = [Heart, Bell, Sparkles, Rocket, Camera, Mail, Zap, Star];
const START_MS = 500;
const STEP_MS = 140;

export function HeroIcons() {
	const handles = useRef<(AnimatedIconHandle | null)[]>([]);

	useEffect(() => {
		const timers = ICONS.map((_, i) =>
			setTimeout(() => handles.current[i]?.startAnimation(), START_MS + i * STEP_MS)
		);
		return () => timers.forEach(clearTimeout);
	}, []);

	return (
		<div aria-hidden="true" className="grid shrink-0 grid-cols-4 gap-2 self-center">
			{ICONS.map((Icon, i) => (
				<div
					key={Icon.displayName}
					onMouseEnter={() => handles.current[i]?.startAnimation()}
					className="border-hair rounded-tile bg-surface text-icon hover:text-brand hover:border-border-strong duration-fast grid size-16 place-items-center transition-colors sm:size-18"
				>
					<Icon
						ref={(handle) => {
							handles.current[i] = handle;
						}}
						size={28}
					/>
				</div>
			))}
		</div>
	);
}
