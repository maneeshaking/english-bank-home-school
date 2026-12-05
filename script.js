document.documentElement.classList.add('js');

const header = document.querySelector('.site-header');
const progress = document.querySelector('.scroll-progress');
const menuButton = document.querySelector('.menu-toggle');
const navigation = document.querySelector('.primary-nav');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const heroVideo = document.querySelector('.hero-video');
if (heroVideo) {
  heroVideo.muted = true;
  heroVideo.defaultMuted = true;
  heroVideo.playsInline = true;
  heroVideo.controls = false;
  const startHeroVideo = () => {
    if (document.hidden) return;
    heroVideo.muted = true;
    const attempt = heroVideo.play();
    if (attempt) attempt.catch(() => {});
  };
  heroVideo.addEventListener('canplay', startHeroVideo, { once: true });
  heroVideo.addEventListener('pause', startHeroVideo);
  document.addEventListener('visibilitychange', startHeroVideo);
  window.addEventListener('pageshow', startHeroVideo);
  document.addEventListener('pointerdown', startHeroVideo, { once: true, passive: true });
  if ('IntersectionObserver' in window) {
    const videoObserver = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting) startHeroVideo();
    }, { threshold: 0.1 });
    videoObserver.observe(heroVideo);
  }
  startHeroVideo();
}

if (!reduceMotion && 'PointerEvent' in window) {
  const glow = document.createElement('div');
  glow.className = 'pointer-glow';
  glow.setAttribute('aria-hidden', 'true');
  document.body.append(glow);
  let frame = 0;
  let pointerX = 0;
  let pointerY = 0;
  let touchActive = false;
  const moveGlow = event => {
    pointerX = event.clientX;
    pointerY = event.clientY;
    glow.classList.add('is-visible');
    if (frame) return;
    frame = requestAnimationFrame(() => {
      glow.style.left = `${pointerX}px`;
      glow.style.top = `${pointerY}px`;
      frame = 0;
    });
  };
  document.addEventListener('pointermove', event => {
    if (event.pointerType === 'mouse' || touchActive) moveGlow(event);
  }, { passive: true });
  document.addEventListener('pointerdown', event => {
    moveGlow(event);
    if (event.pointerType === 'mouse') return;
    touchActive = true;
    const pulse = document.createElement('span');
    pulse.className = 'touch-glow';
    pulse.style.left = `${event.clientX}px`;
    pulse.style.top = `${event.clientY}px`;
    pulse.setAttribute('aria-hidden', 'true');
    document.body.append(pulse);
    pulse.addEventListener('animationend', () => pulse.remove(), { once: true });
  }, { passive: true });
  const endTouch = event => {
    if (event.pointerType === 'mouse') return;
    touchActive = false;
    glow.classList.remove('is-visible');
  };
  document.addEventListener('pointerup', endTouch, { passive: true });
  document.addEventListener('pointercancel', endTouch, { passive: true });
  document.documentElement.addEventListener('mouseleave', () => glow.classList.remove('is-visible'));
  window.addEventListener('blur', () => glow.classList.remove('is-visible'));
}

function updateScroll() {
  header.classList.toggle('scrolled', window.scrollY > 16);
  const available = document.documentElement.scrollHeight - window.innerHeight;
  progress.style.width = `${available > 0 ? (window.scrollY / available) * 100 : 0}%`;
}
window.addEventListener('scroll', updateScroll, { passive: true });
window.addEventListener('resize', updateScroll, { passive: true });
updateScroll();

function closeMenu() {
  navigation.classList.remove('open');
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.setAttribute('aria-label', 'මෙනුව විවෘත කරන්න');
}
menuButton.addEventListener('click', () => {
  const willOpen = menuButton.getAttribute('aria-expanded') !== 'true';
  navigation.classList.toggle('open', willOpen);
  menuButton.setAttribute('aria-expanded', String(willOpen));
  menuButton.setAttribute('aria-label', willOpen ? 'මෙනුව වසන්න' : 'මෙනුව විවෘත කරන්න');
});
navigation.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') closeMenu();
});
document.querySelector('#year').textContent = new Date().getFullYear();

const revealItems = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window && !reduceMotion) {
  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -20px 0px' });
  revealItems.forEach(item => revealObserver.observe(item));

  const links = [...navigation.querySelectorAll('a')];
  const sectionObserver = new IntersectionObserver(entries => {
    const current = entries.filter(entry => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
    if (!current) return;
    links.forEach(link => {
      if (link.getAttribute('href') === `#${current.target.id}`) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }, { rootMargin: '-15% 0px -55% 0px', threshold: [0, 0.2, 0.5] });
  document.querySelectorAll('main section[id]').forEach(section => sectionObserver.observe(section));
} else {
  revealItems.forEach(item => item.classList.add('visible'));
}

const lightbox = document.querySelector('.lightbox');
const lightboxImage = lightbox.querySelector('img');
const lightboxCaption = lightbox.querySelector('p');
document.querySelectorAll('.gallery-item').forEach(button => {
  button.addEventListener('click', () => {
    lightboxImage.src = button.dataset.full;
    lightboxImage.alt = button.querySelector('img').alt;
    lightboxCaption.textContent = button.dataset.caption;
    lightbox.showModal();
  });
});
lightbox.querySelector('.lightbox-close').addEventListener('click', () => lightbox.close());
lightbox.addEventListener('click', event => {
  if (event.target === lightbox) lightbox.close();
});

document.querySelectorAll('.teacher-info details').forEach(detail => {
  detail.addEventListener('toggle', () => {
    if (!detail.open) return;
    document.querySelectorAll('.teacher-info details').forEach(other => {
      if (other !== detail) other.open = false;
    });
  });
});
