import Link from 'next/link';
import { ArrowUpRightGlyph } from '@/components/ui/glyphs';
import { meta } from '@/lib/meta';
import { siteConfig } from '@/site.config';
import { HeroIcons } from './HeroIcons';
import { InstallCommand } from './InstallCommand';

const { hero, site } = siteConfig;
const count = new Intl.NumberFormat('en-US').format(meta.count);

export function Hero() {
	return (
		<section aria-labelledby="hero-title" className="border-b-hair">
			<div className="mx-auto grid max-w-(--content-max) gap-10 px-4 py-12 sm:px-6 md:grid-cols-[minmax(0,1fr)_auto] md:items-center md:py-14">
				<div className="flex max-w-2xl min-w-0 flex-col gap-5">
					<h1 id="hero-title" className="text-text text-3xl font-semibold text-balance sm:text-4xl">
						{hero.headline.replace('{count}', count)}
					</h1>
					<p className="text-muted max-w-xl text-lg text-pretty">{hero.lead}</p>
					<div className="flex flex-wrap items-center gap-3 pt-1">
						<InstallCommand command={hero.install} />
						<a
							href="#icons"
							className="bg-brand text-on-brand hover:bg-brand-hover rounded-control duration-fast inline-flex h-(--control-h) items-center px-4 text-sm font-medium transition-colors"
						>
							Browse icons
						</a>
						<Link
							href="/docs"
							prefetch={false}
							className="border-hair rounded-control bg-surface text-text hover:border-border-strong duration-fast inline-flex h-(--control-h) items-center px-4 text-sm font-medium transition-colors"
						>
							Read the docs
						</Link>
						<a
							href={site.repoUrl}
							target="_blank"
							rel="noreferrer"
							className="text-muted hover:text-text rounded-sm duration-fast inline-flex items-center gap-1 px-1 text-sm transition-colors"
						>
							GitHub
							<ArrowUpRightGlyph width={12} height={12} />
						</a>
					</div>
				</div>
				<HeroIcons />
			</div>
		</section>
	);
}
