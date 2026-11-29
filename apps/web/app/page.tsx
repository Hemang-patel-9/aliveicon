import { Gallery } from '@/components/gallery/Gallery';
import { Hero } from '@/components/home/Hero';

export default function HomePage() {
	return (
		<>
			<Hero />
			<div id="icons" className="mx-auto w-full max-w-(--content-max) scroll-mt-(--header-h)">
				<Gallery />
			</div>
		</>
	);
}
