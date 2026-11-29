import type { Settings } from './settings/schema';

const LIBRARY_DEFAULT_SIZE = 28;

export function importSnippet(name: string) {
	return `import { ${name} } from 'aliveicon';`;
}

export function jsxSnippet(name: string, settings: Settings) {
	const props: string[] = [];
	if (settings.iconSize !== LIBRARY_DEFAULT_SIZE) props.push(`size={${settings.iconSize}}`);
	if (settings.iconColor !== 'theme') props.push(`style={{ color: '${settings.iconColor}' }}`);
	if (!settings.hoverable) props.push('hoverable={false}');
	if (settings.loopOnHover) props.push('loopOnHover');
	if (settings.animateOnClick) props.push('animateOnClick');
	if (settings.autoAnimateOnLoad) props.push('autoAnimateOnLoad');
	return `<${name}${props.length ? ` ${props.join(' ')}` : ''} />`;
}

export function refSnippet(name: string) {
	return [
		`import { useRef } from 'react';`,
		`import { ${name}, type AnimatedIconHandle } from 'aliveicon';`,
		'',
		'export function Example() {',
		'\tconst icon = useRef<AnimatedIconHandle>(null);',
		'',
		'\treturn (',
		'\t\t<button',
		'\t\t\tonMouseEnter={() => icon.current?.startAnimation()}',
		'\t\t\tonMouseLeave={() => icon.current?.stopAnimation()}',
		'\t\t>',
		`\t\t\t<${name} ref={icon} size={24} />`,
		'\t\t</button>',
		'\t);',
		'}',
	].join('\n');
}

export function copySnippet(name: string, settings: Settings) {
	switch (settings.copyFormat) {
		case 'name':
			return name;
		case 'jsx':
			return jsxSnippet(name, settings);
		default:
			return importSnippet(name);
	}
}
