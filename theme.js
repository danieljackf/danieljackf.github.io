(() => {
  const root = document.documentElement;
  const savedTheme = localStorage.getItem('theme');
  const initialTheme = savedTheme === 'day' ? 'day' : 'night';

  function applyTheme(theme) {
    const isNight = theme === 'night';
    root.dataset.theme = isNight ? 'night' : 'day';

    const button = document.getElementById('theme-toggle');
    if (button) {
      button.setAttribute('aria-pressed', String(isNight));
      button.setAttribute('aria-label', isNight ? 'Switch to daylight clouds' : 'Switch to night sky');
      button.innerHTML = isNight
        ? '<span aria-hidden="true">&#9728;</span><span>Day</span>'
        : '<span aria-hidden="true">&#9789;</span><span>Night</span>';
    }

    localStorage.setItem('theme', isNight ? 'night' : 'day');
  }

  applyTheme(initialTheme);

  document.addEventListener('DOMContentLoaded', () => {
    applyTheme(initialTheme);

    document.getElementById('theme-toggle')?.addEventListener('click', () => {
      applyTheme(document.documentElement.dataset.theme === 'night' ? 'day' : 'night');
    });
  });
})();
