
const LayerHistory = {
  render() {
    const page = document.querySelector('[data-page="history"]');
    if (!page) return;

    const stats = LayerStorage.get("trackStats", {});
    const tracks = Object.entries(stats);
    const total = tracks.reduce((sum, [, t]) => sum + t.playCount, 0);

    const sorted = [...tracks].sort(
      (a, b) => b[1].playCount - a[1].playCount
    );

    const recent = [...tracks].sort(
      (a, b) => new Date(b[1].lastPlayed) - new Date(a[1].lastPlayed)
    );

    const section = (name) => {
      const heading = document.createElement("h3");
      heading.textContent = name;
      return heading;
    };

    const metric = (name, value) => {
      const box = document.createElement("div");
      box.className = "panel";
      box.style.padding = "14px";
      box.innerHTML = `<small>${name}</small>`;
      const number = document.createElement("h2");
      number.textContent = value;
      box.append(number);
      return box;
    };

    page.replaceChildren();

    const title = document.createElement("p");
    title.className = "crt-glow";
    title.textContent = "04 / LISTENING ARCHIVE";
    page.append(title);

    const metrics = document.createElement("div");
    metrics.style.cssText =
      "display:grid;grid-template-columns:repeat(3,1fr);gap:8px";

    metrics.append(
      metric("TOTAL PLAYS", total),
      metric("UNIQUE TRACKS", tracks.length),
      metric("TOP PLAYS", sorted[0]?.[1].playCount || 0)
    );

    page.append(metrics, section("TOP TRACKS"));

    const addTrack = (track, count, date) => {
      const row = document.createElement("div");
      row.className = "panel";
      row.style.cssText =
        "display:flex;align-items:center;gap:12px;padding:10px;margin-bottom:8px";

      const img = document.createElement("img");
      img.src = track.thumbnail;
      img.alt = "";
      img.width = 52;
      img.height = 52;
      img.style.objectFit = "cover";

      const info = document.createElement("div");
      info.style.flex = "1";

      const name = document.createElement("div");
      name.textContent = track.title;

      const detail = document.createElement("small");
      detail.textContent = date
        ? new Date(date).toLocaleString()
        : "";

      info.append(name, detail);

      const plays = document.createElement("strong");
      plays.textContent = `${count}×`;

      row.append(img, info, plays);
      page.append(row);
    };

    if (!tracks.length) {
      const empty = document.createElement("p");
      empty.textContent = "ARCHIVE EMPTY — NO DATA";
      page.append(empty);
      return;
    }

    sorted.slice(0, 10).forEach(([, track]) => {
      addTrack(track, track.playCount, track.lastPlayed);
    });

    page.append(section("RECENTLY PLAYED"));

    recent.slice(0, 15).forEach(([, track]) => {
      addTrack(track, track.playCount, track.lastPlayed);
    });
  },

  init() {
    document.querySelector('[data-nav="history"]')
      ?.addEventListener("click", () => this.render());
  }
};

document.addEventListener("DOMContentLoaded", () => {
  LayerHistory.init();
});
