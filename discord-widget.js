(() => {
    const serverId = "1582966764524937284";
    const showcase = document.getElementById("showcase");
    const status = document.getElementById("discord-status");
    const join = document.getElementById("discord-join");
    const fallback = document.getElementById("discord-fallback");
    if (!showcase || !status || !join || !fallback) return;
    let started = false;
    async function loadWidget() {
        if (started || showcase.hidden) return;
        started = true;
        try {
            const response = await fetch(`https://discord.com/api/guilds/${serverId}/widget.json`);
            if (!response.ok) throw new Error("Discord widget unavailable");
            const data = await response.json();
            document.getElementById("discord-heading").textContent = data.name || "Discord server";
            status.textContent = Number.isFinite(data.presence_count)
                ? `${data.presence_count.toLocaleString()} online`
                : "Community server";
            if (data.instant_invite) {
                const url = new URL(data.instant_invite);
                if (url.protocol === "https:" && ["discord.gg", "discord.com", "discordapp.com"].includes(url.hostname)) {
                    join.href = url.href;
                    join.hidden = false;
                }
            }
        } catch {
            status.textContent = "Live server details are unavailable. View the Discord widget below.";
            const frame = document.createElement("iframe");
            frame.src = `https://discord.com/widget?id=${serverId}&theme=dark`;
            frame.title = "Discord server widget";
            frame.width = "350";
            frame.height = "500";
            frame.loading = "lazy";
            fallback.appendChild(frame);
            fallback.hidden = false;
        }
    }
    loadWidget();
    new MutationObserver(loadWidget).observe(showcase, { attributes: true, attributeFilter: ["hidden"] });
})();
