const LayerPlaylists = {
  all() {
    return LayerStorage.playlists;
  },

  create(name) {
    const playlists = this.all();

    const playlist = {
      id: crypto.randomUUID(),
      name: name.trim(),
      tracks: [],
      createdAt: Date.now()
    };

    if (!playlist.name) return false;

    playlists.push(playlist);
    return LayerStorage.set("playlists", playlists);
  },

  rename(id, name) {
    const playlists = this.all();
    const playlist = playlists.find(p => p.id === id);

    if (!playlist || !name.trim()) return false;

    playlist.name = name.trim();
    return LayerStorage.set("playlists", playlists);
  },

  remove(id) {
    const playlists = this.all().filter(p => p.id !== id);
    return LayerStorage.set("playlists", playlists);
  },

  addTrack(id, track) {
    const playlists = this.all();
    const playlist = playlists.find(p => p.id === id);

    if (!playlist || !track) return false;

    playlist.tracks.push(track);
    return LayerStorage.set("playlists", playlists);
  },

  removeTrack(id, index) {
    const playlists = this.all();
    const playlist = playlists.find(p => p.id === id);

    if (!playlist || index < 0 || index >= playlist.tracks.length) {
      return false;
    }

    playlist.tracks.splice(index, 1);
    return LayerStorage.set("playlists", playlists);
  },

  moveTrack(id, from, to) {
    const playlists = this.all();
    const playlist = playlists.find(p => p.id === id);

    if (!playlist ||
        from < 0 || to < 0 ||
        from >= playlist.tracks.length ||
        to >= playlist.tracks.length) return false;

    const [track] = playlist.tracks.splice(from, 1);
    playlist.tracks.splice(to, 0, track);

    return LayerStorage.set("playlists", playlists);
  }
};
