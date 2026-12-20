const LayerSpectrum = {
  canvas: null,
  ctx: null,
  bars: 48, values: [],
mode: "spectrum",

  setMode(mode) {
  if (!["spectrum", "waveform", "oscilloscope"].includes(mode)) return;
  this.mode = mode;
  this.draw();
},
  init(canvas) {
    if (!canvas) return false;

    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.values = Array(this.bars).fill(0.08);

    this.resize();
    window.addEventListener("resize", () => this.resize());

    return true;
  },

  resize() {
    if (!this.canvas) return;

    const rect = this.canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.canvas.width = rect.width * dpr;
    this.canvas.height = rect.height * dpr;

    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.width = rect.width;
    this.height = rect.height;
  },

  draw() {
    if (!this.ctx) return;

    const { ctx, width, height } = this;

    ctx.clearRect(0, 0, width, height);

    const gap = 3;
    const barWidth = (width - gap * (this.bars - 1)) / this.bars;

    this.values.forEach((value, i) => {
      const variation = 0.15 + Math.random() * 0.7;
      this.values[i] += (variation - value) * 0.12;

      const barHeight = Math.max(3, this.values[i] * height);

      ctx.fillStyle = "#39ff75";
      ctx.shadowBlur = 8;
      ctx.shadowColor = "#39ff75";

      ctx.fillRect(
        i * (barWidth + gap),
        height - barHeight,
        barWidth,
        barHeight
      );
    });

    ctx.shadowBlur = 0;
    this.animation = requestAnimationFrame(() => this.draw());
  },

  start() {
    if (!this.ctx || this.animation) return;
    this.draw();
  },

  stop() {
    cancelAnimationFrame(this.animation);
    this.animation = null;
  }
};
