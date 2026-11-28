toolkit.modules.register("profileSearch", async function() {
	if (!location.pathname.startsWith("/u/")) return;
	// if (Application.settings.user?.u_name === Application.router.current_view.username) return;

	const panels = await toolkit.waitForElm(".profile-tabs .panels", 15e3);
	if (!panels) return;

	const createdTab = panels.querySelector("#created_tracks");
	if (!createdTab) return;

	if (createdTab.querySelector(".creator-tools")) {
		// Add additional features?
		return;
	}

	const trackTiles = createdTab.querySelectorAll(".track-list li:has(.track-list-tile):not([data-fr-track])");
	for (const [i, trackTile] of trackTiles.entries()) {
		trackTile.setAttribute("data-fr-track", '1');
		const id = trackTile.querySelector("a[href]")?.href.match(/(?<=\/t\/)[^\/\-]+(?=\b)/);
		id && trackTile.setAttribute("data-t-id", id[0]);
		const raw = trackTile.querySelector(".bottom")?.innerHTML;
		const votePercent = raw?.match(/(\d{1,3})(?=%)/);
		votePercent && trackTile.setAttribute("data-vote-percent", votePercent[0]);
		const votes = raw?.match(/(?<=\()(\d{1,3})(?=\s+votes\))/);
		votes && trackTile.setAttribute("data-votes", votes[0]);
		// Bandaid solution
		id && trackTile.setAttribute("data-published", id[0]);
		const name = trackTile.querySelector(".name");
		name && trackTile.setAttribute("data-title", name.textContent);
		const trackType = trackTile.querySelector(".trackType")?.textContent.toLowerCase();
		trackType && trackTile.setAttribute(`data-${trackType}`, '1');
		trackTile.querySelector(".featured") && trackTile.setAttribute("data-featured", '1');
		trackTile.setAttribute("data-trending-order", i);
	}

	const creatorFilterNone = createdTab.querySelector("#creator_filter_none");
	if (!creatorFilterNone)
		createdTab.prepend(toolkit.createElement("p.creator-filter-none#creator_filter_none", {
			hidden: true,
			textContent: "No tracks match this filter."
		}));

	const creatorTools = toolkit.createElement('div.creator-tools', {
		children: [
			toolkit.createElement("div.creator-filter", {
				children: [
					toolkit.createElement("label.creator-tools-label", {
						data: { for: "creator_filter_title" },
						textContent: "Filter"
					}),
					toolkit.createElement("input[type=\"search\"].creator-filter-title#creator_filter_title[placeholder=\"Track title\"][aria-label=\"Track title\"][autocomplete=\"off\"]", {
						// oninput: () => updateTracks(creatorTools)
					}),
					toolkit.createElement("label.creator-filter-type", {
						children: [
							toolkit.createElement("input[type=\"checkbox\"]#creator_filter_auto", {
								data: { filter: "auto" }
							}),
							" Auto"
						]
					}),
					toolkit.createElement("label.creator-filter-type", {
						children: [
							toolkit.createElement("input[type=\"checkbox\"]#creator_filter_holdup", {
								data: { filter: "holdup" }
							}),
							" Holdup"
						]
					}),
					toolkit.createElement("label.creator-filter-type", {
						children: [
							toolkit.createElement("input[type=\"checkbox\"]#creator_filter_featured", {
								data: { filter: "featured" }
							}),
							" Featured"
						]
					})
				]
			}),
			toolkit.createElement("div.creator-sort-wrap", {
				children: [
					toolkit.createElement("label.creator-tools-label", {
						data: { for: "creator_sort" },
						textContent: "Sort"
					}),
					toolkit.createElement("select.creator-sort#creator_sort", {
						children: [
							toolkit.createElement("option[value=\"trending\"]", {
								textContent: "Trending"
							}),
							toolkit.createElement("option[value=\"newest\"]", {
								textContent: "Newest"
							}),
							toolkit.createElement("option[value=\"rated\"]", {
								textContent: "Highest rated"
							}),
							toolkit.createElement("option[value=\"votes\"]", {
								textContent: "Most votes"
							}),
							toolkit.createElement("option[value=\"title\"]", {
								textContent: "Title A to Z"
							})
						]
					})
				]
			})
		]
	});
	createdTab.prepend(creatorTools);
});

// function updateTracks(opts) {
// 	// const search = new URLSearchParams(location.search);
// 	// search.set("title", "short");
// 	// history.replaceState(null, null, location.pathname + '?' + search);

// 	Application.router.current_view.set_creator_state_in_url({
// 		title: opts.title
// 	});
// 	Application.router.current_view.init_creator_sort()
// }