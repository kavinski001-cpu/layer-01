const Layer01 = {
  currentPage: "player",

  pages: ["player", "playlists", "library", "history", "about"],

  navigate(page) {
    if (!this.pages.includes(page)) return;

    this.currentPage = page;

    document.querySelectorAll("[data-page]").forEach((element) => {
      const active = element.dataset.page === page;
      element.hidden = !active;
      element.classList.toggle("active", active);
    });

    document.querySelectorAll("[data-nav]").forEach((element) => {
      element.classList.toggle(
        "active",
        element.dataset.nav === page
      );
    });
  },

  init() {
    document.querySelectorAll("[data-nav]").forEach((button) => {
      button.addEventListener("click", () => {
        this.navigate(button.dataset.nav);
      });
    });

    this.navigate(this.currentPage);
  }
};

document.addEventListener("DOMContentLoaded", () => {
  Layer01.init();
});
