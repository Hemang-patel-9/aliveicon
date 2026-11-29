export const DOC_SECTIONS = [
	{ id: 'install', title: 'Installation' },
	{ id: 'nextjs', title: 'Next.js' },
	{ id: 'quick-start', title: 'Quick start' },
	{ id: 'props', title: 'Props' },
	{ id: 'triggers', title: 'Triggers' },
	{ id: 'ref', title: 'Ref API' },
	{ id: 'styling', title: 'Styling and color' },
	{ id: 'lucide', title: 'Coming from lucide-react' },
	{ id: 'accessibility', title: 'Accessibility' },
	{ id: 'aliases', title: 'Aliases and renames' },
	{ id: 'limitations', title: 'Known limitations' },
	{ id: 'credits', title: 'Credits and license' },
] as const;

export type DocSectionId = (typeof DOC_SECTIONS)[number]['id'];

export const docTitle = (id: DocSectionId) =>
	DOC_SECTIONS.find((section) => section.id === id)?.title ?? id;
