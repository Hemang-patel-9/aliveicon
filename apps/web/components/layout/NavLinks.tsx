'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowUpRightGlyph } from '@/components/ui/glyphs';
import type { NavLink } from '@/lib/config';
import { cn } from '@/lib/cn';

const trim = (path: string) => (path.length > 1 ? path.replace(/\/+$/, '') : path);

const linkClass =
	'text-muted hover:text-text rounded-sm duration-fast relative px-2 py-1 text-sm transition-colors';

export function NavLinks({ items }: { items: NavLink[] }) {
	const pathname = trim(usePathname() ?? '/');

	return (
		<>
			{items.map((item) => {
				if (item.external) {
					return (
						<a
							key={item.label}
							href={item.href}
							target="_blank"
							rel="noreferrer"
							className={cn(linkClass, 'hidden items-center gap-1 sm:inline-flex')}
						>
							{item.label}
							<ArrowUpRightGlyph width={12} height={12} />
						</a>
					);
				}
				const current = trim(item.href) === pathname;
				return (
					<Link
						key={item.label}
						href={item.href}
						prefetch={false}
						aria-current={current ? 'page' : undefined}
						className={cn(
							linkClass,
							'flex h-full items-center rounded-none',
							current &&
								'text-text after:bg-brand after:absolute after:inset-x-2 after:-bottom-px after:h-0.5 after:rounded-full'
						)}
					>
						{item.label}
					</Link>
				);
			})}
		</>
	);
}
