export interface MarkCircle {
	cx: number;
	cy: number;
	r: number;
}

export interface MarkRect {
	x: number;
	y: number;
	width: number;
	height: number;
	rx: number;
}

export interface BrandMark {
	frame?: MarkRect;
	bowl: MarkCircle;
	stem: string;
	beat: string;
}

export const tailMark: BrandMark = {
	bowl: { cx: 8, cy: 12, r: 5 },
	stem: 'M13 7v10',
	beat: 'M13 12h1.5l1.5-4 2 8 1.5-4H21',
};

export const tileMark: BrandMark = {
	frame: { x: 2, y: 2, width: 20, height: 20, rx: 6 },
	bowl: { cx: 9.5, cy: 12, r: 3.5 },
	stem: 'M13 8.5v7',
	beat: 'M13 12h1.5l1-2 1.5 4 1-2',
};

export function markElements(mark: BrandMark) {
	const { frame, bowl } = mark;
	return [
		frame
			? `<rect x="${frame.x}" y="${frame.y}" width="${frame.width}" height="${frame.height}" rx="${frame.rx}"/>`
			: '',
		`<circle cx="${bowl.cx}" cy="${bowl.cy}" r="${bowl.r}"/>`,
		`<path d="${mark.stem}"/>`,
		`<path d="${mark.beat}"/>`,
	].join('');
}
