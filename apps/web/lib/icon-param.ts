import { useSyncExternalStore } from 'react';

export const ICON_PARAM = 'icon';

const listeners = new Set<() => void>();

function read() {
	return new URLSearchParams(window.location.search).get(ICON_PARAM);
}

function subscribe(listener: () => void) {
	listeners.add(listener);
	window.addEventListener('popstate', listener);
	return () => {
		listeners.delete(listener);
		window.removeEventListener('popstate', listener);
	};
}

export function setIconParam(slug: string | null) {
	const url = new URL(window.location.href);
	if (slug) url.searchParams.set(ICON_PARAM, slug);
	else url.searchParams.delete(ICON_PARAM);
	window.history.replaceState(window.history.state, '', url);
	listeners.forEach((listener) => listener());
}

export function iconLink(slug: string) {
	return `${window.location.origin}${window.location.pathname}?${ICON_PARAM}=${encodeURIComponent(slug)}`;
}

export function useIconParam() {
	return useSyncExternalStore(subscribe, read, () => null);
}
