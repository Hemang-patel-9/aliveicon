import type { Metadata } from 'next';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { CodeBlock, CopyAnnouncer } from '@/components/docs/CodeBlock';
import { ColorDemo, QuickStartDemo, RefDemo, TriggerDemos } from '@/components/docs/Demos';
import { DocsToc } from '@/components/docs/DocsToc';
import { InstallTabs } from '@/components/docs/InstallTabs';
import { docTitle, type DocSectionId } from '@/lib/docs';
import { monoFontVariable } from '@/lib/fonts';
import { siteConfig } from '@/site.config';

const { site } = siteConfig;

export const metadata: Metadata = {
	title: 'Docs',
	description:
		'Install aliveicon, choose when icons animate, control them from a parent with a ref, and style them like lucide-react icons.',
	alternates: { canonical: './' },
};

function Section({ id, children }: { id: DocSectionId; children: ReactNode }) {
	return (
		<section id={id} aria-labelledby={`${id}-title`} className="doc-section">
			<h2 id={`${id}-title`}>{docTitle(id)}</h2>
			{children}
		</section>
	);
}

function Table({ head, rows }: { head: string[]; rows: ReactNode[][] }) {
	return (
		<div className="border-hair rounded-md overflow-x-auto">
			<table>
				<thead>
					<tr>
						{head.map((cell) => (
							<th key={cell} scope="col">
								{cell}
							</th>
						))}
					</tr>
				</thead>
				<tbody>
					{rows.map((row, i) => (
						<tr key={i}>
							{row.map((cell, j) => (
								<td key={j} data-label={head[j]}>
									{cell}
								</td>
							))}
						</tr>
					))}
				</tbody>
			</table>
		</div>
	);
}

const PROPS: [string, string, string, ReactNode][] = [
	[
		'size',
		'number | string',
		'28',
		<>
			Width and height. A number is pixels; a string can be any CSS length, such as{' '}
			<code>&quot;1.5em&quot;</code>.
		</>,
	],
	['color', 'string', '–', 'Icon color. Without it the icon uses the surrounding text color.'],
	['strokeWidth', 'number | string', '2', 'Stroke width of the lines.'],
	[
		'hoverable',
		'boolean',
		'true',
		'Play when the pointer enters the icon. Ignored while a ref is attached.',
	],
	[
		'loopOnHover',
		'boolean',
		'false',
		'Keep replaying while hovered; stops when the pointer leaves.',
	],
	[
		'animateOnClick',
		'boolean',
		'false',
		<>
			Play when the icon is clicked. Hover still plays too; add <code>hoverable={'{false}'}</code>{' '}
			for click only.
		</>,
	],
	['autoAnimateOnLoad', 'boolean', 'false', 'Play once when the component mounts.'],
	[
		'className',
		'string',
		'–',
		'Classes for the wrapper, merged with tailwind-merge so conflicting Tailwind classes resolve cleanly.',
	],
	['style', 'CSSProperties', '–', 'Inline styles for the wrapper.'],
	['...props', 'HTMLAttributes<HTMLDivElement>', '–', 'Any other div attribute.'],
];

const RENAMED: [string, string][] = [
	['AccessibilityActivity', 'Accessibility'],
	['AudioWaveForm', 'AudioWaveform'],
	['BadgeIndianRuppee', 'BadgeIndianRupee'],
	['BookMark, BookMarkCheck, BookMarkMinus', 'Bookmark, BookmarkCheck, BookmarkMinus'],
	['CCTV', 'Cctv'],
	['QRCode', 'QrCode'],
	['USB', 'Usb'],
	['WebhooksOff', 'WebhookOff'],
];

const QUICK_START = `import { Activity, BellRing, Rocket } from 'aliveicon';

export default function App() {
  return (
    <div style={{ display: 'flex', gap: 16 }}>
      <Activity size={32} />
      <BellRing size={32} loopOnHover />
      <Rocket size={32} animateOnClick hoverable={false} />
    </div>
  );
}`;

const NEXT_CONFIG = `// next.config.js
module.exports = {
  experimental: {
    optimizePackageImports: ['aliveicon'],
  },
};`;

const TRIGGERS = `<Heart />                                   {/* hover, the default */}
<Bell loopOnHover />                        {/* repeats while hovered */}
<Sparkles animateOnClick hoverable={false} /> {/* click only */}
<Rocket autoAnimateOnLoad />                {/* once, on mount */}`;

const REF_EXAMPLE = `import { useRef } from 'react';
import { ArchiveX, type AnimatedIconHandle } from 'aliveicon';

export function DeleteButton() {
  const icon = useRef<AnimatedIconHandle>(null);

  return (
    <button
      onMouseEnter={() => icon.current?.startAnimation()}
      onMouseLeave={() => icon.current?.stopAnimation()}
    >
      <ArchiveX ref={icon} size={18} /> Delete
    </button>
  );
}`;

const STYLING = `<Activity color="crimson" />

<Activity style={{ color: 'crimson' }} />

<div style={{ color: 'tomato' }}>
  <Activity />
</div>

<Activity className="text-emerald-500" />`;

const LABELLED = `<Bell role="img" aria-label="Notifications" />`;

export default function DocsPage() {
	return (
		<div
			className={`${monoFontVariable} mx-auto grid max-w-(--content-max) gap-12 px-4 py-12 sm:px-6 lg:grid-cols-[200px_minmax(0,1fr)] lg:gap-16`}
		>
			<aside className="hidden lg:block">
				<DocsToc />
			</aside>
			<article className="doc flex max-w-3xl min-w-0 flex-col gap-16">
				<header className="flex flex-col gap-3">
					<p className="text-brand font-mono text-xs tracking-wide uppercase">Documentation</p>
					<h1 className="text-text text-3xl font-semibold text-balance sm:text-4xl">
						Using {site.name}
					</h1>
					<p className="doc-lead">
						Every icon is a React component with the same small API. Install the package, pick when
						each icon animates, and style it like any other inline SVG.
					</p>
				</header>

				<Section id="install">
					<InstallTabs />
					<p>
						<code>react</code> 18 or newer and <code>framer-motion</code> 10 or newer are peer
						dependencies. {site.name} itself depends on <code>clsx</code> and{' '}
						<code>tailwind-merge</code>; Tailwind is not required.
					</p>
				</Section>

				<Section id="nextjs">
					<p>
						Every module starts with <code>&apos;use client&apos;</code>, so icons can be imported
						straight into Server Components. Importing from <code>&apos;aliveicon&apos;</code> is
						tree-shaken in production builds. To keep development builds fast as well, let Next.js
						rewrite the barrel import:
					</p>
					<CodeBlock code={NEXT_CONFIG} label="Next.js config" />
				</Section>

				<Section id="quick-start">
					<CodeBlock code={QUICK_START} label="quick start example" />
					<QuickStartDemo />
				</Section>

				<Section id="props">
					<p>
						Every icon has the same props, and all of them are optional. Anything else, such as{' '}
						<code>onClick</code>, <code>aria-label</code> or <code>id</code>, goes to the wrapping{' '}
						<code>&lt;div&gt;</code>.
					</p>
					<Table
						head={['Prop', 'Type', 'Default', 'Description']}
						rows={PROPS.map(([name, type, value, text]) => [
							<code key="n">{name}</code>,
							<code key="t">{type}</code>,
							<code key="d">{value}</code>,
							text,
						])}
					/>
				</Section>

				<Section id="triggers">
					<p>
						An icon plays on hover unless you say otherwise. Combine the trigger props to choose
						when it moves. Try each one below.
					</p>
					<TriggerDemos />
					<CodeBlock code={TRIGGERS} label="trigger examples" />
				</Section>

				<Section id="ref">
					<p>
						Pass a <code>ref</code> to start and stop the animation yourself, for example when the
						whole button is hovered rather than just the icon.
					</p>
					<RefDemo />
					<CodeBlock code={REF_EXAMPLE} label="ref example" />
					<Table
						head={['Method', 'What it does']}
						rows={[
							[
								<code key="s">startAnimation()</code>,
								'Plays the animation once, then returns to rest.',
							],
							[
								<code key="t">stopAnimation()</code>,
								'Stops any running animation and returns to rest.',
							],
						]}
					/>
					<p>
						While a <code>ref</code> is attached the icon ignores its own hover, so the parent is in
						charge. <code>animateOnClick</code> and <code>autoAnimateOnLoad</code> still work.
					</p>
				</Section>

				<Section id="styling">
					<p>
						Icons draw with <code>stroke=&quot;currentColor&quot;</code>, so they take the text
						color of their container. Set a color directly, through a parent, or with a class.
					</p>
					<ColorDemo />
					<CodeBlock code={STYLING} label="styling examples" />
					<p>
						The wrapper is <code>inline-block</code>. A Tailwind display class in{' '}
						<code>className</code> (<code>hidden</code>, <code>flex</code>, <code>md:hidden</code>,
						…) takes over; for anything else, set <code>style={'{{ display: … }}'}</code>.
					</p>
				</Section>

				<Section id="lucide">
					<p>
						Icon names are the same as in <code>lucide-react</code>, including its older names, and{' '}
						<code>size</code>, <code>color</code> and <code>strokeWidth</code> work the same way.
						Two things differ:
					</p>
					<ul>
						<li>
							Each icon is wrapped in a <code>&lt;div&gt;</code>. <code>className</code>,{' '}
							<code>style</code> and other attributes go to that wrapper, not to the{' '}
							<code>&lt;svg&gt;</code>.
						</li>
						<li>
							<code>absoluteStrokeWidth</code> is not supported.
						</li>
					</ul>
				</Section>

				<Section id="accessibility">
					<p>
						The SVG inside each icon has <code>aria-hidden=&quot;true&quot;</code>, so screen
						readers skip decorative icons. When an icon carries meaning on its own, label the
						wrapper:
					</p>
					<CodeBlock code={LABELLED} label="labelled icon example" />
					<p>
						Icons respect <code>prefers-reduced-motion</code>: when it is on, they stay still, and
						the change applies straight away. On touch screens a tap plays the animation once.
					</p>
				</Section>

				<Section id="aliases">
					<p>
						Every old name that <code>lucide-react</code> exports keeps working, such as{' '}
						<code>Home</code>, <code>Edit</code> and <code>Loader2</code>, so imports copied from{' '}
						<code>lucide-react</code> keep their names. Turn on{' '}
						<strong>Show aliases and old names</strong> under Customize in the{' '}
						<Link href="/#icons">icon gallery</Link> to see them, or read{' '}
						<a href={`${site.repoUrl}/blob/main/src/aliases.ts`} target="_blank" rel="noreferrer">
							src/aliases.ts
						</a>
						.
					</p>
					<p>
						These names were misspelled in earlier versions. They still work but are deprecated and
						will be removed in the next major version:
					</p>
					<Table
						head={['Old name', 'Use instead']}
						rows={RENAMED.map(([from, to]) => [
							<code key="f">{from}</code>,
							<code key="t">{to}</code>,
						])}
					/>
				</Section>

				<Section id="limitations">
					<p>These would be breaking changes, so they are planned for 2.0.0:</p>
					<ul>
						<li>
							The wrapper is a <code>&lt;div&gt;</code>, so an icon inside a <code>&lt;p&gt;</code>{' '}
							is invalid HTML and React warns about it. Keep icons out of paragraphs.
						</li>
						<li>
							A <code>ref</code> gives you <code>startAnimation</code> and{' '}
							<code>stopAnimation</code>, not the DOM element, and attaching one turns off the
							icon&apos;s own hover.
						</li>
					</ul>
				</Section>

				<Section id="credits">
					<p>
						Icon shapes are based on{' '}
						<a href={site.lucideUrl} target="_blank" rel="noreferrer">
							Lucide
						</a>{' '}
						(ISC License). Brand icons come from the sources listed in{' '}
						<a
							href={`${site.repoUrl}/blob/main/THIRD_PARTY_NOTICES.md`}
							target="_blank"
							rel="noreferrer"
						>
							THIRD_PARTY_NOTICES.md
						</a>
						. The animations, components and packaging are released under the{' '}
						<a href={`${site.repoUrl}/blob/main/LICENSE`} target="_blank" rel="noreferrer">
							MIT License
						</a>
						.
					</p>
				</Section>
			</article>
			<CopyAnnouncer />
		</div>
	);
}
