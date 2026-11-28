const XML_SPECIAL_CHAR_MAP = {
	'<': "&lt;",
	'>': "&gt;",
	'&': "&amp;",
	'"': "&quot;",
	'\'': "&apos;"
};
const escapeXML = str => str.replace(/[<>&"'"]/g, c => XML_SPECIAL_CHAR_MAP[c]);

chrome.omnibox.onInputChanged.addListener(async (text, suggest) => {
	let suggestions;
	if (text.startsWith('@')) {
		const query = text.slice(1);
		const r = await fetch("https://www.freeriderhd.com/search/u_mention_lookup/" + query)
			.then(r => r.json())
			.then(r => r.code && r.data);

		const lower = query.toLowerCase();
		suggestions = r.map(u => ({
			content: '@' + u.d_name,
			description: `${u.u_name.startsWith(lower) ? `<match>${u.d_name.slice(0, query.length)}</match>${u.d_name.slice(query.length)}` : u.d_name} - <url>frhd.co/u/${u.u_name}</url>`
		}));
	} /* else if (text.startsWith('/')) {
		// Commands or routes
		const query = text.slice(1);
		const r = [{
			name: 'Home',
			value: '/'
		}, {
			name: 'Draw',
			value: '/create'
		}, {
			name: 'Forums',
			value: '/community'
		}];

		const lower = query.toLowerCase();
		suggestions = r.map(r => ({
			content: '/' + r.name,
			description: `${r.name.toLowerCase().startsWith(lower) ? `<match>${r.name.slice(0, query.length)}</match>${r.name.slice(query.length)}` : r.name} - <url>frhd.co${r.value}</url>`
		}));
	} */ else {
		const r = await fetch(`https://www.freeriderhd.com/search/t/${encodeURIComponent(text)}?ajax`)
			.then(r => r.json())
			.then(r => r.tracks);
		if (isFinite(text)) {
			const match = await fetch(`https://www.freeriderhd.com/track_api/load_track?id=${text}&fields[]=title&fields[]=slug`)
				.then(r => r.json())
				.then(r => r.result && r.data.track);
			if (match) r.unshift(match);
		}

		const lower = text.toLowerCase();
		suggestions = r.map(t => ({
			content: t.slug,
			description: `${t.title.toLowerCase().startsWith(lower) ? `<match>${escapeXML(t.title.slice(0, text.length))}</match>${escapeXML(t.title.slice(text.length))}` : escapeXML(t.title)} - <url>frhd.co/t/${escapeXML(t.slug)}</url>`
		}));
	}

	const firstSuggestion = suggestions.shift();
	if (suggestions.length > 0) suggest(suggestions);

	if (!firstSuggestion) return;
	chrome.omnibox.setDefaultSuggestion({ description: firstSuggestion.description })
});

chrome.omnibox.onInputEntered.addListener((text, disposition) => {
	const url = `http://frhd.co/${text.startsWith('@') ? `u/${encodeURIComponent(text.slice(1))}` : `t/${text}`}`;

	switch(disposition) {
	case "currentTab":
		chrome.tabs.update({ url });
		break;
	case "newForegroundTab":
		chrome.tabs.create({ url });
		break;
	case "newBackgroundTab":
		chrome.tabs.create({ url, active: false })
	}
});