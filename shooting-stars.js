(() => {
  const canvas = document.getElementById('shooting-stars');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');

  let width = 0;
  let height = 0;
  let frame = 0;
  let lastTime = 0;
  let nextSpawnAt = 0;
  let shootingStars = [];
  let bursts = [];

  const palette = [
    [235, 244, 255],
    [255, 244, 211],
    [190, 215, 255],
    [223, 205, 255]
  ];

  function horizonHeight() {
    return height * (width < 700 ? 0.58 : 0.48);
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
  }

  function spawnShootingStar(now) {
    const horizon = horizonHeight();
    const fromLeft = Math.random() < 0.5;
    const speed = 150 + Math.random() * 60;
    const slope = (24 + Math.random() * 8) * Math.PI / 180;

    shootingStars.push({
      x: width * (0.25 + Math.random() * 0.5),
      y: horizon * (0.08 + Math.random() * 0.22),
      vx: Math.cos(slope) * speed * (fromLeft ? 1 : -1),
      vy: Math.sin(slope) * speed,
      born: now,
      life: 2600 + Math.random() * 1200,
      colour: palette[Math.floor(Math.random() * palette.length)]
    });
  }

  const burstPalette = [
    [255, 120, 160],
    [255, 190, 90],
    [120, 220, 255],
    [170, 140, 255],
    [140, 255, 170]
  ];

  function spawnBurst(x, y, now) {
    const particles = [];
    const count = 34 + Math.floor(Math.random() * 14);
    const baseColour = burstPalette[Math.floor(Math.random() * burstPalette.length)];

    for (let index = 0; index < count; index += 1) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 70 + Math.random() * 220;
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 1.2 + Math.random() * 2.4,
        life: 800 + Math.random() * 800,
        // Each particle gets a slight hue variation around the base colour
        colour: baseColour.map((channel) => Math.max(0, Math.min(255, channel + (Math.random() - 0.5) * 50)))
      });
    }

    bursts.push({ particles, born: now });
  }

  function draw(time = 0) {
    const dt = Math.min(0.05, (time - lastTime) / 1000 || 0);
    lastTime = time;

    ctx.clearRect(0, 0, width, height);

    // Spawn a shooting star every few seconds
    if (time >= nextSpawnAt) {
      spawnShootingStar(time);
      nextSpawnAt = time + 3500 + Math.random() * 4500;
    }

    // Shooting stars: bright head with a fading tail
    for (const star of shootingStars) {
      star.x += star.vx * dt;
      star.y += star.vy * dt;

      const age = time - star.born;
      const fade = Math.max(0, 1 - age / star.life);
      if (fade <= 0 || star.x < -60 || star.x > width + 60 || star.y > horizonHeight() + 40) continue;

      const tailX = star.x - star.vx * 0.22;
      const tailY = star.y - star.vy * 0.22;

      const gradient = ctx.createLinearGradient(star.x, star.y, tailX, tailY);
      gradient.addColorStop(0, `rgba(${star.colour.join(',')},${0.9 * fade})`);
      gradient.addColorStop(1, `rgba(${star.colour.join(',')},0)`);

      ctx.beginPath();
      ctx.strokeStyle = gradient;
      ctx.lineWidth = 1.6;
      ctx.moveTo(star.x, star.y);
      ctx.lineTo(tailX, tailY);
      ctx.stroke();

      ctx.beginPath();
      ctx.fillStyle = `rgba(${star.colour.join(',')},${fade})`;
      ctx.arc(star.x, star.y, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }

    shootingStars = shootingStars.filter((star) => {
      const age = time - star.born;
      return age < star.life && star.x > -60 && star.x < width + 60 && star.y < horizonHeight() + 40;
    });

    // Firework bursts: particles fly out, drift down, and fade
    for (const burst of bursts) {
      const age = time - burst.born;

      // Expanding glow ring at the burst origin
      const ringProgress = Math.min(1, age / 500);
      const ringAlpha = (1 - ringProgress) * 0.5;
      if (ringAlpha > 0) {
        ctx.beginPath();
        ctx.strokeStyle = `rgba(${burst.particles[0].colour.join(',')},${ringAlpha})`;
        ctx.lineWidth = 2;
        ctx.arc(burst.particles[0].x, burst.particles[0].y, 6 + ringProgress * 46, 0, Math.PI * 2);
        ctx.stroke();
      }

      for (const particle of burst.particles) {
        if (age >= particle.life) continue;

        particle.x += particle.vx * dt;
        particle.y += particle.vy * dt;
        particle.vy += 120 * dt; // gentle gravity
        particle.vx *= 1 - 0.6 * dt; // air drag so bursts settle nicely

        const alpha = Math.max(0, 1 - age / particle.life);
        ctx.beginPath();
        ctx.fillStyle = `rgba(${particle.colour.join(',')},${alpha})`;
        ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    bursts = bursts.filter((burst) => time - burst.born < 1700);

    frame = requestAnimationFrame(draw);
  }

  function start() {
    cancelAnimationFrame(frame);
    resize();
    nextSpawnAt = performance.now() + 800;
    lastTime = performance.now();
    frame = requestAnimationFrame(draw);
  }

  // Show a gentle hint ~3 seconds after load, keep it up for a while, then fade
  const hint = document.getElementById('shooting-star-hint');
  if (hint) {
    setTimeout(() => {
      if (document.documentElement.dataset.theme === 'day') return;
      hint.classList.add('visible');
      setTimeout(() => hint.classList.remove('visible'), 15000);
    }, 3000);
  }

  // Clicks anywhere on the page: burst if a shooting star was hit
  window.addEventListener('pointerdown', (event) => {
    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const now = performance.now();

    for (const star of shootingStars) {
      const tailX = star.x - star.vx * 0.22;
      const tailY = star.y - star.vy * 0.22;
      const dx = tailX - star.x;
      const dy = tailY - star.y;
      const lengthSquared = dx * dx + dy * dy;
      let t = ((x - star.x) * dx + (y - star.y) * dy) / lengthSquared;
      t = Math.max(0, Math.min(1, t));

      const closestX = star.x + dx * t;
      const closestY = star.y + dy * t;
      const hitRadius = 34;
      const distSquared = (x - closestX) ** 2 + (y - closestY) ** 2;

      if (distSquared <= hitRadius * hitRadius) {
        spawnBurst(star.x, star.y, now);
        shootingStars = shootingStars.filter((s) => s !== star);
        break;
      }
    }
  });

  window.addEventListener('resize', start);

  // Stop while the day theme is active
  new MutationObserver(() => {
    cancelAnimationFrame(frame);
    if (document.documentElement.dataset.theme !== 'day') start();
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  start();
})();