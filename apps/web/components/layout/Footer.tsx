import Link from 'next/link';
import { LogoMark } from '@/components/brand/LogoMark';
import { siteConfig } from '@/site.config';
import { ModeBadge } from './ModeBadge';

export function Footer() {
	const { site, features } = siteConfig;

	return (
		<footer className="border-t-hair bg-surface mt-24">
			<div className="mx-auto grid max-w-(--content-max) gap-12 px-4 py-14 sm:px-6 md:grid-cols-[minmax(0,1fr)_auto]">
				<div className="flex max-w-sm flex-col gap-4">
					<Link
						href="/"
						className="text-text rounded-sm flex items-center gap-2 self-start font-semibold tracking-tight"
					>
						<LogoMark size={22} className="text-brand shrink-0" />
						{site.name}
					</Link>
					<p className="text-muted text-sm">{site.tagline}</p>
					<div className="flex flex-col gap-1">
						<p className="text-subtle text-xs">{site.footer.credit}</p>
						<p className="text-subtle text-xs">{site.footer.license}</p>
					</div>
					{features.modeBadge ? (
						<div>
							<ModeBadge />
						</div>
					) : null}
				</div>
				<div className="grid grid-cols-2 gap-x-12 gap-y-10 sm:grid-cols-3">
					{site.footer.columns.map((column) => (
						<nav key={column.title} aria-label={column.title} className="flex flex-col gap-3">
							<p className="text-subtle font-mono text-xs tracking-wide uppercase">
								{column.title}
							</p>
							{column.links.map((link) => (
								<a
									key={link.label}
									href={link.href}
									target={link.external ? '_blank' : undefined}
									rel={link.external ? 'noreferrer' : undefined}
									className="text-muted hover:text-text rounded-sm duration-fast self-start text-sm transition-colors"
								>
									{link.label}
								</a>
							))}
						</nav>
					))}
				</div>
			</div>
		</footer>
	);
}
