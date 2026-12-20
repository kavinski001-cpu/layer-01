const LayerStorage = {
  prefix: "layer01_",

  get(key, fallback = []) {
    try {
      const value = localStorage.getItem(this.prefix + key);
      return value ? JSON.parse(value) : fallback;
    } catch {
      return fallback;
    }
  },

  set(key, value) {
    try {
      localStorage.setItem(
        this.prefix + key,
        JSON.stringify(value)
      );
      return true;
    } catch {
      return false;
    }
  },

  remove(key) {
    localStorage.removeItem(this.prefix + key);
  },

  get playlists() {
    return this.get("playlists");
  },

  get favorites() {
    return this.get("favorites");
  },

  get history() {
    return this.get("history");
  }
};
