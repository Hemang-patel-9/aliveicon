'use client';

import { CheckGlyph, CopyGlyph } from '@/components/ui/glyphs';
import { copyText, useIsCopied } from '@/lib/copy-store';

export function InstallCommand({ command }: { command: string }) {
	const copied = useIsCopied('install-command');

	return (
		<button
			type="button"
			aria-label={`Copy install command: ${command}`}
			onClick={() => void copyText('install-command', command, 'install command')}
			className="border-hair rounded-control bg-surface text-text hover:border-border-strong duration-fast inline-flex h-(--control-h) max-w-full items-center gap-3 px-3 font-mono text-sm transition-colors"
		>
			<span aria-hidden="true" className="text-brand">
				$
			</span>
			<span className="truncate">{command}</span>
			<span aria-hidden="true" className={copied ? 'text-brand' : 'text-subtle'}>
				{copied ? <CheckGlyph width={14} height={14} /> : <CopyGlyph width={14} height={14} />}
			</span>
		</button>
	);
}
