(() => {
  const Terrain = {
    groundY(x, width = 900) {
      const u = x / width;
      return 335 - 48 * Math.sin(u * Math.PI * 1.35) - 20 * Math.sin(u * Math.PI * 3.1);
    }
  };
  window.ArtilleryTerrain = Terrain;
})();
