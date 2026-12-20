
const LayerYouTube = {
  api: "https://layer-010.onrender.com/api/search",

  async search(query) {
    const results = document.getElementById("search-results");
    results.textContent = "SEARCHING THE WIRED...";

    try {
      const response = await fetch(
        `${this.api}?q=${encodeURIComponent(query)}`
      );
      if (!response.ok) throw new Error("HTTP " + response.status);

      const data = await response.json();
      this.render(data.results || data);
    } catch (error) {
      results.textContent = "ERROR: " + error.message;
    }
  },

  render(tracks) {
    const results = document.getElementById("search-results");
    results.replaceChildren();

    if (!Array.isArray(tracks) || !tracks.length) {
      results.textContent = "NO SIGNAL FOUND";
      return;
    }

    tracks.forEach(track => {
      const item = document.createElement("button");
      item.className = "track-result";

      const image = document.createElement("img");
      image.src = track.thumbnail;
      image.alt = "";

      const info = document.createElement("span");
      info.textContent = track.title;

      item.append(image, info);
      item.addEventListener("click", () => this.play(track));
      results.append(item);
    });
  },

  play(track) {
    if (!/^[a-zA-Z0-9_-]{11}$/.test(track.videoId)) return;

    const stats = LayerStorage.get("trackStats", {});
    const id = track.videoId;

    stats[id] = {
      title: track.title,
      channel: track.channelTitle,
      thumbnail: track.thumbnail,
      playCount: (stats[id]?.playCount || 0) + 1,
      lastPlayed: new Date().toISOString()
    };

    LayerStorage.set("trackStats", stats);
    window.dispatchEvent(new Event("layer01:history-update"));

    let player = document.getElementById("youtube-player");

    if (!player) {
      player = document.createElement("iframe");
      player.id = "youtube-player";
      player.allow = "autoplay; encrypted-media; picture-in-picture";
      player.allowFullscreen = true;
      document.querySelector(".youtube-search").prepend(player);
    }

    player.src =
      `https://www.youtube-nocookie.com/embed/${id}?autoplay=1`;

    document.querySelector(".track-description").textContent =
      `${track.title} / PLAYED ${stats[id].playCount} TIMES`;
  },

  init() {
    const input = document.getElementById("search-input");
    const button = document.getElementById("search-button");

    if (!input || !button) return;

    button.addEventListener("click", () => {
      if (input.value.trim()) this.search(input.value.trim());
    });

    input.addEventListener("keydown", event => {
      if (event.key === "Enter" && input.value.trim()) {
        this.search(input.value.trim());
      }
    });
  }
};

document.addEventListener("DOMContentLoaded", () => {
  LayerYouTube.init();
});
