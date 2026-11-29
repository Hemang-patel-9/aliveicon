import type { AnimatedIconHandle, AnimatedIconProps } from 'aliveicon';
import type { ForwardRefExoticComponent, RefAttributes } from 'react';
import { meta, type IconMeta } from './meta';
import { toWords } from './slug';

export type IconComponent = ForwardRefExoticComponent<
	AnimatedIconProps & RefAttributes<AnimatedIconHandle>
>;

export interface Icon extends IconMeta {
	flat: string;
	words: string[];
	target?: string;
	deprecated?: boolean;
}

const build = (
	name: string,
	slug: string,
	letter: string,
	isNew: boolean,
	brand: boolean,
	block: string,
	target?: string,
	deprecated?: boolean
): Icon => ({
	name,
	slug,
	letter,
	isNew,
	brand,
	block,
	flat: name.toLowerCase(),
	words: toWords(name),
	target,
	deprecated,
});

const byName = (a: Icon, b: Icon) =>
	a.flat === b.flat ? (a.name < b.name ? -1 : 1) : a.flat < b.flat ? -1 : 1;

export const icons: Icon[] = meta.icons.map((i) =>
	build(i.name, i.slug, i.letter, i.isNew, i.brand, i.block)
);

const brandNames = new Set(meta.icons.filter((i) => i.brand).map((i) => i.name));

const aliasIcons: Icon[] = meta.aliases.map((a) =>
	build(
		a.name,
		a.slug,
		a.name[0].toLowerCase(),
		false,
		brandNames.has(a.target),
		a.block,
		a.target,
		a.deprecated
	)
);

export const iconBySlug = new Map<string, Icon>(
	[...icons, ...aliasIcons].map((icon) => [icon.slug, icon])
);

export const aliasesOf = (name: string) =>
	aliasIcons.filter((alias) => alias.target === name).map((alias) => alias.name);

export const iconsWithAliases: Icon[] = [...icons, ...aliasIcons].sort(byName);
