'use client';

import { useId } from 'react';
import { CheckGlyph, CopyGlyph } from '@/components/ui/glyphs';
import { cn } from '@/lib/cn';
import { copyText, useCopyMessage, useIsCopied } from '@/lib/copy-store';

interface CodeBlockProps {
	code: string;
	label?: string;
	className?: string;
}

export function CodeBlock({ code, label = 'code', className }: CodeBlockProps) {
	const id = useId();
	const copied = useIsCopied(id);

	return (
		<div className={cn('border-hair rounded-md bg-code-bg relative min-w-0', className)}>
			<pre className="text-code-text overflow-x-auto py-3.5 pr-12 pl-4 font-mono text-[13px] leading-6 tab-2">
				<code>{code}</code>
			</pre>
			<button
				type="button"
				aria-label={`Copy ${label}`}
				onClick={() => void copyText(id, code, label)}
				className={cn(
					'border-hair rounded-sm bg-raised duration-fast absolute top-2.5 right-2.5 flex size-7 items-center justify-center transition-colors',
					copied ? 'text-brand' : 'text-muted hover:text-text'
				)}
			>
				{copied ? <CheckGlyph width={14} height={14} /> : <CopyGlyph width={14} height={14} />}
			</button>
		</div>
	);
}

export function CopyAnnouncer() {
	const message = useCopyMessage();
	return (
		<div aria-live="polite" className="sr-only">
			{message}
		</div>
	);
}
