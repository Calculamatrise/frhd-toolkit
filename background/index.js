import DEFAULTS from "../constants/defaults.js";
import { createContextMenuOptions } from "./contextMenu.js";
import "./externalMessages.js";
import "./omnibox.js";

const excludeMatches = [
	"*://*/*?ajax*",
	"*://*/*&ajax*",
	"*://*.com/track_api/*"
];
export const documentUrlPatterns = ["*://www.freeriderhd.com/*"];
const moduleScript = {
	excludeMatches,
	id: "features",
	js: [
		// "features/bestRaceDate.js",
		// "features/contextMenu.js",
		"features/deleteRaces.js",
		"features/deleteTracks.js",
		"features/downloadRaces.js",
		"features/downloadTracks.js",
		"features/extendedSettings.js",
		"features/raceMetadata.js",
		"features/reportRelay.js",
		"features/userAnalytics.js"
	],
	matches: documentUrlPatterns,
	runAt: "document_end",
	world: "MAIN"
};
const contentScripts = [{
	excludeMatches,
	id: "preload",
	js: [
		"preload/moduleLoader.js",
		"preload/ThirdPartyStyleManager.js",
		"core/core.js",
		"shared/ContextMenu.js",
		"shared/Zip.js"
	],
	matches: documentUrlPatterns,
	runAt: "document_start",
	world: "MAIN"
}, {
	excludeMatches,
	id: "connection-broker",
	js: ["preload/broker.js"],
	matches: documentUrlPatterns,
	runAt: "document_start"
}, moduleScript];

chrome.runtime.onInstalled.addListener(function() {
	chrome.storage.local.get(async ({ badges, settings }) => {
		if (badges != null) await chrome.storage.local.remove('badges');

		if (settings instanceof Object) {
			const keys = Object.keys(DEFAULTS);
			const foreignKeys = Object.keys(settings);
			const deprecatedKeys = foreignKeys.filter(key => !keys.includes(key));
			for (const key of deprecatedKeys) {
				delete settings[key];
			}
		}

		settings = Object.assign({}, DEFAULTS, settings);

		await updateModuleScript(settings);
		await chrome.scripting.registerContentScripts(contentScripts);

		chrome.storage.local.set({ settings });

		await createContextMenuOptions()
	})
});

chrome.runtime.onStartup.addListener(function() {
	self.dispatchEvent(new ExtendableEvent('activate'))
});

chrome.runtime.onUpdateAvailable.addListener(async function() {
	await chrome.storage.session.set({ updateAvailable: true });
	await chrome.action.setBadgeBackgroundColor({ color: '#b87c14' });
	chrome.action.setBadgeText({ text: '1' })
});

chrome.storage.local.onChanged.addListener(async function({ settings }) {
	settings && await updateModuleScript(settings.newValue);
	await chrome.scripting.updateContentScripts([moduleScript]);
	updateState()
});

self.addEventListener("activate", () =>
	chrome.storage.local.get(({ settings }) =>
		settings != null && updateState()
	)
);

function updateState() {
	return chrome.storage.local.get(({ settings }) => {
		const enabled = settings && -1 !== Object.entries(settings)
			.filter(([key]) => !['developerMode'].includes(key))
			.findIndex(([, value]) => value === true);
		return updateIcon(enabled)
	})
}

function updateIcon(enabled = true) {
	const path = size => `/icons/${enabled ? '' : 'disabled/'}icon-${size}.png`;
	return chrome.action.setIcon({
		path: {
			16: path(16),
			48: path(48),
			128: path(128)
		}
	})
}

async function updateModuleScript(settings) {
	const scripts = moduleScript.js;
	const oldScripts = JSON.stringify(scripts);
	for (const module in settings) {
		switch (module) {
		case "developerMode":
		case "flagSensitivity":
		case "lastSeenProfile":
			continue;
		}

		const enabled = settings[module];
		const path = `features/${module}.js`;
		if (enabled) {
			scripts.push(path);
		} else if (scripts.includes(path)) {
			scripts.splice(scripts.indexOf(path), 1);
		}
	}

	if (oldScripts === JSON.stringify(scripts)) return;

	// return chrome.scripting.updateContentScripts([moduleScript])
	// await chrome.scripting.unregisterContentScripts();
	// return chrome.scripting.registerContentScripts(contentScripts)
}

// const webhook = {
// 	id: '1254881864557264957',
// 	secret: 'XQ-9eJh-fxHfn3jgbozovFcHQVhk601Z1-Hks4UWKFKtx2CrNnk7KhlxH1Je-5T-_xVT'
// };
// chrome.webRequest.onCompleted.addListener(async function({ initiator, url }) {
// 	const { pathname } = new URL(url);
// 	if (pathname.startsWith('/track_api/flag')) {
// 		const reporter = await fetch(`${initiator}/account/settings?ajax`)
// 			.then(r => r.json())
// 			.then(r => r.user);
// 		const [trackId] = pathname.match(/(?<=flag\/)\d+/);
// 		const shortUrl = 'http://frhd.co/';
// 		fetch('https://discord.com/api/webhooks/' + webhook.id + '/' + webhook.secret, {
// 			body: JSON.stringify({
// 				content: '[Track](<' + shortUrl + 't/' + trackId + '>) was reported by [' + reporter.d_name + '](<' + shortUrl + 'u/' + reporter.u_name + '>).'
// 			}),
// 			headers: { 'Content-Type': 'application/json' },
// 			method: 'POST'
// 		}).then(r => r.text())
// 	}
// }, {
// 	urls: [
// 		"*://www.freeriderhd.com/track_api/flag/*"
// 	]
// });