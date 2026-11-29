'use client';

import Link from 'next/link';
import { useRef } from 'react';
import { LogoMark, type LogoMarkHandle } from '@/components/brand/LogoMark';

export function Wordmark({ name }: { name: string }) {
	const mark = useRef<LogoMarkHandle>(null);

	return (
		<Link
			href="/"
			aria-label={`${name} home`}
			onMouseEnter={() => mark.current?.play()}
			onFocus={() => mark.current?.play()}
			className="rounded-sm text-text flex items-center gap-2"
		>
			<LogoMark ref={mark} size={24} playOnMount className="text-brand shrink-0" />
			<span className="text-lg font-semibold tracking-tight max-[380px]:hidden">{name}</span>
		</Link>
	);
}
