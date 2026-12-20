const LayerHistory = {
  getAll() {
    return LayerLibrary.history();
  },

  add(track) {
    return LayerLibrary.addToHistory(track);
  },

  clear() {
    return LayerLibrary.clearHistory();
  },

  formatDate(timestamp) {
    return new Date(timestamp).toLocaleString();
  }
};
