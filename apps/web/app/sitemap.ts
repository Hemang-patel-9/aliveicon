import type { MetadataRoute } from 'next';
import { absoluteUrl, siteRoot } from '@/lib/site-url';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
	const lastModified = new Date();
	return [
		{ url: siteRoot, lastModified },
		{ url: absoluteUrl('docs/'), lastModified },
	];
}
