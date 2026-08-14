const GA_MEASUREMENT_ID = 'G-97DDMNKXST';
const IS_LOCALHOST = ['localhost', '127.0.0.1'].includes(window.location.hostname);
const IS_GA_CONFIGURED = /^G-[A-Z0-9]+$/.test(GA_MEASUREMENT_ID) && GA_MEASUREMENT_ID !== 'G-XXXXXXXXXX';

const initAnalytics = () => {
  if (!IS_GA_CONFIGURED) {
    console.info('Google Analytics is not configured. Replace GA_MEASUREMENT_ID in script.js to enable tracking.');
    return false;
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
  const messageEl = document.getElementById('visitor-message');
  const locationEl = document.getElementById('visitor-location');
  const markerEl = document.getElementById('visitor-marker');

  if (!messageEl || !locationEl || !markerEl) {
    return;
  }

  const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

  const setLocationMarker = (latitude, longitude) => {
    if (typeof latitude !== 'number' || typeof longitude !== 'number') {
      markerEl.style.removeProperty('--marker-x');
      markerEl.style.removeProperty('--marker-y');
      return;
    }

    // Map directly to the equirectangular Earth texture coordinates.
    const x = ((longitude + 180) / 360) * 100;
    const y = ((90 - latitude) / 180) * 100;

    markerEl.style.setProperty('--marker-x', `${clamp(x, 4, 96)}%`);
    markerEl.style.setProperty('--marker-y', `${clamp(y, 4, 96)}%`);
  };

  const setVisitorState = ({ message, location, latitude, longitude }) => {
    messageEl.textContent = message;
    locationEl.textContent = location;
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
        location: 'Location unavailable, but the visit still counts.',
      });
      return;
    }

    setVisitorState({
      message: `Signal received from ${locationLabel}.`,
      location: `Waving hello to ${data.city || data.region || data.country}!`,
      latitude: Number(data.latitude),
      longitude: Number(data.longitude),
    });
  } catch (error) {
    console.info('Visitor welcome message unavailable.', error);
    setVisitorState({
      message: 'A fresh browser just landed here.',
      location: 'Location unavailable, but the visit still counts.',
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
