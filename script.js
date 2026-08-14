const GA_MEASUREMENT_ID = 'G-97DDMNKXST';
const IS_LOCALHOST = ['localhost', '127.0.0.1'].includes(window.location.hostname);
const IS_GA_CONFIGURED = /^G-[A-Z0-9]+$/.test(GA_MEASUREMENT_ID) && GA_MEASUREMENT_ID !== 'G-XXXXXXXXXX';

const initAnalytics = () => {
  if (!IS_GA_CONFIGURED) {
    console.info('Google Analytics is not configured. Replace GA_MEASUREMENT_ID in script.js to enable tracking.');
    return false;
  }

  // If gtag is already present (e.g., inline snippet in <head>), reuse it.
  if (typeof window.gtag === 'function') {
    return true;
  }

  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() {
    window.dataLayer.push(arguments);
  };

  window.gtag('js', new Date());
  window.gtag('config', GA_MEASUREMENT_ID, {
    debug_mode: IS_LOCALHOST,
  });

  const analyticsScript = document.createElement('script');
  analyticsScript.async = true;
  analyticsScript.src = `https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`;
  document.head.appendChild(analyticsScript);

  return true;
};

const trackContactClicks = () => {
  if (typeof window.gtag !== 'function') {
    return;
  }

  const trackedLinks = document.querySelectorAll('a[href^="mailto:"], a[href*="linkedin.com"]');

  trackedLinks.forEach((link) => {
    link.addEventListener('click', () => {
      const href = link.getAttribute('href') || '';
      const sectionId = link.closest('section[id]')?.id || 'page';
      const contactMethod = href.startsWith('mailto:') ? 'email' : 'linkedin';

      window.gtag('event', 'contact_click', {
        contact_method: contactMethod,
        link_location: sectionId,
        link_text: link.textContent.trim(),
        transport_type: 'beacon',
      });
    });
  });
};

const analyticsEnabled = initAnalytics();

const loadVisitorWelcome = async () => {
  const globeEl = document.getElementById('visitor-globe');
  const mapEl = document.getElementById('visitor-map');
  const messageEl = document.getElementById('visitor-message');
  const locationEl = document.getElementById('visitor-location');
  const markerEl = document.getElementById('visitor-marker');

  if (!globeEl || !mapEl || !messageEl || !locationEl || !markerEl) {
    return;
  }

  let markerRevealTimer;

  const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

  const setLocationMarker = (latitude, longitude) => {
    clearTimeout(markerRevealTimer);
    markerEl.classList.remove('is-visible');

    if (typeof latitude !== 'number' || typeof longitude !== 'number') {
      mapEl.style.setProperty('--map-zoom', '100%');
      mapEl.style.setProperty('--map-focus-x', '50%');
      mapEl.style.setProperty('--map-focus-y', '50%');
      globeEl.style.setProperty('--marker-x', '50%');
      globeEl.style.setProperty('--marker-y', '50%');
      markerEl.classList.add('is-visible');
      return;
    }

    // Map directly to the equirectangular Earth texture coordinates.
    const x = ((longitude + 180) / 360) * 100;
    const y = ((90 - latitude) / 180) * 100;

    const markerX = clamp(x, 2, 98);
    const markerY = clamp(y, 2, 98);

    // Zoom map and move ping to center for a tighter location reveal.
    const zoomPercent = 1000;
    const zoomRatio = zoomPercent / 100;

    // Compute the background position that places markerX/markerY under center (50%, 50%).
    const focusX = clamp((((markerX / 100) * zoomRatio) - 0.5) / (zoomRatio - 1) * 100, 0, 100);
    const focusY = clamp((((markerY / 100) * zoomRatio) - 0.5) / (zoomRatio - 1) * 100, 0, 100);

    globeEl.style.setProperty('--marker-x', `${markerX}%`);
    globeEl.style.setProperty('--marker-y', `${markerY}%`);

    mapEl.style.setProperty('--map-zoom', '100%');
    mapEl.style.setProperty('--map-focus-x', '50%');
    mapEl.style.setProperty('--map-focus-y', '50%');
    // Force reflow so the next background transition animates as a separate state.
    // eslint-disable-next-line no-unused-expressions
    globeEl.offsetHeight;

    setTimeout(() => {
      mapEl.style.setProperty('--map-zoom', `${zoomPercent}%`);
      mapEl.style.setProperty('--map-focus-x', `${focusX}%`);
      mapEl.style.setProperty('--map-focus-y', `${focusY}%`);
      globeEl.style.setProperty('--marker-x', '50%');
      globeEl.style.setProperty('--marker-y', '50%');
    }, 450);

    // Reveal ping after hold + map animation completes.
    markerRevealTimer = setTimeout(() => {
      markerEl.classList.add('is-visible');
    }, 3350);
  };

  const setVisitorState = ({ message, location, latitude, longitude }) => {
    messageEl.textContent = message;
    if (location) {
      locationEl.textContent = location;
      locationEl.style.display = '';
    } else {
      locationEl.textContent = '';
      locationEl.style.display = 'none';
    }
    setLocationMarker(latitude, longitude);
  };

  try {
    const response = await fetch('https://ipwho.is/', {
      headers: {
        Accept: 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Location lookup failed with status ${response.status}`);
    }

    const data = await response.json();

    if (!data.success) {
      throw new Error('Location lookup service reported failure');
    }

    const cityCountry = [data.city, data.country].filter(Boolean).join(', ');
    const regionCountry = [data.region, data.country].filter(Boolean).join(', ');
    const locationLabel = cityCountry || regionCountry || data.country;

    if (!locationLabel) {
      setVisitorState({
        message: 'A fresh browser just landed here.',
        location: '',
      });
      return;
    }

    setVisitorState({
      message: `Hello to ${locationLabel}! 👋`,
      location: '',
      latitude: Number(data.latitude),
      longitude: Number(data.longitude),
    });
  } catch (error) {
    console.info('Visitor welcome message unavailable.', error);
    setVisitorState({
      message: 'A fresh browser just landed here.',
      location: '',
    });
  }
};

// Active nav link on scroll
const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('.nav__links a');

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        navLinks.forEach((link) => {
          link.classList.toggle('active', link.getAttribute('href') === '#' + entry.target.id);
        });
      }
    });
  },
  { rootMargin: '-40% 0px -55% 0px' }
);

sections.forEach((section) => observer.observe(section));

loadVisitorWelcome();

if (analyticsEnabled) {
  trackContactClicks();
}
