(() => {
  const cloudLayer = document.getElementById('clouds');
  if (!cloudLayer) return;

  cloudLayer.replaceChildren();

  const count = window.innerWidth < 700 ? 4 : 5;

  for (let index = 0; index < count; index += 1) {
    const cloud = document.createElement('div');
    cloud.className = 'cloud random-cloud';

    const top = 18 + Math.random() * 120;
    const scale = 0.72 + Math.random() * 0.42;
    const duration = 155 + Math.random() * 150;
    const startProgress = Math.random();

    cloud.style.top = `${top}px`;
    cloud.style.opacity = String(0.28 + Math.random() * 0.28);
    cloud.style.setProperty('--cloud-scale', scale);
    cloud.style.animation = `random-cloud-cross ${duration}s linear ${-startProgress * duration}s infinite`;

    cloudLayer.appendChild(cloud);
  }
})();
