const LayerSpectrum = {
  canvas: null,
  ctx: null,
  bars: 48, values: [],
mode: "spectrum",
  isPlaying: false,

setPlaying(state) {
  this.isPlaying = state;
},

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

  ctx.strokeStyle = "#39ff75";
  ctx.fillStyle = "#39ff75";
  ctx.shadowBlur = 8;
  ctx.shadowColor = "#39ff75";
  ctx.lineWidth = 2;

  if (this.mode === "spectrum") {
    const gap = 3;
    const barWidth = (width - gap * (this.bars - 1)) / this.bars;

    this.values.forEach((value, i) => {
      const variation = 0.15 + Math.random() * 0.7;
      this.values[i] += (variation - value) * 0.12;
      const barHeight = Math.max(3, this.values[i] * height);

      ctx.fillRect(
        i * (barWidth + gap),
        height - barHeight,
        barWidth,
        barHeight
      );
    });
  } else {
    ctx.beginPath();

    for (let x = 0; x <= width; x += 2) {
      const progress = x / width;
      const wave = Math.sin(progress * Math.PI * 12 + Date.now() / 250);
      const detail = Math.sin(progress * Math.PI * 31 + Date.now() / 170) * 0.2;
      const amplitude = this.mode === "waveform" ? 0.3 : 0.42;
      const y = height / 2 + (wave + detail) * height * amplitude;

      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }

    ctx.stroke();
  }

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
