toolkit.modules.register("befriendFromProfile", async function() {
	const profileUser = Application.router.current_view.username;
	if (!location.pathname.startsWith("/u/") || !Application.settings.user || Application.settings.user.u_name === profileUser) return;

	const isFriend = Application.router.current_view.friends_view.el.querySelector(`.friend-list [data-id="${Application.settings.user?.u_id}"]`);
	if (isFriend) return;

	const container = document.querySelector("div.profile-username.flex-item + .flex-item");
	if (!container || container.querySelector(".add-friend-button")) return;

	const btn = toolkit.createElement("span.add-friend-button.core_icons.core_icons-btn_add_race.button-type-1", {
		style: { marginLeft: ".5rem" }
	});
	btn.addEventListener("click", async () => {
		btn.disabled = true;
		const r = await Application.Helpers.AjaxHelper.post("friends/send_friend_request", { u_name: profileUser });
		if (!r.result) {
			btn.disabled = false;
			alert(r.msg);
			return;
		}

		btn.remove()
	}, { passive: true });
	container.appendChild(btn)
});

toolkit.styleSheet
	.set(".profile-info .profile-badge", { verticalAlign: "top" })