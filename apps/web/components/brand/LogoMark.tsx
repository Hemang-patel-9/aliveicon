'use client';

import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef } from 'react';
import { tailMark } from '@/lib/brand';

export interface LogoMarkHandle {
	play: () => void;
}

interface LogoMarkProps {
	size: number;
	className?: string;
	playOnMount?: boolean;
}

const EASE = 'cubic-bezier(0.16, 1, 0.3, 1)';
const TIMING: [number, number][] = [
	[0, 500],
	[250, 300],
	[500, 600],
];
const DRAW: Keyframe[] = [
	{ strokeDasharray: '1 1', strokeDashoffset: 1 },
	{ strokeDasharray: '1 1', strokeDashoffset: 0 },
];

export const LogoMark = forwardRef<LogoMarkHandle, LogoMarkProps>(
	({ size, className, playOnMount = false }, ref) => {
		const svg = useRef<SVGSVGElement>(null);

		const play = useCallback(() => {
			const root = svg.current;
			if (!root || typeof root.animate !== 'function') return;
			if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
			if (root.getAnimations({ subtree: true }).some((a) => a.playState === 'running')) return;
			root.querySelectorAll<SVGGeometryElement>('[pathLength]').forEach((el, i) => {
				const [delay, duration] = TIMING[i];
				el.animate(DRAW, { delay, duration, easing: EASE, fill: 'backwards' });
			});
		}, []);

		useImperativeHandle(ref, () => ({ play }), [play]);

		useEffect(() => {
			if (playOnMount) play();
		}, [play, playOnMount]);

		const { bowl } = tailMark;

		return (
			<svg
				ref={svg}
				aria-hidden="true"
				viewBox="0 0 24 24"
				width={size}
				height={size}
				fill="none"
				stroke="currentColor"
				strokeWidth={2}
				strokeLinecap="round"
				strokeLinejoin="round"
				className={className}
			>
				<circle cx={bowl.cx} cy={bowl.cy} r={bowl.r} pathLength={1} />
				<path d={tailMark.stem} pathLength={1} />
				<path d={tailMark.beat} pathLength={1} />
			</svg>
		);
	}
);

LogoMark.displayName = 'LogoMark';
