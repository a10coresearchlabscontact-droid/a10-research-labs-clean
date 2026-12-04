(() => {
  const current = document.documentElement.lang;
  const preference = 'a10-site-language';
  const resume = 'a10-language-resume';
  const intro = document.getElementById('introScreen');
  const destination = document.getElementById(location.hash.slice(1));
  const menus = [...document.querySelectorAll('.language-menu')];

  try {
    if (current === 'en' && localStorage.getItem(preference) === 'es' &&
        !location.pathname.endsWith('/index.html')) {
      location.replace('es.html' + location.hash);
      return;
    }
    if (sessionStorage.getItem(resume) === current) {
      sessionStorage.removeItem(resume);
      document.getElementById('skipIntro').click();
      if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
    }
  } catch {
    // Direct language links remain available when storage is disabled.
  }

  if (destination?.matches('#press, .press-release')) {
    if (getComputedStyle(intro).display !== 'none') document.getElementById('skipIntro').click();
    requestAnimationFrame(() => destination.scrollIntoView({ behavior: 'instant' }));
  }

  for (const menu of menus) {
    menu.addEventListener('click', event => {
      const choice = event.target.closest('[data-language]');
      if (!choice) return;
      const target = choice.dataset.language;
      try {
        localStorage.setItem(preference, target);
        if (target !== current && !intro.contains(menu)) sessionStorage.setItem(resume, target);
      } catch {
        // Navigation still works without saved preferences.
      }
      if (target === current) {
        event.preventDefault();
        menu.open = false;
        menu.querySelector('summary').focus();
        return;
      }
      let anchor = location.hash;
      if (!intro.contains(menu)) {
        const threshold = innerHeight * .4;
        const visible = [...document.querySelectorAll('main section[id]')].reverse()
          .find(section => section.getBoundingClientRect().top <= threshold);
        const article = document.getElementById(anchor.slice(1));
        if (visible && !(visible.id === 'press' && article?.matches('.press-release'))) {
          anchor = '#' + visible.id;
        }
      }
      const url = new URL(choice.href);
      url.hash = anchor;
      choice.href = url.href;
    });
  }

  document.addEventListener('click', event => {
    menus.forEach(menu => { if (!menu.contains(event.target)) menu.open = false; });
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    const menu = menus.find(item => item.open && item.contains(document.activeElement));
    if (menu) {
      menu.open = false;
      menu.querySelector('summary').focus();
    }
  });
})();
