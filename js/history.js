
const LayerHistory = {
  render() {
    const page = document.querySelector('[data-page="history"]');
    if (!page) return;

    const stats = LayerStorage.get("trackStats", {});
    const tracks = Object.entries(stats);
    const total = tracks.reduce((sum, [, t]) => sum + t.playCount, 0);
    const sorted = [...tracks].sort((a, b) => b[1].playCount - a[1].playCount);
    const recent = [...tracks].sort((a, b) => new Date(b[1].lastPlayed) - new Date(a[1].lastPlayed));

    page.replaceChildren();

    const heading = document.createElement("p");
    heading.className = "crt-glow";
    heading.textContent = "04 / LISTENING ARCHIVE";
    page.append(heading);

    const metrics = document.createElement("div");
    metrics.style.cssText = "display:grid;grid-template-columns:repeat(3,1fr);gap:8px";

    [
      ["TOTAL PLAYS", total],
      ["UNIQUE TRACKS", tracks.length],
      ["TOP PLAYS", sorted[0]?.[1].playCount || 0]
    ].forEach(([label, value]) => {
      const box = document.createElement("div");
      box.className = "panel";
      box.style.padding = "12px";
      const small = document.createElement("small");
      small.textContent = label;
      const number = document.createElement("h2");
      number.textContent = value;
      box.append(small, number);
      metrics.append(box);
    });

    page.append(metrics);

    const addSection = (name, list) => {
      const title = document.createElement("h3");
      title.textContent = name;
      page.append(title);

      list.forEach(([, track]) => {
        const row = document.createElement("div");
        row.className = "panel";
        row.style.cssText = "display:flex;align-items:center;gap:12px;padding:10px;margin-bottom:8px";

        const img = document.createElement("img");
        img.src = track.thumbnail;
        img.width = 52;
        img.height = 52;
        img.alt = "";

        const info = document.createElement("span");
        info.style.flex = "1";
        info.textContent = track.title;

        const count = document.createElement("strong");
        count.textContent = `${track.playCount}×`;

        row.append(img, info, count);
        page.append(row);
      });
    };

    if (!tracks.length) {
      const empty = document.createElement("p");
      empty.textContent = "ARCHIVE EMPTY — NO DATA";
      page.append(empty);
      return;
    }

    addSection("TOP TRACKS", sorted.slice(0, 10));
    addSection("RECENTLY PLAYED", recent.slice(0, 15));
  },

  init() {
    document.querySelector('[data-nav="history"]')
      ?.addEventListener("click", () => this.render());

    window.addEventListener("layer01:history-update", () => {
      this.render();
    });
  }
};

document.addEventListener("DOMContentLoaded", () => {
  LayerHistory.init();
});
