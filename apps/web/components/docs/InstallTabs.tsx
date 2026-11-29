'use client';

import { useState } from 'react';
import { cn } from '@/lib/cn';
import { CodeBlock } from './CodeBlock';

const MANAGERS = [
	{ id: 'npm', command: 'npm install aliveicon framer-motion' },
	{ id: 'yarn', command: 'yarn add aliveicon framer-motion' },
	{ id: 'pnpm', command: 'pnpm add aliveicon framer-motion' },
	{ id: 'bun', command: 'bun add aliveicon framer-motion' },
] as const;

export function InstallTabs() {
	const [current, setCurrent] = useState<(typeof MANAGERS)[number]['id']>('npm');
	const command = MANAGERS.find((m) => m.id === current)?.command ?? MANAGERS[0].command;

	return (
		<div className="flex flex-col gap-2">
			<div role="group" aria-label="Package manager" className="flex gap-1">
				{MANAGERS.map((manager) => (
					<button
						key={manager.id}
						type="button"
						aria-pressed={current === manager.id}
						onClick={() => setCurrent(manager.id)}
						className={cn(
							'rounded-sm duration-fast h-7 px-2.5 font-mono text-xs transition-colors',
							current === manager.id
								? 'bg-surface text-text border-hair'
								: 'text-muted hover:text-text border border-transparent'
						)}
					>
						{manager.id}
					</button>
				))}
			</div>
			<CodeBlock code={command} label="install command" />
		</div>
	);
}
