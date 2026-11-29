'use client';

import { useEffect, useState } from 'react';
import { cn } from '@/lib/cn';
import { DOC_SECTIONS } from '@/lib/docs';
import { siteConfig } from '@/site.config';

const LINE = siteConfig.theme.layout.headerHeight + 96;

export function DocsToc() {
	const [active, setActive] = useState<string>(DOC_SECTIONS[0].id);

	useEffect(() => {
		let frame = 0;
		const update = () => {
			frame = 0;
			const root = document.documentElement;
			const atBottom = window.innerHeight + window.scrollY >= root.scrollHeight - 2;
			let current: string = DOC_SECTIONS[0].id;
			for (const section of DOC_SECTIONS) {
				const el = document.getElementById(section.id);
				if (!el) continue;
				const top = el.getBoundingClientRect().top;
				if (top <= LINE || (atBottom && top < window.innerHeight)) current = section.id;
				else break;
			}
			setActive(current);
		};
		const onScroll = () => {
			if (!frame) frame = requestAnimationFrame(update);
		};
		update();
		window.addEventListener('scroll', onScroll, { passive: true });
		window.addEventListener('resize', onScroll);
		return () => {
			if (frame) cancelAnimationFrame(frame);
			window.removeEventListener('scroll', onScroll);
			window.removeEventListener('resize', onScroll);
		};
	}, []);

	return (
		<nav aria-label="On this page" className="sticky top-[calc(var(--header-h)+32px)]">
			<p className="text-subtle mb-3 font-mono text-xs tracking-wide uppercase">On this page</p>
			<ul className="border-l-hair flex flex-col">
				{DOC_SECTIONS.map((section) => (
					<li key={section.id}>
						<a
							href={`#${section.id}`}
							aria-current={active === section.id ? 'location' : undefined}
							className={cn(
								'duration-fast -ml-px block border-l-2 py-1 pl-3 text-sm transition-colors',
								active === section.id
									? 'border-brand text-text font-medium'
									: 'text-muted hover:text-text border-transparent'
							)}
						>
							{section.title}
						</a>
					</li>
				))}
			</ul>
		</nav>
	);
}
