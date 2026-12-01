
document.addEventListener('DOMContentLoaded', () => {
  // LOADER
  const loader = document.getElementById('loader');

  window.addEventListener('load', () => {
    setTimeout(() => {
      loader?.classList.add('hidden');
    }, 900);
  });

  // MOBILE MENU
  const menuToggle = document.getElementById('menuToggle');
  const mobileMenu = document.getElementById('mobileMenu');
  const menuLinks = mobileMenu?.querySelectorAll('a');

  function closeMenu() {
    menuToggle?.classList.remove('active');
    mobileMenu?.classList.remove('active');
    document.body.style.overflow = '';
    menuToggle?.setAttribute('aria-label', 'Открыть меню');
  }

  menuToggle?.addEventListener('click', () => {
    const isOpen = mobileMenu?.classList.toggle('active');

    menuToggle.classList.toggle('active', Boolean(isOpen));
    document.body.style.overflow = isOpen ? 'hidden' : '';
    menuToggle.setAttribute(
      'aria-label',
      isOpen ? 'Закрыть меню' : 'Открыть меню'
    );
  });

  menuLinks?.forEach(link => {
    link.addEventListener('click', closeMenu);
  });

  // SCROLL REVEAL
  const revealElements = document.querySelectorAll(
    '.intro, .section-heading, .team-card, .empty-state, .final-section'
  );

  revealElements.forEach(element => {
    element.classList.add('reveal');
  });

  const observer = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.12
  });

  revealElements.forEach(element => observer.observe(element));

  // HERO PARALLAX
  const hero = document.querySelector('.hero');
  const heroCore = document.querySelector('.hero-core');

  if (hero && heroCore && window.matchMedia('(pointer: fine)').matches) {
    hero.addEventListener('mousemove', event => {
      const rect = hero.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;

      heroCore.style.marginLeft = `${x * -25}px`;
      heroCore.style.marginTop = `${y * -25}px`;
    });

    hero.addEventListener('mouseleave', () => {
      heroCore.style.marginLeft = '0';
      heroCore.style.marginTop = '0';
    });
  }

  // CURRENT YEAR
  const year = document.querySelector('.footer > span');

  if (year) {
    year.textContent = `© ${new Date().getFullYear()} VANGUARD ESPORTS`;
  }
});
