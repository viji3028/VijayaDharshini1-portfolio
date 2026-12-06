
const pages = [...document.querySelectorAll('.page')];

const prev = document.getElementById('prevBtn');
const next = document.getElementById('nextBtn');

const count = document.getElementById('pageCount');
const name = document.getElementById('pageName');
const bar = document.getElementById('progressBar');

const menu = document.getElementById('pageMenu');
const navLinks = [...document.querySelectorAll('.nav-link')];

let current = 0;
let scrollTick = false;

// PAGE NAVIGATION

const goTo = (index) => {
  const safe = Math.max(0, Math.min(index, pages.length - 1));

  pages[safe].scrollIntoView({
    behavior: 'smooth',
    block: 'start'
  });

  menu.classList.remove('open');
};

prev.addEventListener('click', () => goTo(current - 1));

next.addEventListener('click', () => {
  goTo(current === pages.length - 1 ? 0 : current + 1);
});

// MENU BUTTON

document.querySelectorAll('[data-go]').forEach(btn => {
  btn.addEventListener('click', () => {
    goTo(Number(btn.dataset.go));
  });
});

document.querySelectorAll('.next-trigger').forEach(btn => {
  btn.addEventListener('click', () => goTo(1));
});

document.getElementById('menuBtn').addEventListener('click', () => {
  menu.classList.toggle('open');
});

document.addEventListener('click', e => {
  if (!menu.contains(e.target) && !e.target.closest('#menuBtn')) {
    menu.classList.remove('open');
  }
});

// TOP NAVIGATION

navLinks.forEach((link, i) => {
  link.addEventListener('click', e => {
    e.preventDefault();
    goTo(i);
  });
});

// KEYBOARD NAVIGATION

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    menu.classList.remove('open');
  }

  if (e.altKey && e.key === 'ArrowDown') {
    goTo(current + 1);
  }

  if (e.altKey && e.key === 'ArrowUp') {
    goTo(current - 1);
  }
});

// SCROLL PROGRESS

function updateScroll() {

  const y = window.scrollY + window.innerHeight * .38;

  let active = 0;

  pages.forEach((page, i) => {
    if (page.offsetTop <= y) active = i;
  });

  current = active;

  count.textContent =
    String(current + 1).padStart(2, '0') +
    ' / ' +
    String(pages.length).padStart(2, '0');

  name.textContent = pages[current].dataset.title.toUpperCase();

  const max = document.documentElement.scrollHeight - window.innerHeight;

  bar.style.width =
    (max > 0 ? Math.min(100, window.scrollY / max * 100) : 100) + '%';

  prev.disabled = current === 0;

  next.innerHTML =
    current === pages.length - 1
      ? 'BACK TO TOP <span>↑</span>'
      : 'NEXT SECTION <span>↓</span>';

  navLinks.forEach((link, i) => {
    link.classList.toggle('active', i === current);
  });

  scrollTick = false;
}

window.addEventListener('scroll', () => {
  if (!scrollTick) {
    requestAnimationFrame(updateScroll);
    scrollTick = true;
  }
}, { passive: true });

window.addEventListener('resize', updateScroll);

updateScroll();

// SCROLL REVEAL ANIMATION

const revealTargets = document.querySelectorAll(
  '.section-heading,.about-main,.timeline,.skill-card,' +
  '.project-feature,.mini-project,.credential,.contact-card,' +
  '.contact-intro,.contact-page .actions'
);

revealTargets.forEach(el => el.classList.add('reveal'));

if ('IntersectionObserver' in window) {

  const observer = new IntersectionObserver(
    entries => entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    }),
    {
      threshold: .12,
      rootMargin: '0px 0px -35px 0px'
    }
  );

  revealTargets.forEach(el => observer.observe(el));

} else {
  revealTargets.forEach(el => el.classList.add('is-visible'));
}

// 3D PROFILE IMAGE ROTATION

const tiltCard = document.querySelector('[data-tilt]');

if (tiltCard && window.matchMedia('(hover:hover) and (pointer:fine)').matches) {

  tiltCard.addEventListener('pointermove', e => {

    const r = tiltCard.getBoundingClientRect();

    const x = (e.clientX - r.left) / r.width - .5;
    const y = (e.clientY - r.top) / r.height - .5;

    tiltCard.style.transform =
      `perspective(900px) rotateY(${x * 20}deg) rotateX(${-y * 18}deg) translateY(-5px)`;

  });

  tiltCard.addEventListener('pointerleave', () => {
    tiltCard.style.transform =
      'perspective(900px) rotateY(0) rotateX(0)';
  });
}

// CURSOR GLOW AND PARTICLE TRAIL

const glow = document.querySelector('.cursor-glow');
const dot = document.querySelector('.cursor-dot');

let lastTrail = 0;

if (glow && window.matchMedia('(hover:hover) and (pointer:fine)').matches) {

  window.addEventListener('pointermove', e => {

    glow.style.opacity = '1';
    dot.style.opacity = '1';

    glow.style.left = e.clientX + 'px';
    glow.style.top = e.clientY + 'px';

    dot.style.left = e.clientX + 'px';
    dot.style.top = e.clientY + 'px';

    const now = performance.now();

    if (now - lastTrail > 38) {

      const particle = document.createElement('span');

      particle.className = 'cursor-trail';

      particle.style.left = e.clientX + 'px';
      particle.style.top = e.clientY + 'px';

      document.body.appendChild(particle);

      particle.addEventListener('animationend', () => {
        particle.remove();
      }, { once: true });

      lastTrail = now;
    }

  }, { passive: true });

  document.addEventListener('pointerleave', () => {
    glow.style.opacity = '0';
    dot.style.opacity = '0';
  });

}
