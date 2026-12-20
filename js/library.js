const LayerLibrary = {
  favorites() {
    return LayerStorage.favorites;
  },

  isFavorite(videoId) {
    return this.favorites().some(track => track.videoId === videoId);
  },

  toggleFavorite(track) {
    if (!track?.videoId) return false;

    const favorites = this.favorites();
    const index = favorites.findIndex(
      item => item.videoId === track.videoId
    );

    if (index >= 0) {
      favorites.splice(index, 1);
    } else {
      favorites.push(track);
    }

    return LayerStorage.set("favorites", favorites);
  },

  history() {
    return LayerStorage.history;
  },

  addToHistory(track) {
    if (!track?.videoId) return false;

    const history = this.history().filter(
      item => item.videoId !== track.videoId
    );

    history.unshift({
      ...track,
      playedAt: Date.now()
    });

    return LayerStorage.set("history", history.slice(0, 100));
  },

  clearHistory() {
    return LayerStorage.set("history", []);
  }
};
