(() => {
  const canvas = document.getElementById('night-sky');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let stars = [];
  let width = 0;
  let height = 0;
  let frame = 0;

  const palette = [
    [235, 244, 255],
    [255, 244, 211],
    [190, 215, 255],
    [223, 205, 255]
  ];

  function horizonHeight() {
    return height * (width < 700 ? 0.58 : 0.48);
  }

  function buildStars() {
    stars = [];
    const horizon = horizonHeight();
    const count = Math.round(Math.min(700, width * horizon / 2100));

    for (let index = 0; index < count; index += 1) {
      let x;
      let y;

      if (Math.random() < 0.68) {
        const bandProgress = Math.random();
        const bandX = bandProgress * width;
        const bandY = horizon * (0.22 + bandProgress * 0.46);
        x = bandX + (Math.random() - 0.5) * width * 0.24;
        y = bandY + (Math.random() - 0.5) * horizon * 0.38;
      } else {
        x = Math.random() * width;
        y = Math.random() * horizon;
      }

      x = (x + width) % width;
      y = Math.max(1, Math.min(horizon - 3, y));

      const bright = Math.random() < 0.06;
      stars.push({
        x,
        y,
        size: bright ? 1.4 + Math.random() * 1.4 : 0.45 + Math.random() * 0.95,
        alpha: bright ? 0.75 + Math.random() * 0.25 : 0.35 + Math.random() * 0.55,
        speed: 1.1 + Math.random() * 3.2,
        phase: Math.random() * Math.PI * 2,
        twinkle: 0.28 + Math.random() * 0.68,
        colour: palette[Math.floor(Math.random() * palette.length)]
      });
    }
  }

  function resize() {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    buildStars();
  }

  function draw(time = 0) {
    ctx.clearRect(0, 0, width, height);
    const horizon = horizonHeight();

    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, width, horizon);
    ctx.clip();

    const seconds = time / 1000;

    for (const star of stars) {
      const x = (star.x + seconds * star.speed) % (width + 8);
      const y = star.y + Math.sin(seconds * 0.12 + star.phase) * 1.2;
      const twinkle = 0.82 + Math.sin(seconds * star.twinkle + star.phase) * 0.18;
      const alpha = star.alpha * twinkle;

      ctx.beginPath();
      ctx.fillStyle = `rgba(${star.colour.join(',')},${alpha})`;
      ctx.arc(x, y, star.size, 0, Math.PI * 2);
      ctx.fill();

      if (star.size > 2.1) {
        ctx.beginPath();
        ctx.strokeStyle = `rgba(${star.colour.join(',')},${alpha * 0.24})`;
        ctx.lineWidth = 0.6;
        ctx.moveTo(x - star.size * 3, y);
        ctx.lineTo(x + star.size * 3, y);
        ctx.moveTo(x, y - star.size * 3);
        ctx.lineTo(x, y + star.size * 3);
        ctx.stroke();
      }
    }

    ctx.restore();

    if (!reduceMotion && document.documentElement.dataset.theme !== 'day') {
      frame = requestAnimationFrame(draw);
    }
  }

  function start() {
    cancelAnimationFrame(frame);
    resize();
    draw(performance.now());
  }

  window.addEventListener('resize', start);

  new MutationObserver(() => {
    cancelAnimationFrame(frame);
    if (document.documentElement.dataset.theme !== 'day') draw(performance.now());
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  start();
})();
