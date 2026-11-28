import { documentUrlPatterns } from "./index.js";

export function createContextMenuOptions() {
	return chrome.storage.local.get(async ({ settings }) => {
		const options = {
			accountManager: { checked: settings.accountManager, title: 'Account manager', type: 'checkbox' },
			achievementMonitor: { checked: settings.achievementMonitor, title: 'Achievement monitor', type: 'checkbox' },
			featuredGhostsDisplay: { checked: settings.featuredGhostsDisplay, title: 'Highlight featured races', type: 'checkbox' },
			playlists: { checked: settings.playlists, title: 'Track playlists', type: 'checkbox' },
			profileSearch: { checked: settings.profileSearch, title: 'Profile search', type: 'checkbox' }
		};
		for (const option in options) {
			await chrome.contextMenus.create(Object.assign({
				contexts: ['page'],
				documentUrlPatterns,
				id: option,
				type: 'normal'
			}, options[option]))
		}
	})
}

chrome.contextMenus.onClicked.addListener(function(event) {
	chrome.storage.local.get(({ settings }) => {
		switch(event.menuItemId) {
		default:
			settings[event.menuItemId] = event.checked;
			chrome.storage.local.set({ settings })
		}
	})
});