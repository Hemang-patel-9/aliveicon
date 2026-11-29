import { useSyncExternalStore } from 'react';
import { PANEL_KEY } from './theme';

const listeners = new Set<() => void>();

export function isPanelOpen() {
	return document.documentElement.getAttribute('data-settings') === 'open';
}

export function setPanelOpen(open: boolean) {
	const root = document.documentElement;
	if (open) root.setAttribute('data-settings', 'open');
	else root.removeAttribute('data-settings');
	try {
		localStorage.setItem(PANEL_KEY, open ? 'open' : 'closed');
	} catch {}
	listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
	listeners.add(listener);
	return () => {
		listeners.delete(listener);
	};
}

export function usePanelOpen() {
	return useSyncExternalStore(subscribe, isPanelOpen, () => false);
}
