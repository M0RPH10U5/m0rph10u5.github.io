(() => {
  const SERVER_ID = "1582966764524937284";

  // Replace this with your permanent Discord invite.
  const INVITE_URL = "https://discord.gg/7bh9UU7KNW";

  const heading = document.getElementById("discord-heading");
  const status = document.getElementById("discord-status");
  const join = document.getElementById("discord-join");
  const channels = document.getElementById("discord-channels");
  const members = document.getElementById("discord-members");

  if (!heading || !status || !join || !channels || !members) {
    console.error("Discord widget elements are missing.");
    return;
  }

  if (INVITE_URL) {
    join.href = INVITE_URL;
    join.hidden = false;
  }

  function renderChannels(items = []) {
    channels.replaceChildren();

    if (!items.length) {
      const li = document.createElement("li");
      li.textContent = "No public voice channels available.";
      channels.appendChild(li);
      return;
    }

    [...items]
      .sort((a, b) => a.position - b.position)
      .forEach(channel => {
        const li = document.createElement("li");
        li.textContent = `◈ ${channel.name}`;
        channels.appendChild(li);
      });
  }

  function renderMembers(items = []) {
    members.replaceChildren();

    if (!items.length) {
      const li = document.createElement("li");
      li.textContent = "No online members to display.";
      members.appendChild(li);
      return;
    }

    items.slice(0, 100).forEach(member => {
      const li = document.createElement("li");
      li.className = "discord-member";

      if (member.avatar_url) {
        try {
          const url = new URL(member.avatar_url);

          if (
            url.protocol === "https:" &&
            url.hostname === "cdn.discordapp.com"
          ) {
            const img = document.createElement("img");
            img.src = url.href;
            img.alt = "";
            img.loading = "lazy";
            img.className = "discord-avatar";
            li.appendChild(img);
          }
        } catch {
          // Skip invalid avatar URLs.
        }
      }

      const indicator = document.createElement("span");
      const validStatuses = ["online", "idle", "dnd"];
      const state = validStatuses.includes(member.status)
        ? member.status
        : "offline";

      indicator.className = `discord-indicator ${state}`;
      indicator.title = state;

      const name = document.createElement("span");
      name.textContent = member.username || "Discord member";

      li.append(indicator, name);
      members.appendChild(li);
    });
  }

  async function loadWidget() {
    try {
      const response = await fetch(
        `https://discord.com/api/guilds/${SERVER_ID}/widget.json`
      );

      if (!response.ok) {
        throw new Error(`Discord returned HTTP ${response.status}`);
      }

      const data = await response.json();

      heading.textContent = data.name || "Discord Community";

      status.textContent = Number.isFinite(data.presence_count)
        ? `${data.presence_count.toLocaleString()} members online`
        : "Discord Community";

      if (!INVITE_URL && data.instant_invite) {
        const url = new URL(data.instant_invite);

        if (
          url.protocol === "https:" &&
          ["discord.gg", "discord.com", "discordapp.com"].includes(url.hostname)
        ) {
          join.href = url.href;
          join.hidden = false;
        }
      }

      renderChannels(data.channels || []);
      renderMembers(data.members || []);

    } catch (error) {
      console.error("Discord widget error:", error);
      status.textContent = "Live Discord information is currently unavailable.";
    }
  }

  loadWidget();

  // Refresh live information every 60 seconds.
  setInterval(loadWidget, 60000);

})();