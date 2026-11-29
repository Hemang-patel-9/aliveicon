import { CoffeeGlyph } from '@/components/ui/glyphs';
import { siteConfig } from '@/site.config';
import { NavLinks } from './NavLinks';
import { ThemeToggle } from './ThemeToggle';
import { Wordmark } from './Wordmark';

export function Header() {
	const { site, theme } = siteConfig;

	return (
		<header className="border-b-hair bg-canvas sticky top-0 z-30 h-(--header-h)">
			<div className="mx-auto flex h-full max-w-(--content-max) items-center gap-3 px-4 sm:gap-6 sm:px-6">
				<Wordmark name={site.name} />
				<nav aria-label="Primary" className="flex h-full flex-1 items-center gap-1">
					<NavLinks items={site.nav} />
				</nav>
				<div className="flex items-center gap-2">
					{site.sponsor ? (
						<a
							href={site.sponsor.href}
							target="_blank"
							rel="noreferrer"
							aria-label={site.sponsor.label}
							title={site.sponsor.label}
							className="border-hair rounded-control text-muted hover:text-brand hover:border-border-strong duration-fast hidden size-8 items-center justify-center transition-colors sm:flex"
						>
							<CoffeeGlyph />
						</a>
					) : null}
					<ThemeToggle defaultChoice={theme.modes.default} allowSystem={theme.modes.allowSystem} />
				</div>
			</div>
		</header>
	);
}
