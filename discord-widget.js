(() => {
    const SERVER_ID = "1582966764524937284";

    // Paste your permanent Discord invite here.
    const INVITE_URL = "https://discord.gg/YOUR-INVITE";

    const showcase = document.getElementById("showcase");
    const heading = document.getElementById("discord-heading");
    const status = document.getElementById("discord-status");
    const join = document.getElementById("discord-join");
    const channels = document.getElementById("discord-channels");
    const members = document.getElementById("discord-members");

    if (!showcase || !heading || !status || !join || !channels || !members) {
        return;
    }

    let loaded = false;

    // Your permanent invite takes priority over Discord's generated invite.
    if (INVITE_URL && !INVITE_URL.includes("YOUR-INVITE")) {
        join.href = INVITE_URL;
        join.hidden = false;
    }

    function renderChannels(items) {
        channels.replaceChildren();

        if (!Array.isArray(items) || items.length === 0) {
            const item = document.createElement("li");
            item.textContent = "No public voice channels available.";
            channels.appendChild(item);
            return;
        }

        items
            .slice()
            .sort((a, b) => a.position - b.position)
            .forEach(channel => {
                const item = document.createElement("li");
                item.textContent = `◈ ${channel.name}`;
                channels.appendChild(item);
            });
    }

    function renderMembers(items) {
        members.replaceChildren();

        if (!Array.isArray(items) || items.length === 0) {
            const item = document.createElement("li");
            item.textContent = "No online members to display.";
            members.appendChild(item);
            return;
        }

        items.slice(0, 100).forEach(member => {
            const item = document.createElement("li");
            item.className = "discord-member";

            if (member.avatar_url) {
                try {
                    const url = new URL(member.avatar_url);

                    if (
                        url.protocol === "https:" &&
                        ["cdn.discordapp.com", "media.discordapp.net"].includes(url.hostname)
                    ) {
                        const avatar = document.createElement("img");
                        avatar.src = url.href;
                        avatar.alt = "";
                        avatar.loading = "lazy";
                        avatar.className = "discord-avatar";
                        item.appendChild(avatar);
                    }
                } catch {
                    // Ignore invalid avatar URLs.
                }
            }

            const indicator = document.createElement("span");
            const validStatuses = ["online", "idle", "dnd"];
            const memberStatus = validStatuses.includes(member.status)
                ? member.status
                : "offline";

            indicator.className = `discord-indicator ${memberStatus}`;
            indicator.title = memberStatus;

            const name = document.createElement("span");
            name.textContent = member.username || "Discord member";

            item.append(indicator, name);
            members.appendChild(item);
        });
    }

    async function loadWidget() {
        if (loaded || showcase.hidden) return;
        loaded = true;

        try {
            const response = await fetch(
                `https://discord.com/api/guilds/${SERVER_ID}/widget.json`
            );

            if (!response.ok) {
                throw new Error("Discord widget unavailable");
            }

            const data = await response.json();

            heading.textContent = data.name || "Discord Community";

            status.textContent = Number.isFinite(data.presence_count)
                ? `${data.presence_count.toLocaleString()} members online`
                : "Discord Community";

            // Use Discord's invite only when no permanent invite was supplied.
            if (join.hidden && data.instant_invite) {
                const url = new URL(data.instant_invite);

                if (
                    url.protocol === "https:" &&
                    ["discord.gg", "discord.com"].includes(url.hostname)
                ) {
                    join.href = url.href;
                    join.hidden = false;
                }
            }

            renderChannels(data.channels);
            renderMembers(data.members);
        } catch (error) {
            console.error("Discord widget:", error);

            status.textContent = "Live Discord information is currently unavailable.";
            channels.replaceChildren();
            members.replaceChildren();
        }
    }

    loadWidget();

    // Load when the hidden Artwork section is released.
    new MutationObserver(loadWidget).observe(showcase, {
        attributes: true,
        attributeFilter: ["hidden"]
    });
})();